const fs = require('fs');
const path = require('path');

const AUDIO_EXTS = new Set(['.wav', '.mp3', '.ogg', '.flac', '.aac', '.m4a', '.aiff', '.aif', '.opus']);

const ICONS = {
  folder: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
  audio: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  plus: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  play: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  pause: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  check: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>',
  lock: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
};

const I18N = {
  pt: {
    langBtn: 'Idioma',
    langBtnTitle: 'Alterar idioma do painel',
    dropTitle: 'Solte a pasta aqui',
    dropSub: 'Adiciona automaticamente para busca e subpastas',
    addFolder: '+ Pasta',
    addFolderTitle: 'Selecionar pasta',
    dialogTitle: 'Selecionar pasta de áudios',
    removeFolderTitle: 'Remover pasta',
    searchPlaceholder: 'Buscar áudios ou pastas...',
    clearSearchTitle: 'Limpar',
    scopeSubfolders: 'Subpastas',
    scopeAll: 'Todas',
    scopeTitle: 'Alternar busca: Pasta atual + subpastas vs Todas as pastas',
    prevTitle: 'Voltar (Botão Lateral 1)',
    nextTitle: 'Avançar (Botão Lateral 2)',
    upTitle: 'Subir um nível (Backspace)',
    crumbsEmpty: 'Arraste uma pasta para começar',
    emptyPlaceholder: 'Arraste uma ou mais pastas do Windows para cá<br>para navegar e buscar em todas as subpastas.',
    folderReadError: 'Não foi possível ler esta pasta.',
    noAudioFound: 'Nenhum áudio ou pasta encontrado.',
    searchingAll: (q) => `Buscando "${q}" em todas as pastas`,
    searchingSub: (q, dir) => `Buscando "${q}" em ${dir} e subpastas`,
    openSubfolderTitle: (p) => `Abrir pasta: ${p}`,
    insertRowTitle: 'Inserir na agulha da Timeline',
    noAudioSelected: 'Nenhum áudio selecionado',
    playTitle: 'Play / Pause (Espaço)',
    loopTitle: 'Loop',
    sendTitle: 'Inserir na Timeline (Enter)',
    trackBtnDefault: 'Definir Pista',
    trackBtnBottom: 'Pista: Mais abaixo',
    trackBtnCustom: (labels) => `Pista: ${labels}`,
    trackBtnTitle: 'Selecionar pistas de destino para importação',
    popoverTitle: 'Definir Pista de Destino',
    closeTitle: 'Fechar',
    modeAuto: 'Livre',
    modeBottom: 'Mais abaixo',
    popoverHint: 'Ocupado? Tenta a selecionada abaixo, depois acima, ou insere no fim do áudio.',
    noSeqTracks: 'Abra uma sequence no Premiere para listar as faixas.',
    lockedTrackTitle: 'Faixa bloqueada no Premiere',
    primaryTagActive: '1ª',
    primaryTagSet: 'Usar 1ª',
    primaryTagTitle: 'Definir como faixa principal (1ª tentativa)',
    errNoSeq: 'Nenhuma sequence aberta',
    errImport: 'Falha ao importar arquivo',
    errLocked: 'Faixas selecionadas bloqueadas'
  },
  en: {
    langBtn: 'Language',
    langBtnTitle: 'Change panel language',
    dropTitle: 'Drop folder here',
    dropSub: 'Automatically adds folder for browsing and search',
    addFolder: '+ Folder',
    addFolderTitle: 'Select folder',
    dialogTitle: 'Select audio folder',
    removeFolderTitle: 'Remove folder',
    searchPlaceholder: 'Search audio or folders...',
    clearSearchTitle: 'Clear',
    scopeSubfolders: 'Subfolders',
    scopeAll: 'All',
    scopeTitle: 'Toggle search: Current folder + subfolders vs All folders',
    prevTitle: 'Back (Side Button 1)',
    nextTitle: 'Forward (Side Button 2)',
    upTitle: 'Up one level (Backspace)',
    crumbsEmpty: 'Drag a folder here to start',
    emptyPlaceholder: 'Drag one or more Windows folders here<br>to browse and search across all subfolders.',
    folderReadError: 'Could not read this folder.',
    noAudioFound: 'No audio or folders found.',
    searchingAll: (q) => `Searching "${q}" in all folders`,
    searchingSub: (q, dir) => `Searching "${q}" in ${dir} and subfolders`,
    openSubfolderTitle: (p) => `Open folder: ${p}`,
    insertRowTitle: 'Insert at Timeline playhead',
    noAudioSelected: 'No audio selected',
    playTitle: 'Play / Pause (Space)',
    loopTitle: 'Loop',
    sendTitle: 'Insert into Timeline (Enter)',
    trackBtnDefault: 'Set Track',
    trackBtnBottom: 'Track: Bottom',
    trackBtnCustom: (labels) => `Track: ${labels}`,
    trackBtnTitle: 'Select destination tracks for import',
    popoverTitle: 'Set Destination Track',
    closeTitle: 'Close',
    modeAuto: 'Free',
    modeBottom: 'Bottom',
    popoverHint: 'Busy? Tries selected track below, then above, or places at the end of the audio.',
    noSeqTracks: 'Open a sequence in Premiere to list tracks.',
    lockedTrackTitle: 'Track locked in Premiere',
    primaryTagActive: '1st',
    primaryTagSet: 'Set 1st',
    primaryTagTitle: 'Set as primary track (1st attempt)',
    errNoSeq: 'No active sequence',
    errImport: 'Failed to import file',
    errLocked: 'Selected tracks are locked'
  }
};

