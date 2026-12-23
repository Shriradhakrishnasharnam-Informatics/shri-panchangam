/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — "Shri Sadhana" (श्री साधना) Full Workspace UI
 * Implements all 6 modules:
 *   1. Custom Ishta Devata & Multi-Mantra Profile Manager
 *   2. Tactile Digital 108-Bead Mala Ring & Likhit Naam Jaap Counter
 *   3. Sankalpa Tracker, Live Panchang Synergy & 90-Day Streak Heatmap
 *   4. Stotra, Path & Mantra Sangrah (Auto-Scroll + Deduplicating JSON Import)
 *   5. Dhyana & Guided Pranayama Timer (Web Audio API Singing Bowl / Gong)
 *   6. Unified Full Panchang & Sadhana Backup (.json) + Shri Sarvam Sync
 */
(function (global) {
  'use strict';

  const LS_ACTIVE_PROF = 'srk_sadhana_active_profile';
  const LS_MALA_PREFS = 'srk_sadhana_mala_prefs';

  const sadhana = {
    initialized: false,
    subTab: 'mala', // 'mala' | 'sankalpa' | 'stotra' | 'dhyana' | 'data'
    mode: 'tap',    // 'tap' | 'likhit'
    profiles: [],
    logs: [],
    sankalpas: [],
    stotras: [],
    activeProfileId: localStorage.getItem(LS_ACTIVE_PROF) || 'preset_srk',
    likhitItems: [],
    malaPrefs: loadMalaPrefs(),
    wakeLock: null,
    audioCtx: null,
    // Stotra state
    stotraQuery: '',
    selectedStotraId: '',
    stotraFontSize: 20,
    stotraLineHeight: 1.9,
    scrollTimer: null,
    scrollSpeed: 1,
    // Dhyana & Pranayama state
    dhyanaRemainingSec: 600,
    dhyanaDurationMin: 10,
    dhyanaIntervalMin: 5,
    dhyanaRunning: false,
    dhyanaTimerId: null,
    pranaPresetId: 'anulom',
    pranaRunning: false,
    pranaTimerId: null,
    pranaCustom: { inhale: 5, holdIn: 2, exhale: 5, holdOut: 2 },
    pranaPhase: 'ready',
    pranaPhaseSecLeft: 0
  };

  function loadMalaPrefs() {
    const def = { theme: 'tulsi', sound: true, haptics: true, wakeLock: false, resetLocked: true };
    try {
      const r = localStorage.getItem(LS_MALA_PREFS);
      return r ? { ...def, ...JSON.parse(r) } : def;
    } catch (_) {
      return def;
    }
  }

  function saveMalaPrefs() {
    try { localStorage.setItem(LS_MALA_PREFS, JSON.stringify(sadhana.malaPrefs)); } catch (_) {}
  }

  function ctx() { return global.SP.AppContext; }
  function DB() { return global.SP.SadhanaDB; }

  function UT(key) {
    const lang = ctx().getState().lang;
    const p = global.SP.SadhanaData.UPGRADES_I18N[lang] || global.SP.SadhanaData.UPGRADES_I18N.hi;
    return p[key] !== undefined ? p[key] : (global.SP.SadhanaData.UPGRADES_I18N.en[key] || key);
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function locNum(v) {
    return ctx().getState().lang === 'en' ? String(v) : global.SP.Data.toDevaNum(v);
  }

  function todayIso() {
    const d = ctx().getTodayLocal();
    return `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
  }

  function getActiveProfile() {
    return sadhana.profiles.find((p) => p.id === sadhana.activeProfileId) || sadhana.profiles[0] || global.SP.SadhanaData.ISHTA_PRESETS[0];
  }

  function getTodayCount(profileId) {
    const key = `${todayIso()}|${profileId}`;
    const row = sadhana.logs.find((l) => l.key === key);
    return row ? row.count : 0;
  }

  // ============ WEB AUDIO API (100% OFFLINE SOUND) ============
  function ensureAudio() {
    if (!sadhana.audioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC) sadhana.audioCtx = new AC();
    }
    if (sadhana.audioCtx && sadhana.audioCtx.state === 'suspended') {
      sadhana.audioCtx.resume().catch(() => {});
    }
    return sadhana.audioCtx;
  }

  function playBeadClick() {
    if (!sadhana.malaPrefs.sound) return;
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, ac.currentTime + 0.045);
    gain.gain.setValueAtTime(0.09, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.06);
  }

  function playBellGong(freq, dur) {
    if (!sadhana.malaPrefs.sound && freq !== 'force') return;
    const actualFreq = typeof freq === 'number' ? freq : 396;
    const actualDur = dur || 2.4;
    const ac = ensureAudio();
    if (!ac) return;
    [1, 2.02, 3.01].forEach((mult, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(actualFreq * mult, ac.currentTime);
      const amp = idx === 0 ? 0.14 : (idx === 1 ? 0.05 : 0.025);
      gain.gain.setValueAtTime(amp, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + actualDur / (idx + 1));
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + actualDur);
    });
  }

  function vibrate(pattern) {
    if (!sadhana.malaPrefs.haptics || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (_) {}
  }

  async function syncWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      if (sadhana.malaPrefs.wakeLock && !sadhana.wakeLock && ctx().getState().tab === 'sadhana') {
        sadhana.wakeLock = await navigator.wakeLock.request('screen');
        sadhana.wakeLock.addEventListener('release', () => { sadhana.wakeLock = null; });
      } else if ((!sadhana.malaPrefs.wakeLock || ctx().getState().tab !== 'sadhana') && sadhana.wakeLock) {
        await sadhana.wakeLock.release();
        sadhana.wakeLock = null;
      }
    } catch (_) {}
  }

  // ============ DATA LOAD ============
  async function loadAllData() {
    await DB().seedIfNeeded();
    const [profiles, logs, sankalpas, stotras] = await Promise.all([
      DB().getAll(DB().STORES.profiles),
      DB().getAll(DB().STORES.logs),
      DB().getAll(DB().STORES.sankalpas),
      DB().getAll(DB().STORES.stotras)
    ]);
    sadhana.profiles = profiles;
    sadhana.logs = logs;
    sadhana.sankalpas = sankalpas;
    sadhana.stotras = stotras;
    if (!sadhana.profiles.some((p) => p.id === sadhana.activeProfileId) && sadhana.profiles[0]) {
      sadhana.activeProfileId = sadhana.profiles[0].id;
    }
    if (!sadhana.selectedStotraId && sadhana.stotras[0]) {
      sadhana.selectedStotraId = sadhana.stotras[0].id;
    }
    sadhana.initialized = true;
  }

  // ============ COUNTING LOGIC ============
  async function incrementCount(delta, likhitLabel) {
    const prof = getActiveProfile();
    if (!prof) return;
    const beads = Math.max(1, Number(prof.beads) || 108);
    const before = getTodayCount(prof.id);
    const res = await DB().adjustJaapLog(todayIso(), prof.id, delta);

    // Refresh local caches cleanly
    const key = `${todayIso()}|${prof.id}`;
    const existing = sadhana.logs.find((l) => l.key === key);
    if (existing) existing.count = res.count;
    else sadhana.logs.push({ key, date: todayIso(), profileId: prof.id, count: res.count });
    const pObj = sadhana.profiles.find((p) => p.id === prof.id);
    if (pObj) pObj.lifetimeCount = res.lifetime;

    if (delta > 0) {
      if (sadhana.mode === 'likhit') {
        sadhana.likhitItems.push(likhitLabel || prof.mantra);
        if (sadhana.likhitItems.length > 216) sadhana.likhitItems.shift();
      }
      const completedMala = Math.floor(res.count / beads) > Math.floor(before / beads);
      if (completedMala) {
        playBellGong(432, 2.2);
        vibrate([60, 40, 120]);
        ctx().showToast(UT('sSumeruToast'));
      } else {
        playBeadClick();
        vibrate(14);
      }
    } else if (delta < 0 && sadhana.likhitItems.length > 0) {
      sadhana.likhitItems.pop();
    }

    if (sadhana.subTab === 'mala') renderMalaPane();
    else if (sadhana.subTab === 'sankalpa') renderSankalpaPane();
  }

  // ============ SVG 108-BEAD (OR CUSTOM) MALA RING ============
  function buildMalaSVG(beadsCount, activeBead, theme) {
    const n = Math.min(108, Math.max(9, beadsCount));
    const size = 280;
    const cx = 140;
    const cy = 140;
    const r = 112;
    const palette = {
      tulsi:     { done: '#6B4226', cur: '#D84315', rest: '#D7C3A5', sumeru: '#B45309' },
      rudraksha: { done: '#5D2906', cur: '#C2410C', rest: '#B89B87', sumeru: '#7F1D1D' },
      sandal:    { done: '#B47B38', cur: '#A62B0C', rest: '#EADBC5', sumeru: '#92400E' },
      gray:      { done: '#111111', cur: '#000000', rest: '#D4D4D4', sumeru: '#000000' }
    }[theme] || { done: '#6B4226', cur: '#D84315', rest: '#D7C3A5', sumeru: '#B45309' };

    const beadR = n > 60 ? 3.2 : (n > 30 ? 4.8 : 6.4);
    let circles = '';
    for (let i = 0; i < n; i++) {
      const angle = ((i / n) * 2 * Math.PI) - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      const isCur = (i === activeBead - 1);
      const isDone = i < activeBead;
      const fill = isCur ? palette.cur : (isDone ? palette.done : palette.rest);
      const rad = isCur ? beadR * 1.9 : beadR;
      circles += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${fill}" ${isCur ? 'stroke="#FFD54F" stroke-width="2"' : ''}/>`;
    }
    // Sumeru bead at top (12 o'clock)
    circles += `<circle cx="${cx}" cy="${cy - r - 13}" r="7" fill="${palette.sumeru}" stroke="#FFD54F" stroke-width="2"/>`;
    return `<svg viewBox="0 0 ${size} ${size}" class="mala-svg" aria-hidden="true">${circles}</svg>`;
  }

  // ============ SYNERGY HEADER (LIVE PANCHANG INSIDE SADHANA) ============
  function buildPanchangSynergyHTML() {
    const st = ctx().getState();
    const p = st.cachedPanchang;
    if (!p) return '';
    const N = global.SP.Data.NAMES;
    const tName = p.tithi.idx === 29 ? N.amavasya[st.lang] : N.tithi15[st.lang][p.tithi.idx % 15];
    const pk = N.paksha[st.lang][p.tithi.paksha];
    const endTxt = global.SP.Astronomy.formatEndTimeWithDay(p.tithi.endMs, p.date, st.city.tz, global.SP.Data.I18N[st.lang].nextDayShort, st.use24h);
    return `
      <div class="sadhana-synergy-bar">
        <div>
          <strong>${esc(UT('sAnkSynergyTitle'))}:</strong>
          <span>${esc(pk)} ${esc(tName)} (${esc(UT('endsLabel'))}: ${esc(endTxt)}) • ${esc(N.nakshatra[st.lang][p.nakshatra.idx])}</span>
        </div>
        <button type="button" class="btn btn-sm" id="sadhanaJumpSankBtn">ॐ ${esc(UT('sLinkPanchangBtn'))}</button>
      </div>
    `;
  }

  // ============ MASTER RENDER ============
  async function render() {
    const root = document.getElementById('panel-sadhana');
    if (!root) return;
    if (!sadhana.initialized) await loadAllData();

    root.innerHTML = `
      <div class="section-head" style="margin-top:0">
        <div>
          <h2>ॐ ${esc(UT('sadhanaTitle'))}</h2>
          <p class="section-sub">${esc(UT('sadhanaSubtitle'))}</p>
        </div>
      </div>

      ${buildPanchangSynergyHTML()}

      <div class="sadhana-subtabs" role="tablist" aria-label="Shri Sadhana sections">
        <button type="button" class="chip-btn" data-ssub="mala" aria-pressed="${sadhana.subTab === 'mala'}">📿 ${esc(UT('sSubMala'))}</button>
        <button type="button" class="chip-btn" data-ssub="sankalpa" aria-pressed="${sadhana.subTab === 'sankalpa'}">◎ ${esc(UT('sSubSankalpa'))}</button>
        <button type="button" class="chip-btn" data-ssub="stotra" aria-pressed="${sadhana.subTab === 'stotra'}">📜 ${esc(UT('sSubStotra'))}</button>
        <button type="button" class="chip-btn" data-ssub="dhyana" aria-pressed="${sadhana.subTab === 'dhyana'}">◐ ${esc(UT('sSubDhyana'))}</button>
        <button type="button" class="chip-btn" data-ssub="data" aria-pressed="${sadhana.subTab === 'data'}">⬇ ${esc(UT('sSubData'))}</button>
      </div>

      <div id="sadhanaPaneHost"></div>
    `;

    const jumpBtn = document.getElementById('sadhanaJumpSankBtn');
    if (jumpBtn) jumpBtn.onclick = () => ctx().switchTab('sankalpa');

    root.querySelectorAll('[data-ssub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sadhana.subTab = btn.dataset.ssub;
        render();
      });
    });

    if (sadhana.subTab === 'mala') renderMalaPane();
    else if (sadhana.subTab === 'sankalpa') renderSankalpaPane();
    else if (sadhana.subTab === 'stotra') renderStotraPane();
    else if (sadhana.subTab === 'dhyana') renderDhyanaPane();
    else if (sadhana.subTab === 'data') renderDataPane();

    syncWakeLock();
  }

  // ============ SUB-TAB 1: 108-BEAD MALA & LIKHIT NAAM JAAP ============
  function renderMalaPane() {
    const host = document.getElementById('sadhanaPaneHost');
    if (!host) return;
    const prof = getActiveProfile();
    const beads = Math.max(1, Number(prof.beads) || 108);
    const todayCount = getTodayCount(prof.id);
    const malasDone = Math.floor(todayCount / beads);
    const currentBead = todayCount % beads;
    const mp = sadhana.malaPrefs;

    host.innerHTML = `
      <div class="card-panel sadhana-prof-bar">
        <div class="field" style="flex:1;min-width:220px">
          <label for="sadhanaProfSelect">${esc(UT('sProfileLabel'))}</label>
          <select id="sadhanaProfSelect" class="select-input">
            ${sadhana.profiles.map((p) => `<option value="${esc(p.id)}" ${p.id === prof.id ? 'selected' : ''}>${esc(p.devata)} — ${esc(p.mantra)}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="addCustomIshtaBtn">${esc(UT('sAddCustomBtn'))}</button>
        ${!prof.builtIn ? `<button type="button" class="btn btn-danger btn-sm" id="delActiveProfBtn">${esc(UT('sDeleteProfileBtn'))}</button>` : ''}
      </div>

      <div class="sadhana-stats-row">
        <div class="samvat-item"><span class="label">${esc(UT('sTodayMalas'))}</span><span class="val">${locNum(malasDone)} / ${locNum(prof.dailyTargetMalas || 1)}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sTodayCount'))}</span><span class="val">${locNum(todayCount)}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sBeadOf'))}</span><span class="val">${locNum(currentBead)} / ${locNum(beads)}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sLifetimeCount'))}</span><span class="val">${locNum(prof.lifetimeCount || 0)}</span></div>
      </div>

      <div class="segmented" style="max-width:380px;margin:12px auto">
        <button type="button" class="seg-btn" id="modeTapBtn" aria-pressed="${sadhana.mode === 'tap'}">📿 ${esc(UT('sModeTap'))}</button>
        <button type="button" class="seg-btn" id="modeLikhitBtn" aria-pressed="${sadhana.mode === 'likhit'}">✍ ${esc(UT('sModeLikhit'))}</button>
      </div>

      ${sadhana.mode === 'tap' ? `
        <div class="mala-stage theme-${mp.theme}">
          <button type="button" class="mala-tap-pad" id="malaTapBtn" aria-label="${esc(prof.mantra)} +1">
            ${buildMalaSVG(beads, currentBead, mp.theme)}
            <div class="mala-center-readout">
              <div class="mala-count-big">${locNum(currentBead)}</div>
              <div class="mala-mantra-txt">${esc(prof.mantra)}</div>
              <div class="mala-hint">${esc(UT('sTapHint'))}</div>
            </div>
          </button>
        </div>
      ` : `
        <div class="card-panel likhit-wrap">
          <div class="likhit-controls">
            <input type="text" id="likhitInput" class="text-input" placeholder="${esc(UT('sLikhitPlaceholder'))}" aria-label="${esc(UT('sModeLikhit'))}">
            <button type="button" class="btn btn-primary" id="likhitTapAddBtn">${esc(UT('sLikhitTapBtn'))}</button>
            <button type="button" class="btn btn-sm" id="likhitClearBtn">${esc(UT('sLikhitClearGrid'))}</button>
          </div>
          <div class="likhit-grid" id="likhitGrid">
            ${sadhana.likhitItems.map((it, i) => `<span class="likhit-cell"><small>${locNum(i + 1)}</small> ${esc(it)}</span>`).join('') || `<span class="section-sub">${esc(UT('sLikhitPlaceholder'))}</span>`}
          </div>
        </div>
      `}

      <div class="sadhana-controls-bar">
        <label class="env-radius-lbl">
          <span>${esc(UT('sMalaThemeLabel'))}:</span>
          <select id="malaThemeSel" class="select-input" style="width:auto;min-height:36px;padding:4px 8px">
            <option value="tulsi" ${mp.theme === 'tulsi' ? 'selected' : ''}>${esc(UT('themeTulsi'))}</option>
            <option value="rudraksha" ${mp.theme === 'rudraksha' ? 'selected' : ''}>${esc(UT('themeRudraksha'))}</option>
            <option value="sandal" ${mp.theme === 'sandal' ? 'selected' : ''}>${esc(UT('themeSandal'))}</option>
            <option value="gray" ${mp.theme === 'gray' ? 'selected' : ''}>${esc(UT('themeGray'))}</option>
          </select>
        </label>
        <button type="button" class="btn btn-sm" id="toggleSoundBtn">${mp.sound ? '🔊' : '🔇'} ${esc(mp.sound ? UT('sSoundOn') : UT('sSoundOff'))}</button>
        <button type="button" class="btn btn-sm" id="toggleHapticBtn">${mp.haptics ? '📳' : '○'} ${esc(mp.haptics ? UT('sHapticOn') : UT('sHapticOff'))}</button>
        <button type="button" class="btn btn-sm" id="toggleWakeBtn">${mp.wakeLock ? '☀' : '☾'} ${esc(mp.wakeLock ? UT('sWakeOn') : UT('sWakeOff'))}</button>
        <button type="button" class="btn btn-sm" id="undoJaapBtn">↶ ${esc(UT('sUndoBtn'))}</button>
        <button type="button" class="btn btn-sm" id="toggleLockBtn">${mp.resetLocked ? '🔒' : '🔓'} ${esc(mp.resetLocked ? UT('sLockOn') : UT('sLockOff'))}</button>
        <button type="button" class="btn btn-danger btn-sm" id="resetTodayJaapBtn" ${mp.resetLocked ? 'disabled' : ''}>${esc(UT('sResetTodayBtn'))}</button>
      </div>
    `;

    document.getElementById('sadhanaProfSelect').onchange = (e) => {
      sadhana.activeProfileId = e.target.value;
      localStorage.setItem(LS_ACTIVE_PROF, sadhana.activeProfileId);
      renderMalaPane();
    };
    document.getElementById('addCustomIshtaBtn').onclick = openCustomProfileModal;
    const delBtn = document.getElementById('delActiveProfBtn');
    if (delBtn) {
      delBtn.onclick = async () => {
        if (sadhana.profiles.length <= 1) { ctx().showToast(UT('sCannotDeleteLast')); return; }
        await DB().deleteItem(DB().STORES.profiles, prof.id);
        sadhana.profiles = sadhana.profiles.filter((p) => p.id !== prof.id);
        sadhana.activeProfileId = sadhana.profiles[0].id;
        localStorage.setItem(LS_ACTIVE_PROF, sadhana.activeProfileId);
        renderMalaPane();
      };
    }

    document.getElementById('modeTapBtn').onclick = () => { sadhana.mode = 'tap'; renderMalaPane(); };
    document.getElementById('modeLikhitBtn').onclick = () => { sadhana.mode = 'likhit'; renderMalaPane(); };

    const tapBtn = document.getElementById('malaTapBtn');
    if (tapBtn) tapBtn.onclick = () => incrementCount(1);

    const likhitTap = document.getElementById('likhitTapAddBtn');
    if (likhitTap) {
      likhitTap.onclick = () => {
        const inp = document.getElementById('likhitInput');
        const txt = (inp && inp.value.trim()) ? inp.value.trim() : prof.mantra;
        if (inp) inp.value = '';
        incrementCount(1, txt);
      };
    }
    const likhitInp = document.getElementById('likhitInput');
    if (likhitInp) {
      likhitInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const txt = likhitInp.value.trim() || prof.mantra;
          likhitInp.value = '';
          incrementCount(1, txt);
        }
      });
    }
    const likhitClr = document.getElementById('likhitClearBtn');
    if (likhitClr) likhitClr.onclick = () => { sadhana.likhitItems = []; renderMalaPane(); };

    document.getElementById('malaThemeSel').onchange = (e) => { mp.theme = e.target.value; saveMalaPrefs(); renderMalaPane(); };
    document.getElementById('toggleSoundBtn').onclick = () => { mp.sound = !mp.sound; saveMalaPrefs(); renderMalaPane(); };
    document.getElementById('toggleHapticBtn').onclick = () => { mp.haptics = !mp.haptics; saveMalaPrefs(); renderMalaPane(); };
    document.getElementById('toggleWakeBtn').onclick = () => { mp.wakeLock = !mp.wakeLock; saveMalaPrefs(); syncWakeLock(); renderMalaPane(); };
    document.getElementById('toggleLockBtn').onclick = () => { mp.resetLocked = !mp.resetLocked; saveMalaPrefs(); renderMalaPane(); };
    document.getElementById('undoJaapBtn').onclick = () => incrementCount(-1);
    document.getElementById('resetTodayJaapBtn').onclick = async () => {
      if (mp.resetLocked) return;
      await DB().resetDailyJaap(todayIso(), prof.id);
      await loadAllData();
      sadhana.likhitItems = [];
      renderMalaPane();
    };
  }

  function openCustomProfileModal() {
    let modal = document.getElementById('customIshtaModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'customIshtaModal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h3>${esc(UT('sCustomModalTitle'))}</h3>
          <button type="button" class="btn btn-sm" id="closeIshtaModal">✕</button>
        </div>
        <form id="customIshtaForm" class="form-grid">
          <div class="field"><label>${esc(UT('sDevataInput'))}</label><input type="text" id="ciDevata" class="text-input" required placeholder="उदा. श्री सीताराम"></div>
          <div class="field"><label>${esc(UT('sMantraInput'))}</label><input type="text" id="ciMantra" class="text-input" required placeholder="उदा. श्री राम जय राम जय जय राम"></div>
          <div class="row-2">
            <div class="field"><label>${esc(UT('sBeadsPerMala'))}</label><input type="number" id="ciBeads" class="text-input" min="9" max="1008" value="108" required></div>
            <div class="field"><label>${esc(UT('sDailyTargetMalas'))}</label><input type="number" id="ciTarget" class="text-input" min="1" max="1008" value="1" required></div>
          </div>
          <button type="submit" class="btn btn-primary">${esc(UT('sSaveProfileBtn'))}</button>
        </form>
      </div>
    `;
    modal.hidden = false;
    document.getElementById('closeIshtaModal').onclick = () => { modal.hidden = true; };
    modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
    document.getElementById('customIshtaForm').onsubmit = async (e) => {
      e.preventDefault();
      const obj = {
        id: DB().makeId('prof'),
        devata: document.getElementById('ciDevata').value.trim(),
        mantra: document.getElementById('ciMantra').value.trim(),
        beads: Math.max(9, Number(document.getElementById('ciBeads').value) || 108),
        dailyTargetMalas: Math.max(1, Number(document.getElementById('ciTarget').value) || 1),
        lifetimeCount: 0,
        builtIn: false,
        createdAt: Date.now()
      };
      await DB().putItem(DB().STORES.profiles, obj);
      sadhana.profiles.push(obj);
      sadhana.activeProfileId = obj.id;
      localStorage.setItem(LS_ACTIVE_PROF, obj.id);
      modal.hidden = true;
      renderMalaPane();
    };
  }

  // ============ SUB-TAB 2: SANKALPA TRACKER & ANALYTICS ============
  function computeStreakStats() {
    const totalsByDate = new Map();
    for (const l of sadhana.logs) {
      if ((l.count || 0) > 0) totalsByDate.set(l.date, (totalsByDate.get(l.date) || 0) + l.count);
    }
    const td = ctx().getTodayLocal();
    const curDate = (offset) => {
      const dt = new Date(Date.UTC(td.year, td.month, td.day + offset));
      return dt.toISOString().slice(0, 10);
    };
    let currentStreak = 0;
    for (let i = 0; i < 365; i++) {
      const iso = curDate(-i);
      if ((totalsByDate.get(iso) || 0) > 0) currentStreak++;
      else if (i === 0) continue; // grace if today not logged yet
      else break;
    }
    const allDates = [...totalsByDate.keys()].sort();
    let longest = 0, run = 0, prevMs = null;
    for (const iso of allDates) {
      const ms = Date.parse(iso + 'T00:00:00Z');
      if (prevMs !== null && Math.round((ms - prevMs) / 86400000) === 1) run++;
      else run = 1;
      if (run > longest) longest = run;
      prevMs = ms;
    }
    const monthPrefix = `${td.year}-${String(td.month + 1).padStart(2, '0')}`;
    let monthTotal = 0;
    let lifetimeAll = 0;
    for (const [iso, cnt] of totalsByDate.entries()) {
      lifetimeAll += cnt;
      if (iso.startsWith(monthPrefix)) monthTotal += cnt;
    }
    return { totalsByDate, currentStreak, longest, monthTotal, lifetimeAll };
  }

  function renderSankalpaPane() {
    const host = document.getElementById('sadhanaPaneHost');
    if (!host) return;
    const stats = computeStreakStats();
    const td = ctx().getTodayLocal();
    const todayStr = todayIso();

    // 90-day heatmap cells
    const heatCells = [];
    for (let i = 89; i >= 0; i--) {
      const dt = new Date(Date.UTC(td.year, td.month, td.day - i));
      const iso = dt.toISOString().slice(0, 10);
      const cnt = stats.totalsByDate.get(iso) || 0;
      const lvl = cnt === 0 ? 0 : (cnt < 108 ? 1 : (cnt < 540 ? 2 : (cnt < 1080 ? 3 : 4)));
      heatCells.push(`<span class="heat-cell lvl-${lvl}" title="${iso}: ${cnt}"></span>`);
    }

    const vowsHtml = sadhana.sankalpas.map((sk) => {
      const prof = sadhana.profiles.find((p) => p.id === sk.profileId);
      const profName = prof ? prof.devata : 'All';
      // Sum logs from startDate to endDate (for profileId or all)
      let done = 0;
      for (const l of sadhana.logs) {
        if (l.date >= sk.startDate && l.date <= sk.endDate && (sk.profileId === 'all' || l.profileId === sk.profileId)) {
          done += l.count || 0;
        }
      }
      const pct = Math.min(100, Math.round((done / Math.max(1, sk.targetCount)) * 100));
      const rem = Math.max(0, sk.targetCount - done);
      const daysLeft = Math.max(1, Math.round((Date.parse(sk.endDate + 'T00:00:00Z') - Date.parse(todayStr + 'T00:00:00Z')) / 86400000));
      const pace = rem > 0 ? Math.ceil(rem / daysLeft) : 0;
      return `
        <article class="card-panel vow-card">
          <div class="guide-head">
            <h4>${esc(sk.title)} <small style="color:var(--text-muted)">(${esc(profName)})</small></h4>
            <button type="button" class="btn btn-sm btn-danger" data-del-vow="${esc(sk.id)}">✕</button>
          </div>
          <div class="progress-track" style="height:10px"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="section-sub" style="margin-top:6px">
            <strong>${locNum(done)} / ${locNum(sk.targetCount)} (${locNum(pct)}%)</strong> •
            ${rem > 0 ? `${esc(UT('sRemaining'))} ${locNum(rem)} • ${esc(UT('sDaysLeft'))} ${locNum(daysLeft)} • ${esc(UT('sDailyPace'))} <strong>${locNum(pace)} ${esc(UT('sPerDay'))}</strong>` : `✓ <strong>${esc(UT('sCompleted'))}</strong>`}
          </div>
        </article>
      `;
    }).join('');

    host.innerHTML = `
      <div class="sadhana-stats-row">
        <div class="samvat-item"><span class="label">${esc(UT('sCurrentStreak'))}</span><span class="val">${locNum(stats.currentStreak)} ${esc(UT('sDaysUnit'))}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sLongestStreak'))}</span><span class="val">${locNum(stats.longest)} ${esc(UT('sDaysUnit'))}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sMonthlyTotal'))}</span><span class="val">${locNum(stats.monthTotal)}</span></div>
        <div class="samvat-item"><span class="label">${esc(UT('sLifetimeCount'))}</span><span class="val">${locNum(stats.lifetimeAll)}</span></div>
      </div>

      <div class="card-panel" style="margin-top:14px">
        <h4>${esc(UT('sNewVowTitle'))}</h4>
        <form id="newVowForm" class="vow-form">
          <input type="text" id="vowTitle" class="text-input" placeholder="${esc(UT('sVowNamePlaceholder'))}" required>
          <select id="vowProfile" class="select-input">
            <option value="all">All Ishta Devatas</option>
            ${sadhana.profiles.map((p) => `<option value="${esc(p.id)}">${esc(p.devata)}</option>`).join('')}
          </select>
          <input type="number" id="vowTarget" class="text-input" min="11" value="11000" placeholder="${esc(UT('sVowTargetCount'))}" required>
          <input type="date" id="vowStart" class="date-input" value="${todayStr}" required>
          <input type="date" id="vowEnd" class="date-input" value="${new Date(Date.now() + 40 * 86400000).toISOString().slice(0, 10)}" required>
          <button type="submit" class="btn btn-primary btn-sm">+ ${esc(UT('sAddVowBtn'))}</button>
        </form>
      </div>

      ${vowsHtml ? `<div class="vow-grid" style="margin-top:14px">${vowsHtml}</div>` : ''}

      <div class="card-panel" style="margin-top:14px">
        <div class="guide-head">
          <h4>${esc(UT('sHeatmapTitle'))}</h4>
          <button type="button" class="btn btn-sm" id="printSadhanaBtn">🖨 ${esc(UT('sPrintSummaryBtn'))}</button>
        </div>
        <div class="heatmap-grid">${heatCells.join('')}</div>
      </div>

      <div class="card-panel" style="margin-top:14px">
        <h4>${esc(UT('sBreakdownTitle'))}</h4>
        <div class="breakdown-grid">
          ${sadhana.profiles.map((p) => `
            <div class="breakdown-item">
              <div class="term">${esc(p.devata)}</div>
              <div class="meaning">${esc(p.mantra)} — <strong>${locNum(p.lifetimeCount || 0)}</strong></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('newVowForm').onsubmit = async (e) => {
      e.preventDefault();
      const obj = {
        id: DB().makeId('vow'),
        title: document.getElementById('vowTitle').value.trim(),
        profileId: document.getElementById('vowProfile').value,
        targetCount: Math.max(11, Number(document.getElementById('vowTarget').value) || 108),
        startDate: document.getElementById('vowStart').value,
        endDate: document.getElementById('vowEnd').value,
        createdAt: Date.now()
      };
      await DB().putItem(DB().STORES.sankalpas, obj);
      sadhana.sankalpas.push(obj);
      renderSankalpaPane();
    };
    host.querySelectorAll('[data-del-vow]').forEach((btn) => {
      btn.onclick = async () => {
        await DB().deleteItem(DB().STORES.sankalpas, btn.dataset.delVow);
        sadhana.sankalpas = sadhana.sankalpas.filter((s) => s.id !== btn.dataset.delVow);
        renderSankalpaPane();
      };
    });
    document.getElementById('printSadhanaBtn').onclick = () => window.print();
  }

  // ============ SUB-TAB 3: STOTRA SANGRAH ============
  function stopAutoScroll() {
    if (sadhana.scrollTimer) { clearInterval(sadhana.scrollTimer); sadhana.scrollTimer = null; }
  }

  function renderStotraPane() {
    stopAutoScroll();
    const host = document.getElementById('sadhanaPaneHost');
    if (!host) return;
    const q = sadhana.stotraQuery.trim().toLowerCase();
    const list = sadhana.stotras.filter((s) => !q || `${s.title} ${s.deity || ''} ${s.text}`.toLowerCase().includes(q));
    const active = list.find((s) => s.id === sadhana.selectedStotraId) || list[0] || null;
    if (active) sadhana.selectedStotraId = active.id;

    host.innerHTML = `
      <div class="stotra-toolbar card-panel">
        <input type="search" id="stotraSearch" class="text-input" value="${esc(sadhana.stotraQuery)}" placeholder="${esc(UT('stSearchPlaceholder'))}" style="flex:1;min-width:190px">
        <button type="button" class="btn btn-primary btn-sm" id="addCustomStotraBtn">${esc(UT('stAddCustomBtn'))}</button>
        <button type="button" class="btn btn-sm" id="importStotraBtn">⬆ ${esc(UT('stImportJsonBtn'))}</button>
        <input type="file" id="importStotraFile" accept="application/json,.json" hidden>
        <button type="button" class="btn btn-sm" id="exportStotraBtn">⬇ ${esc(UT('stExportJsonBtn'))}</button>
      </div>

      <div class="stotra-layout">
        <div class="stotra-list">
          ${list.length === 0 ? `<div class="empty-state">${esc(UT('stNoResults'))}</div>` : list.map((s) => `
            <button type="button" class="stotra-item" data-pick-stotra="${esc(s.id)}" aria-pressed="${active && s.id === active.id}">
              <strong>${esc(s.title)}</strong>
              <small>${esc(s.deity || '')}</small>
            </button>
          `).join('')}
        </div>

        <div class="card-panel stotra-reader-wrap">
          ${active ? `
            <div class="guide-head">
              <div>
                <h3>${esc(active.title)}</h3>
                <span class="section-sub">${esc(active.deity || '')}</span>
              </div>
              ${!active.builtIn ? `<button type="button" class="btn btn-sm btn-danger" id="delStotraBtn">✕</button>` : ''}
            </div>
            <div class="reader-controls">
              <label>${esc(UT('stFontSize'))}: <input type="range" id="stFontRange" min="15" max="34" value="${sadhana.stotraFontSize}"></label>
              <label>${esc(UT('stLineHeight'))}: <input type="range" id="stLineRange" min="1.4" max="2.6" step="0.1" value="${sadhana.stotraLineHeight}"></label>
              <button type="button" class="btn btn-sm" id="stScrollBtn">▶ ${esc(UT('stAutoScroll'))}: ${esc(UT('stScrollPlay'))}</button>
            </div>
            <div class="stotra-reader-box" id="stotraReaderBox" style="font-size:${sadhana.stotraFontSize}px;line-height:${sadhana.stotraLineHeight}">${esc(active.text)}</div>
          ` : `<div class="empty-state">${esc(UT('stNoResults'))}</div>`}
        </div>
      </div>
    `;

    document.getElementById('stotraSearch').oninput = (e) => { sadhana.stotraQuery = e.target.value; renderStotraPane(); };
    host.querySelectorAll('[data-pick-stotra]').forEach((btn) => {
      btn.onclick = () => { sadhana.selectedStotraId = btn.dataset.pickStotra; renderStotraPane(); };
    });
    const fr = document.getElementById('stFontRange');
    const lr = document.getElementById('stLineRange');
    const box = document.getElementById('stotraReaderBox');
    if (fr && box) fr.oninput = (e) => { sadhana.stotraFontSize = Number(e.target.value); box.style.fontSize = sadhana.stotraFontSize + 'px'; };
    if (lr && box) lr.oninput = (e) => { sadhana.stotraLineHeight = Number(e.target.value); box.style.lineHeight = sadhana.stotraLineHeight; };

    const sBtn = document.getElementById('stScrollBtn');
    if (sBtn && box) {
      sBtn.onclick = () => {
        if (sadhana.scrollTimer) {
          stopAutoScroll();
          sBtn.textContent = `▶ ${UT('stAutoScroll')}: ${UT('stScrollPlay')}`;
        } else {
          sadhana.scrollTimer = setInterval(() => { box.scrollTop += 1; }, 45);
          sBtn.textContent = `❚❚ ${UT('stAutoScroll')}: ${UT('stScrollPause')}`;
        }
      };
    }

    const delS = document.getElementById('delStotraBtn');
    if (delS && active) {
      delS.onclick = async () => {
        await DB().deleteItem(DB().STORES.stotras, active.id);
        sadhana.stotras = sadhana.stotras.filter((x) => x.id !== active.id);
        sadhana.selectedStotraId = sadhana.stotras[0] ? sadhana.stotras[0].id : '';
        renderStotraPane();
      };
    }

    document.getElementById('addCustomStotraBtn').onclick = openCustomStotraModal;
    document.getElementById('importStotraBtn').onclick = () => document.getElementById('importStotraFile').click();
    document.getElementById('importStotraFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.stotras) ? parsed.stotras : []);
        const res = await DB().importStotrasDeduplicated(arr);
        sadhana.stotras = await DB().getAll(DB().STORES.stotras);
        ctx().showToast(`${UT('stImportedToast')} ${locNum(res.added)} | ${UT('stSkippedDup')} ${locNum(res.skipped)}`);
        renderStotraPane();
      } catch (_) {
        ctx().showToast('Invalid JSON');
      }
    };
    document.getElementById('exportStotraBtn').onclick = () => {
      const blob = new Blob([JSON.stringify(sadhana.stotras, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'shri-stotras-collection.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
  }

  function openCustomStotraModal() {
    let modal = document.getElementById('customStotraModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'customStotraModal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header"><h3>${esc(UT('stAddCustomBtn'))}</h3><button type="button" class="btn btn-sm" id="closeStModal">✕</button></div>
        <form id="customStForm" class="form-grid">
          <div class="field"><label>${esc(UT('stTitleLabel'))}</label><input type="text" id="csTitle" class="text-input" required></div>
          <div class="field"><label>${esc(UT('stDeityLabel'))}</label><input type="text" id="csDeity" class="text-input"></div>
          <div class="field"><label>${esc(UT('stTextLabel'))}</label><textarea id="csText" class="textarea-input" style="min-height:180px" required></textarea></div>
          <button type="submit" class="btn btn-primary">${esc(UT('sSaveProfileBtn'))}</button>
        </form>
      </div>
    `;
    modal.hidden = false;
    document.getElementById('closeStModal').onclick = () => { modal.hidden = true; };
    modal.onclick = (e) => { if (e.target === modal) modal.hidden = true; };
    document.getElementById('customStForm').onsubmit = async (e) => {
      e.preventDefault();
      const res = await DB().importStotrasDeduplicated([{
        title: document.getElementById('csTitle').value,
        deity: document.getElementById('csDeity').value,
        text: document.getElementById('csText').value
      }]);
      sadhana.stotras = await DB().getAll(DB().STORES.stotras);
      modal.hidden = true;
      ctx().showToast(`${UT('stImportedToast')} ${locNum(res.added)} | ${UT('stSkippedDup')} ${locNum(res.skipped)}`);
      renderStotraPane();
    };
  }

  // ============ SUB-TAB 4: DHYANA & PRANAYAMA TIMER ============
  function fmtMMSS(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderDhyanaPane() {
    const host = document.getElementById('sadhanaPaneHost');
    if (!host) return;
    const presets = global.SP.SadhanaData.PRANAYAMA_PRESETS;
    const lang = ctx().getState().lang;

    host.innerHTML = `
      <div class="chog-wrap">
        <article class="card-panel">
          <h3>${esc(UT('dhyanaTitle'))}</h3>
          <div class="dhyana-clock" id="dhyanaClock">${fmtMMSS(sadhana.dhyanaRemainingSec)}</div>
          <div class="row-2" style="margin-top:12px">
            <div class="field"><label>${esc(UT('dhyanaDurationMin'))}</label><input type="number" id="dhyanaMinInp" class="text-input" min="1" max="180" value="${sadhana.dhyanaDurationMin}"></div>
            <div class="field"><label>${esc(UT('dhyanaIntervalMin'))}</label><input type="number" id="dhyanaIntInp" class="text-input" min="0" max="60" value="${sadhana.dhyanaIntervalMin}"></div>
          </div>
          <div class="quick-actions-bar">
            <button type="button" class="btn btn-primary" id="dhyanaStartBtn">${esc(sadhana.dhyanaRunning ? UT('dhyanaPauseBtn') : UT('dhyanaStartBtn'))}</button>
            <button type="button" class="btn" id="dhyanaResetBtn">${esc(UT('dhyanaResetBtn'))}</button>
          </div>
        </article>

        <article class="card-panel">
          <h3>${esc(UT('pranayamaTitle'))}</h3>
          <select id="pranaPresetSel" class="select-input" style="margin-top:10px">
            ${presets.map((pr) => `<option value="${pr.id}" ${pr.id === sadhana.pranaPresetId ? 'selected' : ''}>${esc(pr.label[lang])}</option>`).join('')}
          </select>
          ${sadhana.pranaPresetId === 'custom' ? `
            <div class="row-2" style="margin-top:10px">
              <div class="field"><label>${esc(UT('phaseInhale'))} (s)</label><input type="number" id="prIn" class="text-input" min="1" max="20" value="${sadhana.pranaCustom.inhale}"></div>
              <div class="field"><label>${esc(UT('phaseHoldIn'))} (s)</label><input type="number" id="prHI" class="text-input" min="0" max="20" value="${sadhana.pranaCustom.holdIn}"></div>
              <div class="field"><label>${esc(UT('phaseExhale'))} (s)</label><input type="number" id="prEx" class="text-input" min="1" max="30" value="${sadhana.pranaCustom.exhale}"></div>
              <div class="field"><label>${esc(UT('phaseHoldOut'))} (s)</label><input type="number" id="prHO" class="text-input" min="0" max="20" value="${sadhana.pranaCustom.holdOut}"></div>
            </div>
          ` : ''}
          <div class="prana-orb-wrap">
            <div class="prana-orb phase-${sadhana.pranaPhase}" id="pranaOrb">
              <strong id="pranaPhaseTxt">${esc(UT('phaseReady'))}</strong>
              <span id="pranaSecTxt"></span>
            </div>
          </div>
          <div class="quick-actions-bar">
            <button type="button" class="btn btn-primary" id="pranaStartBtn">${esc(sadhana.pranaRunning ? UT('dhyanaPauseBtn') : UT('dhyanaStartBtn'))}</button>
          </div>
        </article>
      </div>
    `;

    document.getElementById('dhyanaMinInp').onchange = (e) => {
      sadhana.dhyanaDurationMin = Math.max(1, Number(e.target.value) || 10);
      if (!sadhana.dhyanaRunning) {
        sadhana.dhyanaRemainingSec = sadhana.dhyanaDurationMin * 60;
        document.getElementById('dhyanaClock').textContent = fmtMMSS(sadhana.dhyanaRemainingSec);
      }
    };
    document.getElementById('dhyanaIntInp').onchange = (e) => {
      sadhana.dhyanaIntervalMin = Math.max(0, Number(e.target.value) || 0);
    };
    document.getElementById('dhyanaStartBtn').onclick = () => {
      if (sadhana.dhyanaRunning) {
        clearInterval(sadhana.dhyanaTimerId);
        sadhana.dhyanaRunning = false;
      } else {
        if (sadhana.dhyanaRemainingSec <= 0) sadhana.dhyanaRemainingSec = sadhana.dhyanaDurationMin * 60;
        playBellGong('force', 2.6);
        sadhana.dhyanaRunning = true;
        let elapsed = 0;
        const intervalSec = sadhana.dhyanaIntervalMin * 60;
        sadhana.dhyanaTimerId = setInterval(() => {
          sadhana.dhyanaRemainingSec--;
          elapsed++;
          const clk = document.getElementById('dhyanaClock');
          if (clk) clk.textContent = fmtMMSS(sadhana.dhyanaRemainingSec);
          if (intervalSec > 0 && elapsed > 0 && elapsed % intervalSec === 0 && sadhana.dhyanaRemainingSec > 0) {
            playBellGong(528, 1.8);
          }
          if (sadhana.dhyanaRemainingSec <= 0) {
            clearInterval(sadhana.dhyanaTimerId);
            sadhana.dhyanaRunning = false;
            playBellGong('force', 3.4);
            vibrate([100, 60, 150]);
            const sb = document.getElementById('dhyanaStartBtn');
            if (sb) sb.textContent = UT('dhyanaStartBtn');
          }
        }, 1000);
      }
      renderDhyanaPane();
    };
    document.getElementById('dhyanaResetBtn').onclick = () => {
      clearInterval(sadhana.dhyanaTimerId);
      sadhana.dhyanaRunning = false;
      sadhana.dhyanaRemainingSec = sadhana.dhyanaDurationMin * 60;
      renderDhyanaPane();
    };

    document.getElementById('pranaPresetSel').onchange = (e) => {
      sadhana.pranaPresetId = e.target.value;
      if (sadhana.pranaTimerId) { clearInterval(sadhana.pranaTimerId); sadhana.pranaRunning = false; }
      renderDhyanaPane();
    };
    ['prIn', 'prHI', 'prEx', 'prHO'].forEach((id, idx) => {
      const el = document.getElementById(id);
      if (el) {
        el.onchange = (e) => {
          const k = ['inhale', 'holdIn', 'exhale', 'holdOut'][idx];
          sadhana.pranaCustom[k] = Math.max(k.includes('hold') ? 0 : 1, Number(e.target.value) || 0);
        };
      }
    });
    document.getElementById('pranaStartBtn').onclick = () => {
      if (sadhana.pranaRunning) {
        clearInterval(sadhana.pranaTimerId);
        sadhana.pranaRunning = false;
        sadhana.pranaPhase = 'ready';
        renderDhyanaPane();
        return;
      }
      const preset = sadhana.pranaPresetId === 'custom'
        ? sadhana.pranaCustom
        : (presets.find((p) => p.id === sadhana.pranaPresetId) || presets[0]);
      const seq = [
        { phase: 'inhale', label: UT('phaseInhale'), dur: preset.inhale },
        { phase: 'holdIn', label: UT('phaseHoldIn'), dur: preset.holdIn },
        { phase: 'exhale', label: UT('phaseExhale'), dur: preset.exhale },
        { phase: 'holdOut', label: UT('phaseHoldOut'), dur: preset.holdOut }
      ].filter((s) => s.dur > 0);
      let sIdx = 0;
      let left = seq[0].dur;
      sadhana.pranaPhase = seq[0].phase;
      sadhana.pranaRunning = true;

      const tickUI = () => {
        const orb = document.getElementById('pranaOrb');
        const pt = document.getElementById('pranaPhaseTxt');
        const stx = document.getElementById('pranaSecTxt');
        if (orb) orb.className = `prana-orb phase-${seq[sIdx].phase}`;
        if (pt) pt.textContent = seq[sIdx].label;
        if (stx) stx.textContent = `${locNum(left)}s`;
      };
      document.getElementById('pranaStartBtn').textContent = UT('dhyanaPauseBtn');
      tickUI();
      sadhana.pranaTimerId = setInterval(() => {
        left--;
        if (left <= 0) {
          sIdx = (sIdx + 1) % seq.length;
          left = seq[sIdx].dur;
          playBeadClick();
        }
        tickUI();
      }, 1000);
    };
  }

  // ============ SUB-TAB 5: UNIFIED BACKUP & SHRI SARVAM SYNC ============
  function renderDataPane() {
    const host = document.getElementById('sadhanaPaneHost');
    if (!host) return;
    host.innerHTML = `
      <div class="card-panel">
        <h3>${esc(UT('sBackupTitle'))}</h3>
        <p class="section-sub" style="margin:6px 0 14px">${esc(UT('sBackupDesc'))}</p>
        <div class="quick-actions-bar">
          <button type="button" class="btn btn-primary" id="exportFullBtn">⬇ ${esc(UT('sExportFullBtn'))}</button>
          <button type="button" class="btn" id="importFullBtn">⬆ ${esc(UT('sImportFullBtn'))}</button>
          <input type="file" id="importFullFile" accept="application/json,.json" hidden>
        </div>
        <div class="disclaimer-box" style="margin-top:16px">
          <strong>Shri Sarvam:</strong> ${esc(UT('sSarvamStatus'))}
        </div>
      </div>
    `;
    document.getElementById('exportFullBtn').onclick = async () => {
      await DB().exportFullBackup();
      ctx().showToast(UT('sFullExportedToast'));
    };
    document.getElementById('importFullBtn').onclick = () => document.getElementById('importFullFile').click();
    document.getElementById('importFullFile').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        await DB().importFullBackup(await f.text());
        await loadAllData();
        ctx().showToast(UT('sFullImportedToast'));
        render();
      } catch (_) {
        ctx().showToast('Invalid JSON backup');
      }
    };
  }

  // Global keyboard handler: Spacebar / Volume keys count when on Shri Sadhana Mala sub-tab
  document.addEventListener('keydown', (e) => {
    if (!global.SP.AppContext) return;
    const st = ctx().getState();
    if (st.tab !== 'sadhana' || sadhana.subTab !== 'mala' || sadhana.mode !== 'tap') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.code === 'Space' || e.key === 'AudioVolumeUp' || e.key === 'AudioVolumeDown') {
      e.preventDefault();
      incrementCount(1);
    }
  });

  global.SP = global.SP || {};
  global.SP.SadhanaUI = {
    render,
    syncWakeLock,
    loadAllData
  };
})(window);
