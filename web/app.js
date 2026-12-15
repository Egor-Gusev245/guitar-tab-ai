/**
 * Guitar AI Studio - Frontend Application
 * Handles audio playback, dual-stem Demucs mixer (play-along mode),
 * interactive waveform rendering, real-time synchronous chord display,
 * and intelligent guitar tab extraction with volume restrictions.
 */

// Application State
let currentTrack = "sample_song.wav";
let audioDuration = 0;
let isPlaying = false;
let loopRegion = false;
let regionStart = 0;
let regionEnd = 3.0;

let chordTimeline = [];
let audioBuffer = null;
let animationFrameId = null;

// Stem & Mixer State
let isStemMode = false;
let stemUrls = null; // { guitar_url, no_guitar_url }
let masterVolume = 0.9;
let guitarVolume = 1.0;
let guitarMuted = false;
let noGuitarVolume = 1.0;
let noGuitarMuted = false;

// DOM Elements
const audio = document.getElementById("audioElement");
const audioGuitar = document.getElementById("audioStemGuitar");
const audioNoGuitar = document.getElementById("audioStemNoGuitar");

const trackSelect = document.getElementById("trackSelect");
const audioUpload = document.getElementById("audioUpload");
const currentTrackTitle = document.getElementById("currentTrackTitle");
const timeDisplay = document.getElementById("timeDisplay");

// Harmony Elements
const currentChordEl = document.getElementById("currentChord");
const chordConfidenceEl = document.getElementById("chordConfidence");
const nextChordEl = document.getElementById("nextChord");
const nextChordTimerEl = document.getElementById("nextChordTimer");
const progressionStrip = document.getElementById("progressionStrip");
const harmonyStatus = document.getElementById("harmonyStatus");

// Stems Elements
const stemsStatus = document.getElementById("stemsStatus");
const stemsPrompt = document.getElementById("stemsPrompt");
const stemsMixer = document.getElementById("stemsMixer");
const btnSeparateStems = document.getElementById("btnSeparateStems");
const stemsBtnIcon = document.getElementById("stemsBtnIcon");
const stemsBtnText = document.getElementById("stemsBtnText");

const guitarChannel = document.getElementById("guitarChannel");
const btnMuteGuitar = document.getElementById("btnMuteGuitar");
const volGuitar = document.getElementById("volGuitar");
const volGuitarVal = document.getElementById("volGuitarVal");
const guitarStateText = document.getElementById("guitarStateText");
const guitarHint = document.getElementById("guitarHint");

const noGuitarChannel = document.getElementById("noGuitarChannel");
const btnMuteNoGuitar = document.getElementById("btnMuteNoGuitar");
const volNoGuitar = document.getElementById("volNoGuitar");
const volNoGuitarVal = document.getElementById("volNoGuitarVal");
const noGuitarStateText = document.getElementById("noGuitarStateText");

// Waveform & Region Elements
const waveformWrapper = document.getElementById("waveformWrapper");
const waveformCanvas = document.getElementById("waveformCanvas");
const selectionOverlay = document.getElementById("selectionOverlay");
const handleLeft = document.getElementById("handleLeft");
const handleRight = document.getElementById("handleRight");
const playhead = document.getElementById("playhead");
const regionTimeEl = document.getElementById("regionTime");
const regionDurationEl = document.getElementById("regionDuration");

// Controls
const btnPlay = document.getElementById("btnPlay");
const playIcon = document.getElementById("playIcon");
const playText = document.getElementById("playText");
const btnLoopRegion = document.getElementById("btnLoopRegion");
const loopBtnText = document.getElementById("loopBtnText");
const btnResetRegion = document.getElementById("btnResetRegion");
const loopStartInput = document.getElementById("loopStartInput");
const loopEndInput = document.getElementById("loopEndInput");
const btnSetStartNow = document.getElementById("btnSetStartNow");
const btnSetEndNow = document.getElementById("btnSetEndNow");
const btnApplyLoop = document.getElementById("btnApplyLoop");
const volumeSlider = document.getElementById("volumeSlider");

// Tabs
const chkDemucsTabs = document.getElementById("chkDemucsTabs");
const guitarMuteWarning = document.getElementById("guitarMuteWarning");
const btnExtractTabs = document.getElementById("btnExtractTabs");
const tabBtnIcon = document.getElementById("tabBtnIcon");
const tabBtnText = document.getElementById("tabBtnText");
const tabStatus = document.getElementById("tabStatus");
const tabActions = document.getElementById("tabActions");
const btnPlayTabSnippet = document.getElementById("btnPlayTabSnippet");
const btnCopyTab = document.getElementById("btnCopyTab");
const btnDownloadTab = document.getElementById("btnDownloadTab");
const notesSummary = document.getElementById("notesSummary");
const notesChips = document.getElementById("notesChips");

// Visual Tab & Fretboard Views
const tabViewSwitcher = document.getElementById("tabViewSwitcher");
const btnViewVisual = document.getElementById("btnViewVisual");
const btnViewFretboard = document.getElementById("btnViewFretboard");
const btnViewAscii = document.getElementById("btnViewAscii");

const visualTabViewer = document.getElementById("visualTabViewer");
const visualTabScroll = document.getElementById("visualTabScroll");
const tabTracksArea = document.getElementById("tabTracksArea");
const tabPlayhead = document.getElementById("tabPlayhead");
const tabNotesContainer = document.getElementById("tabNotesContainer");
const tabEmptyOverlay = document.getElementById("tabEmptyOverlay");
const btnQuickExtract = document.getElementById("btnQuickExtract");

const fretboardViewer = document.getElementById("fretboardViewer");
const guitarFretboard = document.getElementById("guitarFretboard");
const fretboardActiveNoteName = document.getElementById("fretboardActiveNoteName");
const fretboardActivePos = document.getElementById("fretboardActivePos");

const tabViewer = document.getElementById("tabViewer");
const asciiTabContent = document.getElementById("asciiTabContent");

let currentTabSlices = [];
let currentTabSnippetStart = 0.0;
let currentTabSnippetEnd = 0.0;
let activeTabView = "visual";

// Speed Elements
const speedBtnGroup = document.getElementById("speedBtnGroup");
let currentPlaybackSpeed = 1.0;

// Profile & Auth Elements
const btnProfileToggle = document.getElementById("btnProfileToggle");
const profileBackdrop = document.getElementById("profileBackdrop");
const profileDrawer = document.getElementById("profileDrawer");
const btnCloseDrawer = document.getElementById("btnCloseDrawer");
const headerAvatar = document.getElementById("headerAvatar");
const headerUsername = document.getElementById("headerUsername");

const drawerAuthSection = document.getElementById("drawerAuthSection");
const drawerProfileSection = document.getElementById("drawerProfileSection");
const btnTabLogin = document.getElementById("btnTabLogin");
const btnTabRegister = document.getElementById("btnTabRegister");
const formLogin = document.getElementById("formLogin");
const formRegister = document.getElementById("formRegister");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginErrorMsg = document.getElementById("loginErrorMsg");
const regUsername = document.getElementById("regUsername");
const regPassword = document.getElementById("regPassword");
const regAvatarVal = document.getElementById("regAvatarVal");
const regErrorMsg = document.getElementById("regErrorMsg");
const avatarPickerGrid = document.getElementById("avatarPickerGrid");
const linkGoToRegister = document.getElementById("linkGoToRegister");
const linkGoToLogin = document.getElementById("linkGoToLogin");

const profileAvatarDisplay = document.getElementById("profileAvatarDisplay");
const profileNickname = document.getElementById("profileNickname");
const btnLogout = document.getElementById("btnLogout");
const btnOpenAvatarPicker = document.getElementById("btnOpenAvatarPicker");
const quickAvatarPanel = document.getElementById("quickAvatarPanel");
const quickAvatarGrid = document.getElementById("quickAvatarGrid");
const savedCountBadge = document.getElementById("savedCountBadge");
const btnRefreshSaved = document.getElementById("btnRefreshSaved");
const savedSongsList = document.getElementById("savedSongsList");
const btnSaveToProfile = document.getElementById("btnSaveToProfile");