let currentLang = localStorage.getItem('lab_lang') || 'pt';
if (!I18N[currentLang]) currentLang = 'pt';

function t(key, ...args) {
  const dict = I18N[currentLang] || I18N.pt;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : val;
}

function translatePremiereError(rawMsg) {
  if (rawMsg === 'Nenhuma sequence aberta') return t('errNoSeq');
  if (rawMsg === 'Falha ao importar arquivo') return t('errImport');
  if (rawMsg === 'Faixas selecionadas bloqueadas') return t('errLocked');
  return rawMsg;
}

let rootFolders = JSON.parse(localStorage.getItem('lab_root_folders') || '[]').filter(p => {
  try { return fs.existsSync(p) && fs.statSync(p).isDirectory(); } catch (_) { return false; }
});
let activeRoot = rootFolders[0] || null;
let currentDir = activeRoot;
let navHistory = [];
let navIndex = -1;

let searchGlobal = false;
let isSearchView = false;
let visibleItems = [];
let selectedIndex = -1;
let playingFilePath = null;
let currentPeaks = [];
const peaksCache = new Map();
let previewRequestId = 0;

let trackConfig = { mode: 'auto', tracks: [] };
try {
  const savedCfg = JSON.parse(localStorage.getItem('lab_track_config') || 'null');
  if (savedCfg && ['auto', 'bottom', 'custom'].includes(savedCfg.mode) && Array.isArray(savedCfg.tracks)) {
    trackConfig = savedCfg;
  }
} catch (_) {}

let projectTracksCache = [];
let isInternalDrag = false;
let lastDraggedFilePath = null;
let lastPointerScreen = { x: 0, y: 0 };

const dropZone = document.getElementById('dropZone');
const dropTitle = document.getElementById('dropTitle');
const dropSub = document.getElementById('dropSub');
const foldersStrip = document.getElementById('foldersStrip');
const addFolderBtn = document.getElementById('addFolderBtn');
const langBtn = document.getElementById('langBtn');
const langPopover = document.getElementById('langPopover');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const scopeBtn = document.getElementById('scopeBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const upBtn = document.getElementById('upBtn');
const crumbsBar = document.getElementById('crumbsBar');
const itemsList = document.getElementById('itemsList');
const nowTitle = document.getElementById('nowTitle');
const nowTime = document.getElementById('nowTime');
const waveBox = document.getElementById('waveBox');
const canvas = document.getElementById('waveform');
const ctx = canvas.getContext('2d');
const playBtn = document.getElementById('playBtn');
const loopBtn = document.getElementById('loopBtn');
const sendBtn = document.getElementById('sendBtn');
const trackBtn = document.getElementById('trackBtn');
const volSlider = document.getElementById('volSlider');

const trackPopover = document.getElementById('trackPopover');
const popoverHeaderTitle = document.getElementById('popoverHeaderTitle');
const closePopoverBtn = document.getElementById('closePopoverBtn');
const modeAutoBtn = document.getElementById('modeAutoBtn');
const modeBottomBtn = document.getElementById('modeBottomBtn');
const popoverTracks = document.getElementById('popoverTracks');
const popoverHint = document.getElementById('popoverHint');

const audio = new Audio();
const savedVol = localStorage.getItem('lab_volume');
if (savedVol !== null) volSlider.value = savedVol;
audio.volume = parseFloat(volSlider.value);

const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioCtx ? new AudioCtx() : null;

function evalJSX(code, cb) {
  if (window.__adobe_cep__) {
    window.__adobe_cep__.evalScript(code, cb || (() => {}));
  }
}

// Aplicação de Idioma em toda a interface
function applyLanguage() {
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'pt-BR';

  langBtn.textContent = t('langBtn');
  langBtn.title = t('langBtnTitle');

  document.querySelectorAll('.lang-option').forEach(opt => {
    const code = opt.dataset.lang;
    const isCurrent = code === currentLang;
    opt.classList.toggle('active', isCurrent);
    const checkEl = opt.querySelector('.lang-check');
    if (checkEl) checkEl.innerHTML = isCurrent ? ICONS.check : '';
  });

  dropTitle.textContent = t('dropTitle');
  dropSub.textContent = t('dropSub');

  addFolderBtn.textContent = t('addFolder');
  addFolderBtn.title = t('addFolderTitle');

  searchInput.placeholder = t('searchPlaceholder');
  clearSearchBtn.title = t('clearSearchTitle');

  scopeBtn.textContent = searchGlobal ? t('scopeAll') : t('scopeSubfolders');
  scopeBtn.title = t('scopeTitle');

  prevBtn.title = t('prevTitle');
  nextBtn.title = t('nextTitle');
  upBtn.title = t('upTitle');

  if (!playingFilePath) {
    nowTitle.textContent = t('noAudioSelected');
  }

  playBtn.title = t('playTitle');
  loopBtn.title = t('loopTitle');
  sendBtn.title = t('sendTitle');
  trackBtn.title = t('trackBtnTitle');

  popoverHeaderTitle.textContent = t('popoverTitle');
  closePopoverBtn.title = t('closeTitle');
  modeAutoBtn.textContent = t('modeAuto');
  modeBottomBtn.textContent = t('modeBottom');
  popoverHint.textContent = t('popoverHint');

  updateTrackButtonUI();
  renderRootTabs();

  if (trackPopover.classList.contains('open')) {
    renderTrackPopover();
  }

  if (!activeRoot || !currentDir) {
    crumbsBar.textContent = t('crumbsEmpty');
    itemsList.innerHTML = `<div class="placeholder-box">${t('emptyPlaceholder')}</div>`;
  } else if (searchInput.value.trim()) {
    executeSearch();
  } else {
    renderBreadcrumbs(currentDir);
    renderItems(visibleItems, isSearchView);
  }
}

function setLanguage(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem('lab_lang', lang);
  closeLangPopover();
  applyLanguage();
}

function openLangPopover() {
  closeTrackPopover();
  langPopover.classList.add('open');
  langBtn.classList.add('open');
}

function closeLangPopover() {
  langPopover.classList.remove('open');
  langBtn.classList.remove('open');
}

langBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (langPopover.classList.contains('open')) {
    closeLangPopover();
  } else {
    openLangPopover();
  }
});

