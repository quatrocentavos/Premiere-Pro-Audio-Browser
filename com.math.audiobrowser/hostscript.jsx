function getOrCreateBin(binName) {
    var root = app.project.rootItem;
    for (var i = 0; i < root.children.numItems; i++) {
        var item = root.children[i];
        if (item.type === ProjectItemType.BIN && item.name === binName) {
            return item;
        }
    }
    return root.createBin(binName);
}

function findItemByPath(bin, targetPath) {
    var normalizedTarget = targetPath.toLowerCase().replace(/\\/g, "/");
    for (var i = 0; i < bin.children.numItems; i++) {
        var item = bin.children[i];
        if (item.type === ProjectItemType.CLIP) {
            var mediaPath = item.getMediaPath();
            if (mediaPath && mediaPath.toLowerCase().replace(/\\/g, "/") === normalizedTarget) {
                return item;
            }
        } else if (item.type === ProjectItemType.BIN) {
            var found = findItemByPath(item, targetPath);
            if (found) return found;
        }
    }
    return null;
}

// Retorna lista JSON das faixas de audio do projeto e status de cadeado
function getAudioTracksInfo() {
    try {
        var seq = app.project.activeSequence;
        if (!seq) {
            return '{"ok":false,"tracks":[]}';
        }
        var list = [];
        for (var i = 0; i < seq.audioTracks.numTracks; i++) {
            var tr = seq.audioTracks[i];
            var safeName = (tr.name && tr.name.length > 0) ? tr.name : ("Audio " + (i + 1));
            safeName = safeName.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
            list.push('{"index":' + i + ',"name":"' + safeName + '","locked":' + (tr.isLocked() ? 'true' : 'false') + '}');
        }
        return '{"ok":true,"tracks":[' + list.join(',') + ']}';
    } catch (e) {
        return '{"ok":false,"tracks":[]}';
    }
}

function getBlockingClipEndAtTime(track, timeSec) {
    for (var i = 0; i < track.clips.numItems; i++) {
        var clip = track.clips[i];
        if (clip.start.seconds <= (timeSec + 0.02) && clip.end.seconds > (timeSec + 0.02)) {
            var endSec = clip.end.seconds;
            // Avanca ate o fim de clipes contiguos na mesma faixa para nao sobrepor o proximo
            var extended = true;
            while (extended) {
                extended = false;
                for (var j = 0; j < track.clips.numItems; j++) {
                    var nextClip = track.clips[j];
                    if (nextClip.start.seconds <= (endSec + 0.02) && nextClip.end.seconds > (endSec + 0.02)) {
                        endSec = nextClip.end.seconds;
                        extended = true;
                    }
                }
            }
            return endSec;
        }
    }
    return -1;
}

function isTrackFreeAtTime(track, timeSec) {
    return getBlockingClipEndAtTime(track, timeSec) === -1;
}

function forceEnableAndRefreshClip(seq, track, insertTimeSec) {
    for (var i = 0; i < track.clips.numItems; i++) {
        var clip = track.clips[i];
        if (Math.abs(clip.start.seconds - insertTimeSec) < 0.05) {
            clip.disabled = false;
            clip.setSelected(true, true);
        }
    }
    var currentPos = seq.getPlayerPosition();
    seq.setPlayerPosition(currentPos.ticks);
}