let currentUser = null;
let authToken = localStorage.getItem("studio_auth_token") || null;

// --- Initialization ---
async function init() {
  if (window.location.protocol === "file:") {
    const banner = document.createElement("div");
    banner.style.cssText =
      "background:#7c3aed; color:#fff; padding:14px 20px; font-weight:600; text-align:center; font-size:0.95rem; z-index:9999; box-shadow:0 4px 15px rgba(0,0,0,0.6); position:sticky; top:0;";
    banner.innerHTML = `
      ⚠️ Внимание: страница открыта как локальный файл (<code>file://</code>), поэтому браузер блокирует аудиопоток и API.<br>
      Пожалуйста, запустите <code>start_studio.bat</code> и откройте приложение по адресу: 
      <a href="http://127.0.0.1:8080" style="color:#ffffff; text-decoration:underline; font-weight:bold; margin-left:6px;">http://127.0.0.1:8080</a>
    `;
    document.body.prepend(banner);
  }

  setupEventListeners();
  buildFretboardGrid();
  await checkAuthStatus();
  await loadTrackList();
  if (trackSelect.value) {
    loadTrack(trackSelect.value);
  }
}

// --- Event Listeners ---
function setupEventListeners() {
  trackSelect.addEventListener("change", (e) => loadTrack(e.target.value));
  audioUpload.addEventListener("change", handleFileUpload);

  btnPlay.addEventListener("click", togglePlay);
  btnLoopRegion.addEventListener("click", toggleLoopRegion);
  btnResetRegion.addEventListener("click", resetRegionToFull);
  volumeSlider.addEventListener("input", onMasterVolumeChange);

  // Manual Loop A-B Controls
  if (btnApplyLoop) btnApplyLoop.addEventListener("click", applyManualLoopTimecodes);
  if (btnSetStartNow) btnSetStartNow.addEventListener("click", setLoopStartToCurrent);
  if (btnSetEndNow) btnSetEndNow.addEventListener("click", setLoopEndToCurrent);
  if (loopStartInput) {
    loopStartInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyManualLoopTimecodes();
        loopStartInput.blur();
      }
    });
    loopStartInput.addEventListener("blur", applyManualLoopTimecodes);
  }
  if (loopEndInput) {
    loopEndInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyManualLoopTimecodes();
        loopEndInput.blur();
      }
    });
    loopEndInput.addEventListener("blur", applyManualLoopTimecodes);
  }

  // Stems & Mixer Listeners
  btnSeparateStems.addEventListener("click", requestStemSeparation);
  btnMuteGuitar.addEventListener("click", toggleGuitarMute);
  volGuitar.addEventListener("input", onGuitarVolumeChange);
  btnMuteNoGuitar.addEventListener("click", toggleNoGuitarMute);
  volNoGuitar.addEventListener("input", onNoGuitarVolumeChange);

  // Tabs Listeners
  btnExtractTabs.addEventListener("click", requestTabExtraction);
  if (btnQuickExtract) btnQuickExtract.addEventListener("click", requestTabExtraction);
  btnCopyTab.addEventListener("click", copyTabToClipboard);
  btnDownloadTab.addEventListener("click", downloadTabFile);

  // Speed Selector Buttons
  const speedBtns = document.querySelectorAll(".btn-speed");
  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const spd = parseFloat(btn.dataset.speed);
      setPlaybackSpeed(spd);
    });
  });

  if (btnViewVisual) btnViewVisual.addEventListener("click", () => switchTabView("visual"));
  if (btnViewFretboard) btnViewFretboard.addEventListener("click", () => switchTabView("fretboard"));
  if (btnViewAscii) btnViewAscii.addEventListener("click", () => switchTabView("ascii"));
  if (btnPlayTabSnippet) btnPlayTabSnippet.addEventListener("click", playTabSnippet);
  if (btnSaveToProfile) btnSaveToProfile.addEventListener("click", saveCurrentSongToProfile);

  // Profile Drawer & Auth Listeners
  if (btnProfileToggle) btnProfileToggle.addEventListener("click", openProfileDrawer);
  if (btnCloseDrawer) btnCloseDrawer.addEventListener("click", closeProfileDrawer);
  if (profileBackdrop) profileBackdrop.addEventListener("click", closeProfileDrawer);

  if (btnTabLogin) btnTabLogin.addEventListener("click", () => switchAuthTab("login"));
  if (btnTabRegister) btnTabRegister.addEventListener("click", () => switchAuthTab("register"));
  if (linkGoToRegister) linkGoToRegister.addEventListener("click", (e) => { e.preventDefault(); switchAuthTab("register"); });
  if (linkGoToLogin) linkGoToLogin.addEventListener("click", (e) => { e.preventDefault(); switchAuthTab("login"); });

  if (formLogin) formLogin.addEventListener("submit", handleLogin);
  if (formRegister) formRegister.addEventListener("submit", handleRegister);
  if (btnLogout) btnLogout.addEventListener("click", handleLogout);

  // Avatar Choice Grid in Registration
  if (avatarPickerGrid) {
    const avatarBtns = avatarPickerGrid.querySelectorAll(".avatar-choice-btn");
    avatarBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        avatarBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        if (regAvatarVal) regAvatarVal.value = btn.dataset.avatar;
      });
    });
  }

  // Quick Avatar Change in Profile
  if (btnOpenAvatarPicker && quickAvatarPanel) {
    btnOpenAvatarPicker.addEventListener("click", () => {
      quickAvatarPanel.style.display = quickAvatarPanel.style.display === "none" ? "block" : "none";
    });
  }
  if (quickAvatarGrid) {
    const qBtns = quickAvatarGrid.querySelectorAll(".avatar-choice-btn");
    qBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        handleUpdateAvatar(btn.dataset.avatar);
      });
    });
  }

  if (btnRefreshSaved) btnRefreshSaved.addEventListener("click", loadSavedSongs);

  // Audio Events
  audio.addEventListener("loadedmetadata", onAudioLoadedMetadata);
  audio.addEventListener("ended", onAudioEnded);
  audio.addEventListener("error", onAudioError);

  audioGuitar.addEventListener("error", onAudioError);
  audioNoGuitar.addEventListener("error", onAudioError);

  // Keyboard Hotkeys
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && profileDrawer && profileDrawer.classList.contains("is-open")) {
      closeProfileDrawer();
      return;
    }
    if (e.code === "Space" && e.target.tagName !== "INPUT" && e.target.tagName !== "SELECT" && e.target.tagName !== "TEXTAREA") {
      e.preventDefault();
      togglePlay();
    }
  });

  setupWaveformInteractions();
}

function onAudioError(e) {
  const err = e.target.error;
  console.warn("Audio element error event:", err);
}

// --- Track Loading & APIs ---
async function loadTrackList() {
  try {
    const res = await fetch("/api/tracks");
    const data = await res.json();
    trackSelect.innerHTML = "";

    data.tracks.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.filename;
      opt.textContent = t.label;
      trackSelect.appendChild(opt);
    });

    if (data.tracks.length > 0) {
      trackSelect.value = data.tracks[0].filename;
    }
  } catch (err) {
    console.error("Failed to load tracks:", err);
    harmonyStatus.textContent = "Сервер не запущен (запустите start_studio.bat)";
  }
}

async function loadTrack(filename) {
  currentTrack = filename;
  currentTrackTitle.textContent = filename;
  pauseAudio();

  const streamUrl = `/audio/${encodeURIComponent(filename)}`;
  audio.src = streamUrl;
  audio.load();

  // Reset stems mode for new track
  isStemMode = false;
  stemUrls = null;
  audioGuitar.src = "";
  audioNoGuitar.src = "";

  // 1. Load waveform visually
  loadAudioWaveform(streamUrl);

  // 2. Step 1: Detect harmony chords FIRST
  await loadChords(filename);

  // 3. Step 2: Check if stems already exist for Demucs play-along
  await checkStemsStatus(filename);

  // Update tabs button restriction
  updateGuitarRestrictionUI();
}