langPopover.querySelectorAll('.lang-option').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setLanguage(btn.dataset.lang);
  });
});

function saveTrackConfig() {
  localStorage.setItem('lab_track_config', JSON.stringify(trackConfig));
  updateTrackButtonUI();
}

function updateTrackButtonUI() {
  if (trackConfig.mode === 'custom' && trackConfig.tracks.length > 0) {
    const labels = trackConfig.tracks.map(idx => `A${idx + 1}`).join(', ');
    trackBtn.textContent = t('trackBtnCustom', labels);
    trackBtn.classList.add('pinned');
  } else if (trackConfig.mode === 'bottom') {
    trackBtn.textContent = t('trackBtnBottom');
    trackBtn.classList.add('pinned');
  } else {
    trackBtn.textContent = t('trackBtnDefault');
    trackBtn.classList.remove('pinned');
  }
}

function renderTrackPopover() {
  modeAutoBtn.classList.toggle('active', trackConfig.mode === 'auto');
  modeBottomBtn.classList.toggle('active', trackConfig.mode === 'bottom');

  popoverTracks.innerHTML = '';

  if (!projectTracksCache || projectTracksCache.length === 0) {
    popoverTracks.innerHTML = `<div style="padding:10px;text-align:center;color:var(--text-muted);font-size:10.5px;">${t('noSeqTracks')}</div>`;
    return;
  }

  const validUnlockedSet = new Set(
    projectTracksCache.filter(tr => !tr.locked).map(tr => tr.index)
  );
  const filteredTracks = trackConfig.tracks.filter(idx => validUnlockedSet.has(idx));
  if (filteredTracks.length !== trackConfig.tracks.length) {
    trackConfig.tracks = filteredTracks;
    if (trackConfig.mode === 'custom' && trackConfig.tracks.length === 0) {
      trackConfig.mode = 'auto';
    }
    saveTrackConfig();
  }

  projectTracksCache.forEach(tr => {
    const isSelected = trackConfig.mode === 'custom' && trackConfig.tracks.includes(tr.index);
    const isPrimary = isSelected && trackConfig.tracks[0] === tr.index;

    const row = document.createElement('div');
    row.className = 'track-option' + (tr.locked ? ' locked' : '') + (isSelected ? ' selected' : '');

    if (tr.locked) {
      row.title = t('lockedTrackTitle');
      row.innerHTML = `
        <div class="track-opt-left">
          <span class="track-check"></span>
          <span>${tr.name}</span>
        </div>
        <span>${ICONS.lock}</span>
      `;
    } else {
      const priorityBadge = (isSelected && trackConfig.tracks.length > 1)
        ? `<span class="primary-tag ${isPrimary ? 'is-first' : ''}" title="${t('primaryTagTitle')}">${isPrimary ? t('primaryTagActive') : t('primaryTagSet')}</span>`
        : '';

      row.innerHTML = `
        <div class="track-opt-left">
          <span class="track-check">${isSelected ? ICONS.check : ''}</span>
          <span>${tr.name}</span>
        </div>
        ${priorityBadge}
      `;

      const tagEl = row.querySelector('.primary-tag');
      if (tagEl) {
        tagEl.addEventListener('click', (e) => {
          e.stopPropagation();
          trackConfig.tracks = [tr.index, ...trackConfig.tracks.filter(i => i !== tr.index)];
          saveTrackConfig();
          renderTrackPopover();
        });
      }

      row.addEventListener('click', () => {
        if (trackConfig.mode !== 'custom') {
          trackConfig.mode = 'custom';
          trackConfig.tracks = [tr.index];
        } else if (trackConfig.tracks.includes(tr.index)) {
          trackConfig.tracks = trackConfig.tracks.filter(i => i !== tr.index);
          if (trackConfig.tracks.length === 0) {
            trackConfig.mode = 'auto';
          }
        } else {
          trackConfig.tracks.push(tr.index);
        }
        saveTrackConfig();
        renderTrackPopover();
      });
    }

    popoverTracks.appendChild(row);
  });
}