// Resolve pista e tempo de insercao seguindo a ordem:
// 1. Pista principal selecionada
// 2. Pistas selecionadas abaixo (indices maiores)
// 3. Pistas selecionadas acima (indices menores)
// 4. Fim do audio existente na timeline (na pista selecionada)
function resolvePlacement(seq, trackSpec, playheadSec) {
    var total = seq.audioTracks.numTracks;
    if (total === 0) return null;

    if (trackSpec === "bottom") {
        for (var b = total - 1; b >= 0; b--) {
            var bTrack = seq.audioTracks[b];
            if (!bTrack.isLocked()) {
                var bEnd = getBlockingClipEndAtTime(bTrack, playheadSec);
                return { trackIndex: b, timeSec: bEnd === -1 ? playheadSec : bEnd };
            }
        }
        return null;
    }

    if (trackSpec === "auto" || !trackSpec) {
        for (var t = 0; t < total; t++) {
            var aTrack = seq.audioTracks[t];
            if (!aTrack.isLocked() && isTrackFreeAtTime(aTrack, playheadSec)) {
                return { trackIndex: t, timeSec: playheadSec };
            }
        }
        // Se todas as faixas estiverem ocupadas na agulha, coloca ao final do audio na primeira faixa desbloqueada
        for (var f = 0; f < total; f++) {
            var fTrack = seq.audioTracks[f];
            if (!fTrack.isLocked()) {
                var fEnd = getBlockingClipEndAtTime(fTrack, playheadSec);
                return { trackIndex: f, timeSec: fEnd === -1 ? playheadSec : fEnd };
            }
        }
        return null;
    }

    // Lista customizada de pistas selecionadas pelo usuario (ex: "1,2,0")
    var parts = trackSpec.split(",");
    var unlockedSelected = [];
    for (var i = 0; i < parts.length; i++) {
        var idx = parseInt(parts[i], 10);
        if (!isNaN(idx) && idx >= 0 && idx < total && !seq.audioTracks[idx].isLocked()) {
            var exists = false;
            for (var k = 0; k < unlockedSelected.length; k++) {
                if (unlockedSelected[k] === idx) { exists = true; break; }
            }
            if (!exists) unlockedSelected.push(idx);
        }
    }

    if (unlockedSelected.length === 0) {
        return null;
    }

    var primaryIdx = unlockedSelected[0];

    // 1. Tenta a pista principal selecionada
    if (isTrackFreeAtTime(seq.audioTracks[primaryIdx], playheadSec)) {
        return { trackIndex: primaryIdx, timeSec: playheadSec };
    }

    // 2. Tenta pistas selecionadas ABAIXO (indices maiores, de cima para baixo)
    var below = [];
    for (var d = 0; d < unlockedSelected.length; d++) {
        if (unlockedSelected[d] > primaryIdx) below.push(unlockedSelected[d]);
    }
    below.sort(function (a, b) { return a - b; });

    for (var bi = 0; bi < below.length; bi++) {
        var bIdx = below[bi];
        if (isTrackFreeAtTime(seq.audioTracks[bIdx], playheadSec)) {
            return { trackIndex: bIdx, timeSec: playheadSec };
        }
    }

    // 3. Tenta pistas selecionadas ACIMA (indices menores, da mais proxima para cima)
    var above = [];
    for (var u = 0; u < unlockedSelected.length; u++) {
        if (unlockedSelected[u] < primaryIdx) above.push(unlockedSelected[u]);
    }
    above.sort(function (a, b) { return b - a; });

    for (var ai = 0; ai < above.length; ai++) {
        var aIdx = above[ai];
        if (isTrackFreeAtTime(seq.audioTracks[aIdx], playheadSec)) {
            return { trackIndex: aIdx, timeSec: playheadSec };
        }
    }

    // 4. Nenhuma faixa selecionada esta livre na agulha: insere ao final do audio ja presente na timeline
    var bestTrackIdx = primaryIdx;
    var earliestEndSec = getBlockingClipEndAtTime(seq.audioTracks[primaryIdx], playheadSec);

    for (var s = 1; s < unlockedSelected.length; s++) {
        var candIdx = unlockedSelected[s];
        var candEnd = getBlockingClipEndAtTime(seq.audioTracks[candIdx], playheadSec);
        if (candEnd !== -1 && (earliestEndSec === -1 || candEnd < earliestEndSec)) {
            earliestEndSec = candEnd;
            bestTrackIdx = candIdx;
        }
    }

    var finalTime = (earliestEndSec !== -1) ? earliestEndSec : playheadSec;
    return { trackIndex: bestTrackIdx, timeSec: finalTime };
}

function insertAudioSmart(filePath, trackSpec) {
    try {
        var seq = app.project.activeSequence;
        if (!seq) {
            return "ERR:Nenhuma sequence aberta";
        }

        var targetBin = getOrCreateBin("Audio_Browser");
        var projectItem = findItemByPath(app.project.rootItem, filePath);

        if (!projectItem) {
            app.project.importFiles([filePath], true, targetBin, false);
            projectItem = findItemByPath(targetBin, filePath);
        }

        if (!projectItem) {
            return "ERR:Falha ao importar arquivo";
        }

        var playheadSec = seq.getPlayerPosition().seconds;
        var placement = resolvePlacement(seq, trackSpec, playheadSec);

        if (!placement) {
            return "ERR:Faixas selecionadas bloqueadas";
        }

        var track = seq.audioTracks[placement.trackIndex];
        track.overwriteClip(projectItem, placement.timeSec);
        forceEnableAndRefreshClip(seq, track, placement.timeSec);

        return "OK";
    } catch (e) {
        return "ERR:" + e.message;
    }
}