async function handleFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  harmonyStatus.textContent = "Загрузка файла...";
  try {
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    await loadTrackList();
    trackSelect.value = data.filename;
    loadTrack(data.filename);
  } catch (err) {
    alert("Ошибка загрузки файла: " + err.message);
  }
}

// --- Chord Harmony ---
async function loadChords(filename) {
  harmonyStatus.textContent = "Анализ гармонии...";
  currentChordEl.textContent = "—";
  chordConfidenceEl.textContent = "Вычисление...";
  progressionStrip.innerHTML = '<span style="color:#8e95a5; font-size:0.8rem;">Анализ аккордов...</span>';

  try {
    const res = await fetch(`/api/chords?file=${encodeURIComponent(filename)}`);
    const data = await res.json();
    chordTimeline = data.segments || [];
    renderProgressionStrip();
    harmonyStatus.textContent = `Готово (${chordTimeline.length} аккордов)`;
  } catch (err) {
    harmonyStatus.textContent = "Ошибка анализа";
    console.error("Chord error:", err);
  }
}

function renderProgressionStrip() {
  progressionStrip.innerHTML = "";
  if (!chordTimeline.length) return;

  chordTimeline.forEach((seg, index) => {
    const chip = document.createElement("div");
    chip.className = "chord-chip";
    chip.dataset.index = index;
    chip.dataset.start = seg.start;
    chip.dataset.end = seg.end;

    chip.innerHTML = `
      <div class="chip-chord">${seg.chord}</div>
      <div class="chip-time">${seg.start.toFixed(1)}s</div>
    `;

    chip.addEventListener("click", () => {
      seekAudio(seg.start);
      updatePlayheadPosition();
      updateHarmonyUI();
    });

    progressionStrip.appendChild(chip);
  });
}

// --- Demucs Stem Separation & Play-Along Mixer ---
async function checkStemsStatus(filename) {
  stemsStatus.textContent = "Проверка...";
  try {
    const res = await fetch(`/api/stems-status?file=${encodeURIComponent(filename)}`);
    const data = await res.json();
    if (data.separated) {
      applyStemMode(data.guitar_url, data.no_guitar_url);
      stemsStatus.textContent = "Стемы готовы";
    } else {
      disableStemMode();
      stemsStatus.textContent = "Стемы не разделены";
    }
  } catch (err) {
    console.warn("Stem check error:", err);
    disableStemMode();
  }
}

function applyStemMode(guitarUrl, noGuitarUrl) {
  isStemMode = true;
  stemUrls = { guitar_url: guitarUrl, no_guitar_url: noGuitarUrl };

  audioGuitar.src = guitarUrl;
  audioNoGuitar.src = noGuitarUrl;
  audioGuitar.load();
  audioNoGuitar.load();

  stemsPrompt.style.display = "none";
  stemsMixer.style.display = "grid";

  applyMixerVolumes();
  updateGuitarRestrictionUI();
}

function disableStemMode() {
  isStemMode = false;
  stemUrls = null;
  stemsPrompt.style.display = "flex";
  stemsMixer.style.display = "none";
  updateGuitarRestrictionUI();
}

async function requestStemSeparation() {
  btnSeparateStems.disabled = true;
  stemsBtnIcon.textContent = "⏳";
  stemsBtnText.textContent = "Demucs разделяет трек... (подождите)";
  stemsStatus.textContent = "Разделение стемов (htdemucs_6s)...";

  try {
    const res = await fetch("/api/separate-stems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file: currentTrack }),
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);

    applyStemMode(data.guitar_url, data.no_guitar_url);
    stemsStatus.textContent = `Готово за ${data.elapsed_time}с`;
    alert("🎉 " + data.message + "\nТеперь вы можете выключать или приглушать гитару и подыгрывать под минус!");
  } catch (err) {
    alert("Ошибка разделения стемов: " + err.message);
    stemsStatus.textContent = "Ошибка Demucs";
  } finally {
    btnSeparateStems.disabled = false;
    stemsBtnIcon.textContent = "🎛️";
    stemsBtnText.textContent = "Разделить на стемы (Demucs)";
  }
}

// Mixer Controls
function toggleGuitarMute() {
  guitarMuted = !guitarMuted;
  btnMuteGuitar.textContent = guitarMuted ? "Включить" : "Выключить";
  btnMuteGuitar.classList.toggle("is-muted", guitarMuted);
  guitarChannel.classList.toggle("channel-muted", guitarMuted);
  guitarStateText.textContent = guitarMuted ? "Заглушено" : "Звучит";
  applyMixerVolumes();
  updateGuitarRestrictionUI();
}

function onGuitarVolumeChange(e) {
  guitarVolume = parseFloat(e.target.value);
  volGuitarVal.textContent = `${Math.round(guitarVolume * 100)}%`;
  if (guitarVolume > 0 && guitarMuted) {
    toggleGuitarMute();
  }
  applyMixerVolumes();
  updateGuitarRestrictionUI();
}

function toggleNoGuitarMute() {
  noGuitarMuted = !noGuitarMuted;
  btnMuteNoGuitar.textContent = noGuitarMuted ? "Включить" : "Выключить";
  btnMuteNoGuitar.classList.toggle("is-muted", noGuitarMuted);
  noGuitarChannel.classList.toggle("channel-muted", noGuitarMuted);
  noGuitarStateText.textContent = noGuitarMuted ? "Заглушено" : "Звучит";
  applyMixerVolumes();
}

function onNoGuitarVolumeChange(e) {
  noGuitarVolume = parseFloat(e.target.value);
  volNoGuitarVal.textContent = `${Math.round(noGuitarVolume * 100)}%`;
  if (noGuitarVolume > 0 && noGuitarMuted) {
    toggleNoGuitarMute();
  }
  applyMixerVolumes();
}

function onMasterVolumeChange(e) {
  masterVolume = parseFloat(e.target.value);
  applyMixerVolumes();
}

function applyMixerVolumes() {
  if (isStemMode) {
    audio.volume = 0;
    audioGuitar.volume = guitarMuted ? 0 : guitarVolume * masterVolume;
    audioNoGuitar.volume = noGuitarMuted ? 0 : noGuitarVolume * masterVolume;
  } else {
    audio.volume = masterVolume;
  }
}

// Restriction: Disable tab extraction ONLY if stems are separated AND guitar is muted or volume = 0
function updateGuitarRestrictionUI() {
  if (!isStemMode) {
    // Standard mode (stems NOT separated): NO restriction or warning should ever appear
    if (guitarMuteWarning) guitarMuteWarning.style.display = "none";
    if (btnExtractTabs) btnExtractTabs.disabled = false;
    return;
  }

  const isEffectiveGuitarZero = (guitarMuted || guitarVolume <= 0.01);

  if (isEffectiveGuitarZero) {
    btnExtractTabs.disabled = true;
    guitarMuteWarning.style.display = "block";
    guitarHint.textContent = "⚠️ Гитара заглушена: табы недоступны";
    guitarHint.className = "guitar-status-hint is-warning";
    guitarChannel.classList.add("channel-muted");
  } else {
    btnExtractTabs.disabled = false;
    guitarMuteWarning.style.display = "none";
    guitarHint.textContent = "Гитара включена: можно снимать табы";
    guitarHint.className = "guitar-status-hint";
    if (!guitarMuted) guitarChannel.classList.remove("channel-muted");
  }
}

// --- Waveform Rendering (Offline Canvas) ---
async function loadAudioWaveform(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const arrayBuffer = await response.arrayBuffer();
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    audioCtx.decodeAudioData(
      arrayBuffer,
      (decoded) => {
        audioBuffer = decoded;
        drawWaveform();
      },
      (err) => console.warn("decodeAudioData error:", err)
    );
  } catch (err) {
    console.error("Waveform decode error:", err);
  }
}