function openTrackPopover() {
  closeLangPopover();
  evalJSX('getAudioTracksInfo()', (res) => {
    try {
      const parsed = JSON.parse(res || '{}');
      projectTracksCache = Array.isArray(parsed.tracks) ? parsed.tracks : [];
    } catch (_) {
      projectTracksCache = [];
    }
    renderTrackPopover();
    trackPopover.classList.add('open');
  });
}

function closeTrackPopover() {
  trackPopover.classList.remove('open');
}

trackBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (trackPopover.classList.contains('open')) {
    closeTrackPopover();
  } else {
    openTrackPopover();
  }
});

closePopoverBtn.addEventListener('click', closeTrackPopover);

modeAutoBtn.addEventListener('click', () => {
  trackConfig.mode = 'auto';
  trackConfig.tracks = [];
  saveTrackConfig();
  renderTrackPopover();
});

modeBottomBtn.addEventListener('click', () => {
  trackConfig.mode = 'bottom';
  trackConfig.tracks = [];
  saveTrackConfig();
  renderTrackPopover();
});

document.addEventListener('mousedown', (e) => {
  if (trackPopover.classList.contains('open')) {
    if (!trackPopover.contains(e.target) && e.target !== trackBtn) {
      closeTrackPopover();
    }
  }
  if (langPopover.classList.contains('open')) {
    if (!langPopover.contains(e.target) && e.target !== langBtn) {
      closeLangPopover();
    }
  }
});

function toFileUrl(winPath) {
  const slashPath = winPath.replace(/\\/g, '/');
  const encoded = slashPath
    .split('/')
    .map((seg, i) => (i === 0 && /^[A-Za-z]:$/.test(seg) ? seg : encodeURIComponent(seg)))
    .join('/');
  return 'file:///' + encoded;
}

function fromFileUri(uri) {
  if (!uri || !uri.startsWith('file://')) return null;
  let p = decodeURIComponent(uri.replace(/^file:\/\/\/?/, ''));
  if (/^[A-Za-z]:\//.test(p)) p = p.replace(/\//g, '\\');
  return p;
}

function formatDuration(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function saveRoots() {
  localStorage.setItem('lab_root_folders', JSON.stringify(rootFolders));
}

function addRootFolders(pathsArray) {
  let addedLast = null;
  for (const p of pathsArray) {
    try {
      if (p && fs.existsSync(p) && fs.statSync(p).isDirectory()) {
        if (!rootFolders.includes(p)) {
          rootFolders.push(p);
        }
        addedLast = p;
      }
    } catch (_) {}
  }
  if (addedLast) {
    saveRoots();
    selectRoot(addedLast);
  }
}

let dragDepth = 0;

window.addEventListener('dragover', (e) => {
  if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
    lastPointerScreen = { x: e.screenX, y: e.screenY };
  }
  if (isInternalDrag) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
});

window.addEventListener('dragenter', (e) => {
  if (isInternalDrag) return;
  e.preventDefault();
  e.stopPropagation();
  dragDepth++;
  dropZone.classList.add('active');
});

window.addEventListener('dragleave', (e) => {
  if (isInternalDrag) return;
  e.preventDefault();
  e.stopPropagation();
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dropZone.classList.remove('active');
});

window.addEventListener('drop', (e) => {
  if (isInternalDrag) return;
  e.preventDefault();
  e.stopPropagation();
  dragDepth = 0;
  dropZone.classList.remove('active');

  if (!e.dataTransfer) return;
  const droppedPaths = [];

  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    for (const file of Array.from(e.dataTransfer.files)) {
      if (file.path) droppedPaths.push(file.path);
    }
  }

  if (droppedPaths.length === 0) {
    const uriList = e.dataTransfer.getData('text/uri-list');
    if (uriList) {
      uriList.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const parsed = fromFileUri(trimmed);
          if (parsed) droppedPaths.push(parsed);
        }
      });
    }
  }

  addRootFolders(droppedPaths);
});

addFolderBtn.addEventListener('click', () => {
  if (!window.cep || !window.cep.fs) return;
  const res = window.cep.fs.showOpenDialog(false, true, t('dialogTitle'), '', []);
  if (res && res.data && res.data.length > 0) {
    addRootFolders([res.data[0]]);
  }
});

function selectRoot(rootPath) {
  activeRoot = rootPath;
  currentDir = rootPath;
  navHistory = [];
  navIndex = -1;
  searchInput.value = '';
  clearSearchBtn.classList.remove('visible');
  renderRootTabs();
  openFolder(currentDir, true);
}

function removeRoot(e, rootPath) {
  e.stopPropagation();
  rootFolders = rootFolders.filter(r => r !== rootPath);
  saveRoots();
  if (activeRoot === rootPath) {
    activeRoot = rootFolders[0] || null;
    currentDir = activeRoot;
    navHistory = [];
    navIndex = -1;
  }
  renderRootTabs();
  if (currentDir) {
    openFolder(currentDir, true);
  } else {
    visibleItems = [];
    isSearchView = false;
    updateNavButtons();
    crumbsBar.textContent = t('crumbsEmpty');
    itemsList.innerHTML = `<div class="placeholder-box">${t('emptyPlaceholder')}</div>`;
  }
}

function renderRootTabs() {
  foldersStrip.innerHTML = '';
  rootFolders.forEach(root => {
    const pill = document.createElement('div');
    pill.className = 'folder-pill' + (root === activeRoot ? ' active' : '');
    pill.title = root;
    const title = path.basename(root) || root;
    pill.innerHTML = `<span>${title}</span><span class="pill-remove" title="${t('removeFolderTitle')}">${ICONS.close}</span>`;
    pill.onclick = () => selectRoot(root);
    pill.querySelector('.pill-remove').onclick = (e) => removeRoot(e, root);
    foldersStrip.appendChild(pill);
  });
  foldersStrip.appendChild(addFolderBtn);
}

function updateNavButtons() {
  prevBtn.disabled = navIndex <= 0 && !searchInput.value.trim();
  nextBtn.disabled = navIndex >= navHistory.length - 1;
  upBtn.disabled = !activeRoot || !currentDir || currentDir === activeRoot;
}

function renderBreadcrumbs(dirPath) {
  if (!activeRoot || !dirPath) {
    crumbsBar.textContent = t('crumbsEmpty');
    updateNavButtons();
    return;
  }

  updateNavButtons();
  crumbsBar.innerHTML = '';

  const rel = path.relative(activeRoot, dirPath);
  const parts = rel ? rel.split(path.sep) : [];

  const rootCrumb = document.createElement('span');
  rootCrumb.className = 'crumb' + (parts.length === 0 ? ' current' : '');
  rootCrumb.textContent = path.basename(activeRoot);
  if (parts.length > 0) rootCrumb.onclick = () => openFolder(activeRoot, true);
  crumbsBar.appendChild(rootCrumb);

  let runningPath = activeRoot;
  parts.forEach((part, idx) => {
    const sep = document.createElement('span');
    sep.textContent = '/';
    crumbsBar.appendChild(sep);

    runningPath = path.join(runningPath, part);
    const targetPath = runningPath;
    const isLast = idx === parts.length - 1;

    const crumb = document.createElement('span');
    crumb.className = 'crumb' + (isLast ? ' current' : '');
    crumb.textContent = part;
    if (!isLast) crumb.onclick = () => openFolder(targetPath, true);
    crumbsBar.appendChild(crumb);
  });
}

function openFolder(dirPath, recordHistory = true) {
  if (!dirPath || !fs.existsSync(dirPath)) return;
  currentDir = dirPath;
  isSearchView = false;

  if (recordHistory) {
    if (navHistory[navIndex] !== dirPath) {
      navHistory = navHistory.slice(0, navIndex + 1);
      navHistory.push(dirPath);
      navIndex = navHistory.length - 1;
    }
  }

  renderBreadcrumbs(dirPath);

  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const dirs = [];
    const files = [];

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        dirs.push({ name: entry.name, fullPath, isDir: true });
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (AUDIO_EXTS.has(ext)) {
          files.push({
            name: path.parse(entry.name).name,
            ext: ext.replace('.', ''),
            fullPath,
            dirPath,
            isDir: false
          });
        }
      }
    }

    dirs.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    visibleItems = [...dirs, ...files];
    selectedIndex = visibleItems.findIndex(i => i.fullPath === playingFilePath);
    renderItems(visibleItems, false);
  } catch (_) {
    itemsList.innerHTML = `<div class="placeholder-box">${t('folderReadError')}</div>`;
  }
}

function goBack() {
  if (searchInput.value.trim()) {
    searchInput.value = '';
    clearSearchBtn.classList.remove('visible');
    if (currentDir) openFolder(currentDir, false);
    return;
  }
  while (navIndex > 0) {
    navIndex--;
    const target = navHistory[navIndex];
    if (fs.existsSync(target)) {
      openFolder(target, false);
      return;
    }
  }
  updateNavButtons();
}