function drawWaveform() {
  if (!audioBuffer) return;
  const canvas = waveformCanvas;
  const ctx = canvas.getContext("2d");

  const dpr = window.devicePixelRatio || 1;
  const rect = waveformWrapper.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  const rawData = audioBuffer.getChannelData(0);
  const step = Math.ceil(rawData.length / width);
  const amp = height / 2;

  ctx.clearRect(0, 0, width, height);

  // Black-Violet-White Gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#c084fc");
  gradient.addColorStop(0.5, "#ffffff");
  gradient.addColorStop(1, "#7c3aed");
  ctx.fillStyle = gradient;

  for (let i = 0; i < width; i++) {
    let min = 1.0;
    let max = -1.0;
    for (let j = 0; j < step; j++) {
      const datum = rawData[i * step + j];
      if (datum < min) min = datum;
      if (datum > max) max = datum;
    }
    const yTop = (1 + min) * amp;
    const yBottom = Math.max(1, (max - min) * amp);
    ctx.fillRect(i, yTop, 1, yBottom);
  }

  updateSelectionOverlayPosition();
}

window.addEventListener("resize", () => {
  if (audioBuffer) drawWaveform();
  updateSelectionOverlayPosition();
  updatePlayheadPosition();
});

// --- Waveform Interaction & Region Selection ---
function setupWaveformInteractions() {
  let isDragging = false;
  let dragType = null;
  let startX = 0;
  let initialRegionStart = 0;
  let initialRegionEnd = 0;

  function getTimeFromX(clientX) {
    const rect = waveformWrapper.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    return (x / rect.width) * (audioDuration || 1);
  }

  handleLeft.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    isDragging = true;
    dragType = "left";
  });

  handleRight.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    isDragging = true;
    dragType = "right";
  });

  selectionOverlay.addEventListener("mousedown", (e) => {
    if (e.target === handleLeft || e.target === handleRight) return;
    isDragging = true;
    dragType = "move";
    startX = e.clientX;
    initialRegionStart = regionStart;
    initialRegionEnd = regionEnd;
  });

  waveformWrapper.addEventListener("mousedown", (e) => {
    if (e.target.closest("#selectionOverlay")) return;
    const clickTime = getTimeFromX(e.clientX);
    seekAudio(clickTime);
    updatePlayheadPosition();

    isDragging = true;
    dragType = "create";
    regionStart = clickTime;
    regionEnd = clickTime + 0.1;
    updateSelectionOverlayPosition();
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const curTime = getTimeFromX(e.clientX);

    if (dragType === "create") {
      regionEnd = Math.max(regionStart + 0.1, curTime);
    } else if (dragType === "left") {
      regionStart = Math.min(curTime, regionEnd - 0.2);
    } else if (dragType === "right") {
      regionEnd = Math.max(curTime, regionStart + 0.2);
    } else if (dragType === "move") {
      const rect = waveformWrapper.getBoundingClientRect();
      const dt = ((e.clientX - startX) / rect.width) * audioDuration;
      const dur = initialRegionEnd - initialRegionStart;
      let newStart = initialRegionStart + dt;
      let newEnd = initialRegionEnd + dt;
      if (newStart < 0) {
        newStart = 0;
        newEnd = dur;
      }
      if (newEnd > audioDuration) {
        newEnd = audioDuration;
        newStart = audioDuration - dur;
      }
      regionStart = Math.max(0, newStart);
      regionEnd = Math.min(audioDuration, newEnd);
    }

    updateSelectionOverlayPosition();
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      dragType = null;
    }
  });
}