function goForward() {
  if (searchInput.value.trim()) return;
  while (navIndex < navHistory.length - 1) {
    navIndex++;
    const target = navHistory[navIndex];
    if (fs.existsSync(target)) {
      openFolder(target, false);
      return;
    }
  }
  updateNavButtons();
}

prevBtn.addEventListener('click', goBack);
nextBtn.addEventListener('click', goForward);

upBtn.addEventListener('click', () => {
  if (currentDir && activeRoot && currentDir !== activeRoot) {
    openFolder(path.dirname(currentDir), true);
  }
});

window.addEventListener('mousedown', (e) => {
  if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
    lastPointerScreen = { x: e.screenX, y: e.screenY };
  }
  if (e.button === 3 || e.button === 4) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

window.addEventListener('mouseup', (e) => {
  if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
    lastPointerScreen = { x: e.screenX, y: e.screenY };
  }
  if (e.button === 3) {
    e.preventDefault();
    e.stopPropagation();
    goBack();
  } else if (e.button === 4) {
    e.preventDefault();
    e.stopPropagation();
    goForward();
  }
}, true);

window.addEventListener('auxclick', (e) => {
  if (e.button === 3 || e.button === 4) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

function searchInSubfolders(baseDir, query, results = [], limit = 250) {
  if (results.length >= limit) return results;
  try {
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });
    for (const entry of entries) {
      if (results.length >= limit) break;
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(baseDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.toLowerCase().includes(query)) {
          results.push({
            name: entry.name,
            fullPath,
            dirPath: baseDir,
            subName: path.basename(baseDir),
            isDir: true
          });
        }
        searchInSubfolders(fullPath, query, results, limit);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (AUDIO_EXTS.has(ext) && entry.name.toLowerCase().includes(query)) {
          results.push({
            name: path.parse(entry.name).name,
            ext: ext.replace('.', ''),
            fullPath,
            dirPath: baseDir,
            subName: path.basename(baseDir),
            isDir: false
          });
        }
      }
    }
  } catch (_) {}
  return results;
}

function executeSearch() {
  const q = searchInput.value.trim().toLowerCase();
  clearSearchBtn.classList.toggle('visible', q.length > 0);

  if (!q) {
    if (currentDir) openFolder(currentDir, false);
    return;
  }

  isSearchView = true;
  prevBtn.disabled = false;
  nextBtn.disabled = true;
  upBtn.disabled = true;

  let matches = [];

  if (searchGlobal && rootFolders.length > 0) {
    crumbsBar.textContent = t('searchingAll', q);
    for (const root of rootFolders) {
      searchInSubfolders(root, q, matches, 250);
    }
  } else if (currentDir) {
    crumbsBar.textContent = t('searchingSub', q, path.basename(currentDir));
    searchInSubfolders(currentDir, q, matches, 250);
  }

  const foundDirs = matches.filter(m => m.isDir);
  const foundFiles = matches.filter(m => !m.isDir);
  visibleItems = [...foundDirs, ...foundFiles];

  selectedIndex = visibleItems.findIndex(i => !i.isDir && i.fullPath === playingFilePath);
  renderItems(visibleItems, true);
}

searchInput.addEventListener('input', executeSearch);

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearSearchBtn.classList.remove('visible');
  if (currentDir) openFolder(currentDir, false);
});

scopeBtn.addEventListener('click', () => {
  searchGlobal = !searchGlobal;
  scopeBtn.textContent = searchGlobal ? t('scopeAll') : t('scopeSubfolders');
  scopeBtn.classList.toggle('global', searchGlobal);
  if (searchInput.value.trim()) executeSearch();
});

function buildSerializedTrackSpec() {
  if (trackConfig.mode === 'custom' && trackConfig.tracks.length > 0) {
    return trackConfig.tracks.join(',');
  }
  return trackConfig.mode;
}

function handleDragDropToTimeline(e, filePath) {
  const endX = (typeof e.screenX === 'number' && e.screenX !== 0) ? e.screenX : lastPointerScreen.x;
  const endY = (typeof e.screenY === 'number' && e.screenY !== 0) ? e.screenY : lastPointerScreen.y;

  const rect = document.body.getBoundingClientRect();
  const outsidePanel = (
    typeof e.clientX === 'number' &&
    (e.clientX < 0 || e.clientX > rect.width || e.clientY < 0 || e.clientY > rect.height)
  );

  if (outsidePanel || (endX !== 0 && endY !== 0)) {
    sendToPremiere(filePath);
  }
}

function renderItems(items, isSearchMode) {
  itemsList.innerHTML = '';
  if (items.length === 0) {
    itemsList.innerHTML = `<div class="placeholder-box">${t('noAudioFound')}</div>`;
    return;
  }

  items.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'row' + (item.isDir ? ' dir' : '') + (index === selectedIndex ? ' selected' : '');
    row.dataset.index = index;

    if (item.isDir) {
      const parentBadge = isSearchMode && item.subName
        ? `<span class="sub-badge" title="${t('openSubfolderTitle', item.fullPath)}">${item.subName}</span>`
        : '';

      row.innerHTML = `
        <div class="row-left">
          <span class="row-ico">${ICONS.folder}</span>
          <span class="row-name">${item.name}</span>
          ${parentBadge}
        </div>
      `;
      row.onclick = () => {
        if (isSearchMode) {
          const matchingRoot = rootFolders.find(r => item.fullPath.startsWith(r));
          if (matchingRoot && matchingRoot !== activeRoot) {
            activeRoot = matchingRoot;
            renderRootTabs();
          }
          searchInput.value = '';
          clearSearchBtn.classList.remove('visible');
        }
        openFolder(item.fullPath, true);
      };
    } else {
      row.draggable = true;

      const folderBadge = isSearchMode && item.subName
        ? `<span class="sub-badge" title="${t('openSubfolderTitle', item.dirPath)}">${item.subName}</span>`
        : '';

      row.innerHTML = `
        <div class="row-left">
          <span class="row-ico">${ICONS.audio}</span>
          <span class="row-name">${item.name}</span>
          ${folderBadge}
        </div>
        <div class="row-right">
          <span class="ext-label">${item.ext}</span>
          <button class="btn-insert" title="${t('insertRowTitle')}">${ICONS.plus}</button>
        </div>
      `;

      row.addEventListener('dragstart', (e) => {
        isInternalDrag = true;
        lastDraggedFilePath = item.fullPath;
        if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
          lastPointerScreen = { x: e.screenX, y: e.screenY };
        }
        try {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', item.fullPath);
        } catch (_) {}
      });

      row.addEventListener('dragend', (e) => {
        const dragged = lastDraggedFilePath || item.fullPath;
        isInternalDrag = false;
        lastDraggedFilePath = null;
        if (dragged) {
          handleDragDropToTimeline(e, dragged);
        }
      });

      const badgeEl = row.querySelector('.sub-badge');
      if (badgeEl) {
        badgeEl.onclick = (e) => {
          e.stopPropagation();
          const matchingRoot = rootFolders.find(r => item.dirPath.startsWith(r));
          if (matchingRoot) {
            activeRoot = matchingRoot;
            renderRootTabs();
          }
          searchInput.value = '';
          clearSearchBtn.classList.remove('visible');
          openFolder(item.dirPath, true);
        };
      }

      row.onclick = (e) => {
        if (e.target.closest('.btn-insert') || e.target.closest('.sub-badge')) return;
        previewItem(index);
      };

      row.ondblclick = () => {
        stopPreview();
        sendToPremiere(item.fullPath);
      };

      row.querySelector('.btn-insert').onclick = () => sendToPremiere(item.fullPath);
    }

    itemsList.appendChild(row);
  });
}

function stopPreview() {
  previewRequestId++;
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch (_) {}
  playBtn.innerHTML = ICONS.play;
  renderWaveform(0);
  if (audio.duration) {
    nowTime.textContent = `0:00 / ${formatDuration(audio.duration)}`;
  }
}

async function previewItem(index) {
  const item = visibleItems[index];
  if (!item || item.isDir) return;

  const reqId = ++previewRequestId;

  selectedIndex = index;
  document.querySelectorAll('.row.selected').forEach(el => el.classList.remove('selected'));
  const targetRow = itemsList.querySelector(`.row[data-index="${index}"]`);
  if (targetRow) {
    targetRow.classList.add('selected');
    targetRow.scrollIntoView({ block: 'nearest' });
  }

  playingFilePath = item.fullPath;
  nowTitle.textContent = `${item.name}.${item.ext}`;
  nowTitle.classList.remove('muted');

  if (audioCtx && audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }

  if (reqId !== previewRequestId) return;

  audio.src = toFileUrl(item.fullPath);
  audio.play().catch(() => {});
  playBtn.innerHTML = ICONS.pause;

  computeWaveform(item.fullPath);
}

async function computeWaveform(filePath) {
  if (!audioCtx) return;
  if (peaksCache.has(filePath)) {
    currentPeaks = peaksCache.get(filePath);
    renderWaveform(0);
    return;
  }

  try {
    const buffer = fs.readFileSync(filePath);
    const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const channel = decoded.getChannelData(0);
    const barsCount = 92;
    const step = Math.max(1, Math.floor(channel.length / barsCount));
    const peaks = [];

    for (let i = 0; i < barsCount; i++) {
      let maxVal = 0;
      const offset = i * step;
      for (let j = 0; j < step; j++) {
        const sample = Math.abs(channel[offset + j] || 0);
        if (sample > maxVal) maxVal = sample;
      }
      peaks.push(maxVal);
    }

    const highest = Math.max(...peaks) || 1;
    const normalized = peaks.map(v => v / highest);
    peaksCache.set(filePath, normalized);

    if (playingFilePath === filePath) {
      currentPeaks = normalized;
      renderWaveform(0);
    }
  } catch (_) {
    currentPeaks = [];
    renderWaveform(0);
  }
}