function formatSecondsToTimecode(sec) {
  if (isNaN(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const mStr = String(m).padStart(2, "0");
  const sStr = s < 10 ? `0${s.toFixed(1)}` : s.toFixed(1);
  return `${mStr}:${sStr}`;
}

function parseTimeToSeconds(inputStr, fallbackVal) {
  if (typeof inputStr !== "string") {
    return typeof inputStr === "number" && !isNaN(inputStr) ? inputStr : fallbackVal;
  }
  const clean = inputStr.trim().replace(",", ".");
  if (!clean) return fallbackVal;

  if (clean.includes(":")) {
    const parts = clean.split(":");
    if (parts.length === 2) {
      const mins = parseFloat(parts[0]);
      const secs = parseFloat(parts[1]);
      if (!isNaN(mins) && !isNaN(secs)) {
        return Math.max(0, mins * 60 + secs);
      }
    } else if (parts.length === 3) {
      const hours = parseFloat(parts[0]);
      const mins = parseFloat(parts[1]);
      const secs = parseFloat(parts[2]);
      if (!isNaN(hours) && !isNaN(mins) && !isNaN(secs)) {
        return Math.max(0, hours * 3600 + mins * 60 + secs);
      }
    }
  }

  const num = parseFloat(clean);
  if (!isNaN(num)) {
    return Math.max(0, num);
  }
  return fallbackVal;
}

function applyManualLoopTimecodes() {
  if (!audioDuration) return;

  const rawStart = loopStartInput ? loopStartInput.value : "";
  const rawEnd = loopEndInput ? loopEndInput.value : "";

  let start = parseTimeToSeconds(rawStart, regionStart);
  let end = parseTimeToSeconds(rawEnd, regionEnd);

  // If user entered end <= start, default to start + 2.0s
  if (end <= start) {
    end = Math.min(audioDuration, start + 2.0);
  }

  // Bounds checks
  start = Math.max(0, Math.min(start, audioDuration - 0.1));
  end = Math.max(start + 0.1, Math.min(end, audioDuration));

  regionStart = start;
  regionEnd = end;

  if (loopStartInput && document.activeElement !== loopStartInput) {
    loopStartInput.value = formatSecondsToTimecode(regionStart);
  }
  if (loopEndInput && document.activeElement !== loopEndInput) {
    loopEndInput.value = formatSecondsToTimecode(regionEnd);
  }

  updateSelectionOverlayPosition();

  // If currently playing in loop mode and playhead is outside region, jump into region
  if (loopRegion && isPlaying) {
    const cur = getCurrentAudioTime();
    if (cur < regionStart || cur >= regionEnd) {
      seekAudio(regionStart);
    }
  }
}

function setLoopStartToCurrent() {
  const cur = getCurrentAudioTime();
  if (loopStartInput) {
    loopStartInput.value = formatSecondsToTimecode(cur);
  }
  applyManualLoopTimecodes();
}

function setLoopEndToCurrent() {
  const cur = getCurrentAudioTime();
  if (loopEndInput) {
    loopEndInput.value = formatSecondsToTimecode(cur);
  }
  applyManualLoopTimecodes();
}

function updateSelectionOverlayPosition() {
  if (!audioDuration) return;
  const rect = waveformWrapper.getBoundingClientRect();
  const leftPx = (regionStart / audioDuration) * rect.width;
  const widthPx = ((regionEnd - regionStart) / audioDuration) * rect.width;

  selectionOverlay.style.left = `${leftPx}px`;
  selectionOverlay.style.width = `${Math.max(8, widthPx)}px`;

  regionTimeEl.textContent = `${regionStart.toFixed(2)}s – ${regionEnd.toFixed(2)}s`;
  regionDurationEl.textContent = `${(regionEnd - regionStart).toFixed(2)}s`;

  // Bidirectional sync with manual inputs if user is not actively typing
  if (loopStartInput && document.activeElement !== loopStartInput) {
    loopStartInput.value = formatSecondsToTimecode(regionStart);
  }
  if (loopEndInput && document.activeElement !== loopEndInput) {
    loopEndInput.value = formatSecondsToTimecode(regionEnd);
  }
}

function resetRegionToFull() {
  regionStart = 0;
  regionEnd = audioDuration || 3.0;
  updateSelectionOverlayPosition();
}

function toggleLoopRegion() {
  loopRegion = !loopRegion;
  if (btnLoopRegion) {
    btnLoopRegion.classList.toggle("is-looping", loopRegion);
  }
  if (loopBtnText) {
    loopBtnText.textContent = loopRegion ? "Петля: ВКЛ" : "Петля A-B";
  }

  if (loopRegion) {
    applyManualLoopTimecodes();
    if (isPlaying) {
      const cur = getCurrentAudioTime();
      if (cur < regionStart || cur >= regionEnd) {
        seekAudio(regionStart);
      }
    }
  }
}

// --- Playback Speed & Tuning Helpers ---
function setPlaybackSpeed(speed) {
  currentPlaybackSpeed = speed;

  audio.playbackRate = speed;
  audioGuitar.playbackRate = speed;
  audioNoGuitar.playbackRate = speed;

  const buttons = document.querySelectorAll(".btn-speed");
  buttons.forEach((btn) => {
    btn.classList.toggle("active", parseFloat(btn.dataset.speed) === speed);
  });
}

// --- Playback Controls (Supporting Dual-Stem Sync) ---
function togglePlay() {
  if (isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

function getCurrentAudioTime() {
  return isStemMode ? (audioGuitar.currentTime || audioNoGuitar.currentTime || 0) : audio.currentTime;
}

function seekAudio(timeInSec) {
  if (isStemMode) {
    audioGuitar.currentTime = timeInSec;
    audioNoGuitar.currentTime = timeInSec;
  }
  audio.currentTime = timeInSec;
}

function playAudio() {
  const curTime = getCurrentAudioTime();
  if (loopRegion && curTime >= regionEnd) {
    seekAudio(regionStart);
  }

  applyMixerVolumes();

  // Maintain active playback speed
  audio.playbackRate = currentPlaybackSpeed;
  audioGuitar.playbackRate = currentPlaybackSpeed;
  audioNoGuitar.playbackRate = currentPlaybackSpeed;

  if (isStemMode) {
    // Sync both stems
    const t = audioGuitar.currentTime || 0;
    audioGuitar.currentTime = t;
    audioNoGuitar.currentTime = t;

    Promise.all([audioGuitar.play(), audioNoGuitar.play()])
      .then(() => {
        isPlaying = true;
        playIcon.textContent = "⏸";
        playText.textContent = "Пауза";
        startPlaybackLoop();
      })
      .catch((err) => console.log("Stem play error:", err));
  } else {
    audio
      .play()
      .then(() => {
        isPlaying = true;
        playIcon.textContent = "⏸";
        playText.textContent = "Пауза";
        startPlaybackLoop();
      })
      .catch((err) => console.log("Audio play error:", err));
  }
}

function pauseAudio() {
  audio.pause();
  audioGuitar.pause();
  audioNoGuitar.pause();
  isPlaying = false;
  playIcon.textContent = "▶";
  playText.textContent = "Играть";
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  updateTabPlaybackSync();
}

function onAudioLoadedMetadata() {
  audioDuration = audio.duration;
  regionStart = 0;
  regionEnd = Math.min(3.0, audioDuration);
  updateSelectionOverlayPosition();
  updateTimeDisplay();
  if (audioBuffer) drawWaveform();
}

function onAudioEnded() {
  pauseAudio();
  seekAudio(0);
  updatePlayheadPosition();
  updateHarmonyUI();
  updateTabPlaybackSync();
}

// --- Playback Loop & Real-Time Sync ---
function startPlaybackLoop() {
  function loop() {
    if (!isPlaying) return;

    const curTime = getCurrentAudioTime();

    // A-B Loop Check
    if (loopRegion && curTime >= regionEnd) {
      seekAudio(regionStart);
    }

    // Stem resync check (if drifted > 40ms)
    if (isStemMode) {
      const diff = Math.abs(audioGuitar.currentTime - audioNoGuitar.currentTime);
      if (diff > 0.04) {
        audioNoGuitar.currentTime = audioGuitar.currentTime;
      }
    }

    updatePlayheadPosition();
    updateTimeDisplay();
    updateHarmonyUI();
    updateTabPlaybackSync();

    animationFrameId = requestAnimationFrame(loop);
  }
  animationFrameId = requestAnimationFrame(loop);
}

function updatePlayheadPosition() {
  if (!audioDuration) return;
  const curTime = getCurrentAudioTime();
  const rect = waveformWrapper.getBoundingClientRect();
  const x = (curTime / audioDuration) * rect.width;
  playhead.style.left = `${x}px`;
}

function updateTimeDisplay() {
  const curTime = getCurrentAudioTime();
  timeDisplay.textContent = `${formatTime(curTime)} / ${formatTime(audioDuration)}`;
}

function formatTime(sec) {
  if (isNaN(sec)) return "00:00.0";
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1);
  return `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`;
}

// --- Synchronous Harmony UI ---
let lastActiveChord = "";

function updateHarmonyUI() {
  if (!chordTimeline.length) return;
  const curTime = getCurrentAudioTime();

  let currentSeg = null;
  let nextSeg = null;

  for (let i = 0; i < chordTimeline.length; i++) {
    const seg = chordTimeline[i];
    if (seg.start <= curTime && curTime < seg.end) {
      currentSeg = seg;
      if (i + 1 < chordTimeline.length) {
        nextSeg = chordTimeline[i + 1];
      }
      break;
    }
  }

  if (!currentSeg && curTime >= chordTimeline[chordTimeline.length - 1].start) {
    currentSeg = chordTimeline[chordTimeline.length - 1];
  }

  if (currentSeg) {
    const chordName = currentSeg.chord === "N" ? "—" : currentSeg.chord;
    if (chordName !== lastActiveChord) {
      lastActiveChord = chordName;
      currentChordEl.textContent = chordName;
      currentChordEl.classList.add("active-pulse");
      setTimeout(() => currentChordEl.classList.remove("active-pulse"), 180);
    }

    chordConfidenceEl.textContent =
      currentSeg.chord === "N"
        ? "Пауза / тишина"
        : `Уверенность: ${Math.round(currentSeg.confidence * 100)}%`;

    if (nextSeg) {
      const timeRemaining = Math.max(0, nextSeg.start - curTime);
      nextChordEl.textContent = nextSeg.chord;
      nextChordTimerEl.textContent = `через ${timeRemaining.toFixed(1)} сек`;
    } else {
      nextChordEl.textContent = "—";
      nextChordTimerEl.textContent = "конец композиции";
    }

    const chips = progressionStrip.querySelectorAll(".chord-chip");
    chips.forEach((chip) => {
      const cStart = parseFloat(chip.dataset.start);
      const cEnd = parseFloat(chip.dataset.end);
      if (cStart <= curTime && curTime < cEnd) {
        if (!chip.classList.contains("current-chip")) {
          chip.classList.add("current-chip");
          chip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      } else {
        chip.classList.remove("current-chip");
      }
    });
  }
}

// --- Tab Transcription Request with Guitar Restriction ---
async function requestTabExtraction() {
  // Restriction check
  if (isStemMode && (guitarMuted || guitarVolume <= 0.01)) {
    alert("⚠️ Гитара выключена или её громкость на нуле!\nВключите дорожку гитары в микшере, чтобы снять табулатуру.");
    return;
  }

  if (regionEnd <= regionStart) {
    alert("Выберите корректный отрезок времени на аудиоволне!");
    return;
  }

  const useDemucs = isStemMode || (chkDemucsTabs && chkDemucsTabs.checked);

  btnExtractTabs.disabled = true;
  tabBtnIcon.textContent = "⏳";
  tabBtnText.textContent = useDemucs && !isStemMode ? "Demucs AI + Ноты..." : "Анализ нот...";
  tabStatus.innerHTML = useDemucs && !isStemMode
    ? `<span class="tab-status-pill loading"><span class="status-dot"></span> Demucs AI + Basic Pitch [${regionStart.toFixed(2)}s – ${regionEnd.toFixed(2)}s]...</span>`
    : `<span class="tab-status-pill loading"><span class="status-dot"></span> Снятие табулатуры [${regionStart.toFixed(2)}s – ${regionEnd.toFixed(2)}s]...</span>`;

  const payload = {
    file: currentTrack,
    start: regionStart,
    end: regionEnd,
    use_demucs: useDemucs,
    guitar_volume: isStemMode ? (guitarMuted ? 0 : guitarVolume) : 1.0,
  };

  try {
    const res = await fetch("/api/tabs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (data.error) {
      throw new Error(data.error);
    }

    asciiTabContent.textContent = data.tab;
    tabStatus.innerHTML = `<span class="tab-status-pill success"><span class="status-dot"></span> Готово за ${data.elapsed_time}s • Ноты: ${data.num_notes}</span>`;
    tabActions.style.display = "flex";
    if (tabViewSwitcher) tabViewSwitcher.style.display = "inline-flex";
    renderNotePills(data.notes || []);

    currentTabSlices = data.structured_tab || [];
    currentTabSnippetStart = typeof data.snippet_start === "number" ? data.snippet_start : regionStart;
    currentTabSnippetEnd = typeof data.snippet_end === "number" ? data.snippet_end : regionEnd;

    renderVisualTab(currentTabSlices, currentTabSnippetStart, currentTabSnippetEnd);
    switchTabView(activeTabView);

  } catch (err) {
    tabStatus.innerHTML = `<span class="tab-status-pill" style="border-color:#ef4444; color:#fca5a5;"><span class="status-dot" style="background:#ef4444;"></span> Ошибка генерации: ${err.message}</span>`;
    asciiTabContent.textContent = `Ошибка: ${err.message}`;
  } finally {
    updateGuitarRestrictionUI();
    tabBtnIcon.textContent = "⚡";
    tabBtnText.textContent = "Снять табы кусочка";
  }
}

// --- Visual Tab Stave & Interactive Fretboard Implementation ---

function switchTabView(viewName) {
  activeTabView = viewName;

  if (btnViewVisual) btnViewVisual.classList.toggle("active", viewName === "visual");
  if (btnViewFretboard) btnViewFretboard.classList.toggle("active", viewName === "fretboard");
  if (btnViewAscii) btnViewAscii.classList.toggle("active", viewName === "ascii");

  if (viewName === "visual") {
    if (visualTabViewer) visualTabViewer.style.display = "block";
    if (fretboardViewer) fretboardViewer.style.display = "block"; // Show both tab stave & neck for maximum visibility
    if (tabViewer) tabViewer.style.display = "none";
  } else if (viewName === "fretboard") {
    if (visualTabViewer) visualTabViewer.style.display = "none";
    if (fretboardViewer) fretboardViewer.style.display = "block";
    if (tabViewer) tabViewer.style.display = "none";
  } else if (viewName === "ascii") {
    if (visualTabViewer) visualTabViewer.style.display = "none";
    if (fretboardViewer) fretboardViewer.style.display = "none";
    if (tabViewer) tabViewer.style.display = "block";
  }
}

function getFretCenterX(fret) {
  const scaleLength = 1300;
  if (fret === 0) return -12;
  const wirePrev = fret === 1 ? 0 : Math.round(scaleLength * (1 - Math.pow(2, -(fret - 1) / 12)));
  const wireCurr = Math.round(scaleLength * (1 - Math.pow(2, -fret / 12)));
  return Math.round((wirePrev + wireCurr) / 2);
}

function buildFretboardGrid() {
  if (!guitarFretboard) return;
  guitarFretboard.innerHTML = "";

  const scaleLength = 1300;
  const totalFrets = 15;

  // Nut (0th fret)
  const nut = document.createElement("div");
  nut.className = "fb-nut";
  guitarFretboard.appendChild(nut);

  // Fret wires & numbers
  for (let f = 1; f <= totalFrets; f++) {
    const wireX = Math.round(scaleLength * (1 - Math.pow(2, -f / 12)));
    const wire = document.createElement("div");
    wire.className = "fb-fret-wire";
    wire.style.left = `${wireX}px`;
    guitarFretboard.appendChild(wire);

    const centerX = getFretCenterX(f);
    const numLabel = document.createElement("div");
    numLabel.className = "fb-fret-number";
    numLabel.style.left = `${centerX}px`;
    numLabel.textContent = f;
    guitarFretboard.appendChild(numLabel);

    if ([3, 5, 7, 9, 15].includes(f)) {
      const dot = document.createElement("div");
      dot.className = "fb-inlay-dot";
      dot.style.left = `${centerX}px`;
      guitarFretboard.appendChild(dot);
    } else if (f === 12) {
      const dotTop = document.createElement("div");
      dotTop.className = "fb-inlay-double-top";
      dotTop.style.left = `${centerX}px`;
      guitarFretboard.appendChild(dotTop);

      const dotBot = document.createElement("div");
      dotBot.className = "fb-inlay-double-bot";
      dotBot.style.left = `${centerX}px`;
      guitarFretboard.appendChild(dotBot);
    }
  }

  // 6 String lines
  for (let s = 1; s <= 6; s++) {
    const strLine = document.createElement("div");
    strLine.className = `fb-string-line fb-str-${s}`;
    guitarFretboard.appendChild(strLine);
  }
}

function renderVisualTab(structuredSlices, snippetStart, snippetEnd) {
  if (!tabNotesContainer) return;
  tabNotesContainer.innerHTML = "";

  if (!structuredSlices || !structuredSlices.length) {
    if (tabEmptyOverlay) tabEmptyOverlay.style.display = "flex";
    if (tabTracksArea) tabTracksArea.style.width = "100%";
    return;
  }

  if (tabEmptyOverlay) tabEmptyOverlay.style.display = "none";

  const duration = Math.max(snippetEnd - snippetStart, 0.5);
  const pxPerSec = Math.max(160, 800 / duration);
  const totalWidth = Math.max(860, duration * pxPerSec + 120);

  if (tabTracksArea) tabTracksArea.style.width = `${totalWidth}px`;

  // Draw time grid markers
  const step = duration > 10 ? 1.0 : 0.5;
  for (let t = 0; t <= duration; t += step) {
    const x = t * pxPerSec + 40;
    const timeLine = document.createElement("div");
    timeLine.style.cssText = `position:absolute; left:${x}px; top:0; bottom:0; width:1px; background:rgba(255,255,255,0.06); pointer-events:none;`;
    tabNotesContainer.appendChild(timeLine);
  }

  const stringYMap = { 1: 16, 2: 48, 3: 80, 4: 112, 5: 144, 6: 176 };

  structuredSlices.forEach((slice) => {
    (slice.notes || []).forEach((note) => {
      const x = (note.start - snippetStart) * pxPerSec + 40;
      const y = stringYMap[note.string] || 16;

      const noteEl = document.createElement("div");
      noteEl.className = "tab-note-node";
      noteEl.style.left = `${x}px`;
      noteEl.style.top = `${y}px`;
      noteEl.dataset.noteStart = note.start;
      noteEl.dataset.noteEnd = note.end;
      noteEl.dataset.string = note.string;
      noteEl.dataset.stringName = note.string_name;
      noteEl.dataset.fret = note.fret;
      noteEl.dataset.pitch = note.pitch;
      noteEl.dataset.noteName = note.note_name;
      noteEl.dataset.noteSimple = note.note_simple;

      noteEl.innerHTML = `
        <span class="tab-note-tag">${note.note_simple}</span>
        <div class="tab-fret-pill">${note.fret}</div>
        <span class="tab-time-tag">${(note.start - snippetStart).toFixed(1)}s</span>
      `;

      noteEl.title = `${note.note_name} (${note.note_simple}) • Струна ${note.string_name} (${note.string}), лад ${note.fret}\nВремя: ${note.start.toFixed(2)}с\nКликните, чтобы перейти и прослушать`;

      noteEl.addEventListener("click", () => {
        seekAudio(note.start);
        playAudio();
      });

      tabNotesContainer.appendChild(noteEl);
    });
  });
}

function updateTabPlaybackSync() {
  if (!currentTabSlices || !currentTabSlices.length || isNaN(currentTabSnippetStart)) return;

  const curTime = getCurrentAudioTime();
  const duration = Math.max(currentTabSnippetEnd - currentTabSnippetStart, 0.5);
  const pxPerSec = Math.max(160, 800 / duration);

  if (curTime >= currentTabSnippetStart && curTime <= currentTabSnippetEnd + 0.15) {
    // Show & position playhead
    if (tabPlayhead) {
      tabPlayhead.style.display = "block";
      const x = (curTime - currentTabSnippetStart) * pxPerSec + 40;
      tabPlayhead.style.left = `${x}px`;

      // Smooth auto-scroll
      if (visualTabScroll) {
        const sLeft = visualTabScroll.scrollLeft;
        const sWidth = visualTabScroll.clientWidth;
        if (x > sLeft + sWidth - 120) {
          visualTabScroll.scrollLeft = x - 120;
        } else if (x < sLeft + 60) {
          visualTabScroll.scrollLeft = Math.max(0, x - 60);
        }
      }
    }

    // Highlight active notes
    const activeNotes = [];
    if (tabNotesContainer) {
      const noteNodes = tabNotesContainer.querySelectorAll(".tab-note-node");
      noteNodes.forEach((node) => {
        const start = parseFloat(node.dataset.noteStart);
        const end = parseFloat(node.dataset.noteEnd);
        if (curTime >= start - 0.05 && curTime <= end + 0.05) {
          node.classList.add("is-active");
          activeNotes.push({
            string: parseInt(node.dataset.string),
            stringName: node.dataset.stringName,
            fret: parseInt(node.dataset.fret),
            name: node.dataset.noteName,
            simple: node.dataset.noteSimple,
          });
        } else {
          node.classList.remove("is-active");
        }
      });
    }

    updateActiveFretboardNotes(activeNotes);

  } else {
    if (tabPlayhead) tabPlayhead.style.display = "none";
    if (tabNotesContainer) {
      const noteNodes = tabNotesContainer.querySelectorAll(".tab-note-node");
      noteNodes.forEach((node) => node.classList.remove("is-active"));
    }
    updateActiveFretboardNotes([]);
  }
}

function updateActiveFretboardNotes(activeNotes) {
  if (!guitarFretboard) return;

  const oldDots = guitarFretboard.querySelectorAll(".fb-active-dot");
  oldDots.forEach((d) => d.remove());

  if (!activeNotes.length) {
    if (fretboardActiveNoteName) fretboardActiveNoteName.textContent = "—";
    if (fretboardActivePos) fretboardActivePos.textContent = "—";
    return;
  }

  const stringYMap = { 1: 14, 2: 41, 3: 68, 4: 95, 5: 122, 6: 149 };
  const names = [];
  const positions = [];

  activeNotes.forEach((n) => {
    const stringY = stringYMap[n.string] || 14;
    const fretX = getFretCenterX(n.fret);

    const dot = document.createElement("div");
    dot.className = "fb-active-dot";
    dot.style.left = `${fretX}px`;
    dot.style.top = `${stringY}px`;
    dot.textContent = n.fret;
    dot.title = `${n.name} (струна ${n.stringName}, лад ${n.fret})`;
    guitarFretboard.appendChild(dot);

    names.push(`${n.simple} (${n.name})`);
    positions.push(`Струна ${n.stringName} (${n.string}), лад ${n.fret}`);
  });

  if (fretboardActiveNoteName) fretboardActiveNoteName.textContent = names.join(", ");
  if (fretboardActivePos) fretboardActivePos.textContent = positions.join(" | ");
}

function playTabSnippet() {
  const start = isNaN(currentTabSnippetStart) ? regionStart : currentTabSnippetStart;
  seekAudio(start);
  playAudio();
}

function renderNotePills(notes) {
  notesChips.innerHTML = "";
  if (!notes.length) {
    notesSummary.style.display = "none";
    return;
  }

  notesSummary.style.display = "block";
  const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

  notes.forEach((n) => {
    const chip = document.createElement("span");
    chip.className = "note-chip";
    const noteName = noteNames[n.pitch % 12];
    const octave = Math.floor(n.pitch / 12) - 1;
    chip.innerHTML = `<strong>${noteName}${octave}</strong> (${n.start}s – ${n.end}s)`;
    notesChips.appendChild(chip);
  });
}

function copyTabToClipboard() {
  const text = asciiTabContent.textContent;
  navigator.clipboard.writeText(text).then(() => {
    btnCopyTab.textContent = "✓ Скопировано!";
    setTimeout(() => (btnCopyTab.textContent = "📋 Скопировать"), 2000);
  });
}

function downloadTabFile() {
  const text = asciiTabContent.textContent;
  const blob = new Blob([text], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `guitar_tab_${regionStart.toFixed(1)}_${regionEnd.toFixed(1)}.txt`;
  a.click();
}

// --- Notification Toast ---
function showToast(message, icon = "✨") {
  let toast = document.getElementById("studioToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "studioToast";
    toast.className = "studio-toast";
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="font-size:1.25rem; line-height:1;">${icon}</span> <span>${message}</span>`;
  toast.classList.add("is-visible");
  setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

// --- User Profile & Authentication Logic ---
async function checkAuthStatus() {
  try {
    const headers = {};
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }
    const res = await fetch("/api/auth/me", { headers });
    const data = await res.json();
    if (data.authenticated && data.user) {
      currentUser = data.user;
    } else {
      currentUser = null;
    }
  } catch (err) {
    console.warn("Auth check error:", err);
    currentUser = null;
  }
  renderAuthUI();
  if (currentUser) {
    loadSavedSongs();
  }
}

function renderAuthUI() {
  if (currentUser) {
    if (headerAvatar) headerAvatar.textContent = currentUser.avatar_url || "🎸";
    if (headerUsername) headerUsername.textContent = currentUser.username;
    if (profileAvatarDisplay) profileAvatarDisplay.textContent = currentUser.avatar_url || "🎸";
    if (profileNickname) profileNickname.textContent = currentUser.username;

    if (drawerAuthSection) drawerAuthSection.style.display = "none";
    if (drawerProfileSection) {
      drawerProfileSection.style.display = "flex";
      drawerProfileSection.style.flexDirection = "column";
      drawerProfileSection.style.width = "100%";
    }
  } else {
    if (headerAvatar) headerAvatar.textContent = "🎸";
    if (headerUsername) headerUsername.textContent = "Вход / Профиль";

    if (drawerAuthSection) drawerAuthSection.style.display = "block";
    if (drawerProfileSection) drawerProfileSection.style.display = "none";
  }
}

function openProfileDrawer() {
  if (!profileDrawer) return;
  profileDrawer.classList.add("is-open");
  if (profileBackdrop) profileBackdrop.classList.add("is-open");
  profileDrawer.setAttribute("aria-hidden", "false");
  if (currentUser) {
    loadSavedSongs();
  }
}

function closeProfileDrawer() {
  if (!profileDrawer) return;
  profileDrawer.classList.remove("is-open");
  if (profileBackdrop) profileBackdrop.classList.remove("is-open");
  profileDrawer.setAttribute("aria-hidden", "true");
  if (quickAvatarPanel) quickAvatarPanel.style.display = "none";
}

function switchAuthTab(tab) {
  if (tab === "login") {
    if (btnTabLogin) btnTabLogin.classList.add("active");
    if (btnTabRegister) btnTabRegister.classList.remove("active");
    if (formLogin) formLogin.style.display = "flex";
    if (formRegister) formRegister.style.display = "none";
  } else {
    if (btnTabRegister) btnTabRegister.classList.add("active");
    if (btnTabLogin) btnTabLogin.classList.remove("active");
    if (formRegister) formRegister.style.display = "flex";
    if (formLogin) formLogin.style.display = "none";
  }
  if (loginErrorMsg) loginErrorMsg.style.display = "none";
  if (regErrorMsg) regErrorMsg.style.display = "none";
}

async function handleLogin(e) {
  e.preventDefault();
  const username = loginUsername.value.trim();
  const password = loginPassword.value;
  if (!username || !password) return;

  if (loginErrorMsg) loginErrorMsg.style.display = "none";
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "Неверный логин или пароль");
    }

    authToken = data.token;
    localStorage.setItem("studio_auth_token", authToken);
    currentUser = data.user;
    renderAuthUI();
    loadSavedSongs();
    showToast(data.message || `С возвращением, ${currentUser.username}!`, currentUser.avatar_url || "🎸");
    formLogin.reset();
  } catch (err) {
    if (loginErrorMsg) {
      loginErrorMsg.textContent = err.message;
      loginErrorMsg.style.display = "block";
    }
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = regUsername.value.trim();
  const password = regPassword.value;
  const avatar_url = regAvatarVal.value || "🎸";
  if (!username || !password) return;

  if (regErrorMsg) regErrorMsg.style.display = "none";
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, avatar_url }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "Ошибка регистрации");
    }

    authToken = data.token;
    localStorage.setItem("studio_auth_token", authToken);
    currentUser = data.user;
    renderAuthUI();
    loadSavedSongs();
    showToast(data.message || `Аккаунт создан! Привет, ${currentUser.username}!`, currentUser.avatar_url || "🎸");
    formRegister.reset();
  } catch (err) {
    if (regErrorMsg) {
      regErrorMsg.textContent = err.message;
      regErrorMsg.style.display = "block";
    }
  }
}

async function handleLogout() {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        "Authorization": authToken ? `Bearer ${authToken}` : "",
      },
    });
  } catch (err) {
    console.warn("Logout error:", err);
  }
  authToken = null;
  currentUser = null;
  localStorage.removeItem("studio_auth_token");
  renderAuthUI();
  showToast("Вы вышли из профиля", "👋");
}

async function handleUpdateAvatar(avatarEmoji) {
  if (!currentUser) return;
  try {
    const res = await fetch("/api/auth/update-avatar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authToken ? `Bearer ${authToken}` : "",
      },
      body: JSON.stringify({ avatar_url: avatarEmoji }),
    });
    const data = await res.json();
    if (data.success && data.user) {
      currentUser = data.user;
      renderAuthUI();
      if (quickAvatarPanel) quickAvatarPanel.style.display = "none";
      showToast("Аватарка обновлена!", avatarEmoji);
    }
  } catch (err) {
    console.error("Failed to update avatar:", err);
  }
}

// --- Saved Songs Management ---
async function saveCurrentSongToProfile() {
  if (!currentUser) {
    openProfileDrawer();
    switchAuthTab("login");
    showToast("Войдите в профиль, чтобы сохранять песни!", "🔒");
    return;
  }

  if (!currentTrack) {
    alert("Сначала выберите или загрузите аудиофайл!");
    return;
  }

  const defaultTitle = `${currentTrack} [${regionStart.toFixed(1)}s – ${regionEnd.toFixed(1)}s]`;
  const userTitle = prompt("Название фрагмента для вашего профиля:", defaultTitle);
  if (userTitle === null) return; // user cancelled
  const title = userTitle.trim() || defaultTitle;

  const payload = {
    title: title,
    filename: currentTrack,
    snippet_start: regionStart,
    snippet_end: regionEnd,
    tab_text: asciiTabContent ? asciiTabContent.textContent : "",
    structured_tab: currentTabSlices || [],
    notes: [],
    chords: chordTimeline.filter((c) => c.start >= regionStart - 0.5 && c.end <= regionEnd + 0.5),
  };

  try {
    const res = await fetch("/api/user/saved-songs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authToken ? `Bearer ${authToken}` : "",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "Ошибка сохранения");
    }

    showToast("Песня сохранена в ваш профиль!", "⭐");
    loadSavedSongs();
  } catch (err) {
    alert("Ошибка сохранения: " + err.message);
  }
}

async function loadSavedSongs() {
  if (!currentUser || !savedSongsList) return;
  try {
    const res = await fetch("/api/user/saved-songs", {
      headers: {
        "Authorization": authToken ? `Bearer ${authToken}` : "",
      },
    });
    const data = await res.json();
    if (data.songs) {
      renderSavedSongsList(data.songs);
    }
  } catch (err) {
    console.warn("Failed to load saved songs:", err);
  }
}

function renderSavedSongsList(songs) {
  if (!savedSongsList) return;
  if (savedCountBadge) savedCountBadge.textContent = songs.length;

  if (!songs || songs.length === 0) {
    savedSongsList.innerHTML = `
      <div class="saved-empty-state">
        <div class="empty-icon">📂</div>
        <h4>Нет сохранённых песен</h4>
        <p>Выделите фрагмент любой песни, снимите табы и нажмите кнопку «⭐ Сохранить в профиль»!</p>
      </div>
    `;
    return;
  }

  savedSongsList.innerHTML = "";
  songs.forEach((s) => {
    const card = document.createElement("div");
    card.className = "saved-song-card";
    card.title = `Кликните, чтобы открыть в плеере: ${s.title}`;

    const dateStr = s.created_at ? s.created_at.split(" ")[0] : "";

    card.innerHTML = `
      <div class="saved-song-play-icon" title="Загрузить и играть">▶</div>
      <div class="saved-song-info">
        <div class="saved-song-title">${escapeHtml(s.title)}</div>
        <div class="saved-song-meta">
          <span class="saved-time-pill">⏱ ${s.snippet_start.toFixed(1)}s – ${s.snippet_end.toFixed(1)}s</span>
          ${s.structured_tab && s.structured_tab.length ? '<span class="saved-tab-indicator">🎸 Табы</span>' : ''}
          <span style="opacity:0.6;">${dateStr}</span>
        </div>
      </div>
      <button type="button" class="btn-delete-saved" title="Удалить из профиля" data-id="${s.id}">🗑️</button>
    `;

    // Click to open song in player and close drawer
    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-delete-saved")) return;
      openSavedSong(s);
    });

    const btnDelete = card.querySelector(".btn-delete-saved");
    btnDelete.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteSavedSong(s.id, s.title);
    });

    savedSongsList.appendChild(card);
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function openSavedSong(song) {
  // 1. Close the drawer
  closeProfileDrawer();

  // 2. Set the track in dropdown and load it
  if (trackSelect.value !== song.filename) {
    trackSelect.value = song.filename;
    await loadTrack(song.filename);
  }

  // 3. Set snippet bounds
  regionStart = song.snippet_start;
  regionEnd = song.snippet_end;

  if (loopStartInput) loopStartInput.value = formatSecondsToTimecode(regionStart);
  if (loopEndInput) loopEndInput.value = formatSecondsToTimecode(regionEnd);
  updateSelectionOverlayPosition();

  // 4. Seek playhead to snippet start
  seekAudio(regionStart);
  updatePlayheadPosition();

  // 5. Restore tabs if present
  if (song.structured_tab && song.structured_tab.length > 0) {
    currentTabSlices = song.structured_tab;
    currentTabSnippetStart = song.snippet_start;
    currentTabSnippetEnd = song.snippet_end;

    renderVisualTab(currentTabSlices, currentTabSnippetStart, currentTabSnippetEnd);
    if (tabViewSwitcher) tabViewSwitcher.style.display = "inline-flex";
    if (tabActions) tabActions.style.display = "flex";
    switchTabView("visual");
  }

  if (song.tab_text && asciiTabContent) {
    asciiTabContent.textContent = song.tab_text;
    tabStatus.innerHTML = `<span class="tab-status-pill success"><span class="status-dot"></span> Сохранённые табы [${song.snippet_start.toFixed(1)}s – ${song.snippet_end.toFixed(1)}s]</span>`;
  }

  if (song.notes && song.notes.length > 0) {
    renderNotePills(song.notes);
  }

  // Scroll to waveform / player area
  const waveformSection = document.getElementById("waveformWrapper");
  if (waveformSection) {
    waveformSection.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  showToast(`Загружен фрагмент: ${song.title}`, "🎸");
}

async function deleteSavedSong(songId, songTitle) {
  if (!confirm(`Удалить «${songTitle}» из сохранённых?`)) return;
  try {
    const res = await fetch("/api/user/saved-songs/delete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authToken ? `Bearer ${authToken}` : "",
      },
      body: JSON.stringify({ id: songId }),
    });
    const data = await res.json();
    if (data.success) {
      showToast("Удалено из профиля", "🗑️");
      loadSavedSongs();
    } else {
      alert("Ошибка удаления: " + (data.error || "Неизвестная ошибка"));
    }
  } catch (err) {
    alert("Ошибка: " + err.message);
  }
}

// Start
document.addEventListener("DOMContentLoaded", init);