function renderWaveform(progress) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  if (!currentPeaks.length) return;

  const slot = w / currentPeaks.length;
  const barWidth = Math.max(1.5, slot - 1.5);
  const styles = getComputedStyle(document.documentElement);
  const playedColor = styles.getPropertyValue('--wave-played').trim() || '#e4e4e8';
  const idleColor = styles.getPropertyValue('--wave-idle').trim() || '#43434b';

  currentPeaks.forEach((amp, i) => {
    const x = i * slot + (slot - barWidth) / 2;
    const barHeight = Math.max(2, amp * (h - 8));
    const y = (h - barHeight) / 2;
    ctx.fillStyle = (i / currentPeaks.length) <= progress ? playedColor : idleColor;
    ctx.fillRect(x, y, barWidth, barHeight);
  });
}

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  renderWaveform(audio.currentTime / audio.duration);
  nowTime.textContent = `${formatDuration(audio.currentTime)} / ${formatDuration(audio.duration)}`;
});

audio.addEventListener('loadedmetadata', () => {
  nowTime.textContent = `0:00 / ${formatDuration(audio.duration)}`;
});

audio.addEventListener('ended', () => {
  if (!audio.loop) {
    playBtn.innerHTML = ICONS.play;
    renderWaveform(0);
  }
});

let isScrubbing = false;

function scrubToEvent(e) {
  if (!audio.duration) return;
  const rect = waveBox.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
  renderWaveform(ratio);
}

waveBox.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  isScrubbing = true;
  scrubToEvent(e);
  if (audio.paused && audio.src) {
    audio.play().catch(() => {});
    playBtn.innerHTML = ICONS.pause;
  }
});

window.addEventListener('mousemove', (e) => {
  if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
    lastPointerScreen = { x: e.screenX, y: e.screenY };
  }
  if (isScrubbing) scrubToEvent(e);
});

window.addEventListener('mouseup', (e) => {
  if (typeof e.screenX === 'number' && typeof e.screenY === 'number') {
    lastPointerScreen = { x: e.screenX, y: e.screenY };
  }
  if (e.button === 0) isScrubbing = false;
});

playBtn.addEventListener('click', () => {
  if (!audio.src) return;
  if (audio.paused) {
    audio.play().catch(() => {});
    playBtn.innerHTML = ICONS.pause;
  } else {
    audio.pause();
    playBtn.innerHTML = ICONS.play;
  }
});

loopBtn.addEventListener('click', () => {
  audio.loop = !audio.loop;
  loopBtn.classList.toggle('active', audio.loop);
});

sendBtn.addEventListener('click', () => {
  if (playingFilePath) sendToPremiere(playingFilePath);
});

volSlider.addEventListener('input', () => {
  audio.volume = parseFloat(volSlider.value);
  localStorage.setItem('lab_volume', volSlider.value);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (trackPopover.classList.contains('open')) {
      closeTrackPopover();
      return;
    }
    if (langPopover.classList.contains('open')) {
      closeLangPopover();
      return;
    }
  }

  const typing = document.activeElement === searchInput;

  if (e.key === 'Escape' && typing) {
    clearSearchBtn.click();
    searchInput.blur();
    return;
  }

  if (typing) return;

  if (e.code === 'Space') {
    e.preventDefault();
    playBtn.click();
  } else if (e.key === 'Enter' && playingFilePath) {
    e.preventDefault();
    sendToPremiere(playingFilePath);
  } else if (e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault();
    goBack();
  } else if (e.altKey && e.key === 'ArrowRight') {
    e.preventDefault();
    goForward();
  } else if (e.key === 'Backspace' && !searchInput.value.trim()) {
    e.preventDefault();
    upBtn.click();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const audioIndices = visibleItems
      .map((item, idx) => (!item.isDir ? idx : -1))
      .filter(idx => idx !== -1);
    if (!audioIndices.length) return;

    const currentPos = audioIndices.indexOf(selectedIndex);
    let nextPos = 0;
    if (e.key === 'ArrowDown') {
      nextPos = currentPos < audioIndices.length - 1 ? currentPos + 1 : 0;
    } else {
      nextPos = currentPos > 0 ? currentPos - 1 : audioIndices.length - 1;
    }
    previewItem(audioIndices[nextPos]);
  }
});

window.addEventListener('resize', () => {
  const prog = audio.duration ? audio.currentTime / audio.duration : 0;
  renderWaveform(prog);
});

function sendToPremiere(filePath) {
  const escaped = filePath.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const spec = buildSerializedTrackSpec();
  evalJSX(`insertAudioSmart("${escaped}", "${spec}")`, (result) => {
    if (result && result.startsWith('ERR:')) {
      const prev = nowTitle.textContent;
      nowTitle.textContent = translatePremiereError(result.replace('ERR:', ''));
      setTimeout(() => { nowTitle.textContent = prev; }, 2400);
    }
  });
}

// Inicialização
if (rootFolders.length > 0) {
  selectRoot(rootFolders[0]);
}
applyLanguage();