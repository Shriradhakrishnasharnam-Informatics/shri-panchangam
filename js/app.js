/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Main UI Controller
 * Trilingual (hi | en | sa), Light/Dark, Offline-First PWA
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function () {
  'use strict';

  const D = window.SP.Data;
  const A = window.SP.Astronomy;
  const S = window.SP.Sankalpa;
  const DB = window.SP.DB;
  const SC = window.SP.ShareCard;
  const N = D.NAMES;

  const LS_LANG = 'srk_panchang_lang';
  const LS_THEME = 'srk_panchang_theme';
  const LS_CITY = 'srk_panchang_city';
  const LS_CONV = 'srk_panchang_convention';
  const LS_SANK = 'srk_panchang_sankalpa_prefs';
  const LS_TIMEFMT = 'srk_panchang_timefmt';

  // Application state
  const nowInit = new Date();
  const state = {
    lang: loadLang(),
    theme: document.documentElement.getAttribute('data-theme') || 'light',
    use24h: localStorage.getItem(LS_TIMEFMT) === '24',
    tab: 'dashboard',
    date: { year: nowInit.getFullYear(), month: nowInit.getMonth(), day: nowInit.getDate() },
    city: loadCity(),
    convention: localStorage.getItem(LS_CONV) === 'amanta' ? 'amanta' : 'purnimanta',
    radarFilter: 'all',
    guideQuery: '',
    sankalpa: loadSankalpaPrefs(),
    cardTheme: 'parchment',
    cardFormat: 'portrait',
    editingNoteId: null,
    cachedPanchang: null,
    cachedRadar: null,
    cachedRadarKey: '',
    deferredInstallPrompt: null,
    toastTimer: null
  };

  function loadLang() {
    const saved = localStorage.getItem(LS_LANG);
    return (saved === 'hi' || saved === 'en' || saved === 'sa') ? saved : 'hi';
  }

  function loadCity() {
    try {
      const raw = localStorage.getItem(LS_CITY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj.lat === 'number' && typeof obj.lon === 'number' && typeof obj.tz === 'number') {
          if (obj.custom) return obj;
          const preset = D.CITIES.find((c) => c.id === obj.id);
          if (preset) return preset;
        }
      }
    } catch (_) { /* ignore corrupt localStorage */ }
    return D.CITIES[0]; // Default: Varanasi (25.3176° N, 82.9739° E)
  }

  function loadSankalpaPrefs() {
    const defaults = { mode: 'detailed', purpose: 'daily', customPurpose: '', kshetra: '', gotra: '', name: '', suffix: 'none' };
    try {
      const raw = localStorage.getItem(LS_SANK);
      if (raw) return Object.assign(defaults, JSON.parse(raw));
    } catch (_) {}
    return defaults;
  }

  function saveSankalpaPrefs() {
    try {
      localStorage.setItem(LS_SANK, JSON.stringify(state.sankalpa));
    } catch (_) {}
  }

  function t(key) {
    const pack = D.I18N[state.lang] || D.I18N.hi;
    return pack[key] !== undefined ? pack[key] : (D.I18N.en[key] || key);
  }

  function locNum(val) {
    return state.lang === 'en' ? String(val) : D.toDevaNum(val);
  }

  function cityDisplayName(city) {
    if (!city) return '';
    return city.custom ? city.label : (city.name[state.lang] || city.name.en);
  }

  function isoDate(d) {
    return `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
  }

  function formatGregDate(d) {
    const dayStr = locNum(d.day);
    const monthStr = N.gregMonths[state.lang][d.month];
    const yearStr = locNum(d.year);
    return `${dayStr} ${monthStr} ${yearStr}`;
  }

  function formatDuration(ms) {
    const totalMin = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (state.lang === 'en') return `${h}h ${m}m`;
    if (state.lang === 'sa') return `${D.toDevaNum(h)} हो. ${D.toDevaNum(m)} नि.`;
    return `${D.toDevaNum(h)} घं ${D.toDevaNum(m)} मि`;
  }

  function getTithiDisplay(idx) {
    return idx === 29 ? N.amavasya[state.lang] : N.tithi15[state.lang][idx % 15];
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function showToast(msg) {
    const el = document.getElementById('toastEl');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { el.hidden = true; }, 2900);
  }

  function getTodayLocal() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }

  function isViewingToday() {
    const td = getTodayLocal();
    return td.year === state.date.year && td.month === state.date.month && td.day === state.date.day;
  }

  // ============ COMPUTATION ============
  function computeCurrent() {
    state.cachedPanchang = A.computePanchang(
      state.date.year, state.date.month, state.date.day,
      state.city.lat, state.city.lon, state.city.tz
    );
    return state.cachedPanchang;
  }

  function ensureRadar() {
    const key = `${isoDate(state.date)}|${state.city.lat.toFixed(3)}|${state.city.lon.toFixed(3)}|${state.city.tz}`;
    if (state.cachedRadarKey !== key || !state.cachedRadar) {
      state.cachedRadar = A.computeVratRadar(
        state.date.year, state.date.month, state.date.day,
        state.city.lat, state.city.lon, state.city.tz, 60
      );
      state.cachedRadarKey = key;
    }
    return state.cachedRadar;
  }

  // ============ STATIC I18N SYNC ============
  function applyStaticI18N() {
    document.documentElement.setAttribute('lang', state.lang);
    document.title = t('docTitle');

    document.getElementById('brandTitle').textContent = t('appTitle');
    document.getElementById('brandSubtitle').textContent = t('appSubtitle');
    document.getElementById('aboutBtnLabel').textContent = t('aboutBtn');
    document.getElementById('aboutAppName').textContent = t('appTitle');
    document.getElementById('aboutBrandLine').textContent = D.BRANDING[state.lang];
    document.getElementById('footerBranding').textContent = D.BRANDING[state.lang];
    document.getElementById('activeCityLabel').textContent = cityDisplayName(state.city);

    document.getElementById('themeToggleBtn').setAttribute('title', t('themeToggle'));
    document.getElementById('themeToggleBtn').setAttribute('aria-label', t('themeToggle'));
    document.getElementById('themeIcon').textContent = state.theme === 'dark' ? '☀' : '☾';

    document.getElementById('openCityBtn').setAttribute('title', t('cityLabel'));
    document.getElementById('prevDayBtn').setAttribute('aria-label', t('prevDay'));
    document.getElementById('nextDayBtn').setAttribute('aria-label', t('nextDay'));
    document.getElementById('datePickerInput').setAttribute('aria-label', t('pickDate'));

    document.getElementById('guideSearchInput').setAttribute('placeholder', t('searchPlaceholder'));
    document.getElementById('citySearchInput').setAttribute('placeholder', t('citySearchPlaceholder'));
    document.getElementById('noteTitleInput').setAttribute('placeholder', t('noteTitlePlaceholder'));
    document.getElementById('noteBodyInput').setAttribute('placeholder', t('noteBodyPlaceholder'));

    // Language pressed states
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === state.lang ? 'true' : 'false');
    });

    // Generic data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });

    // Upgrade & Shri Sadhana data-u-i18n elements
    const uPack = (window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang]) || {};
    document.querySelectorAll('[data-u-i18n]').forEach((el) => {
      const k = el.getAttribute('data-u-i18n');
      if (k && uPack[k] !== undefined) el.textContent = uPack[k];
    });

    const f12 = document.getElementById('fmt12Btn');
    const f24 = document.getElementById('fmt24Btn');
    if (f12 && f24) {
      f12.setAttribute('aria-pressed', !state.use24h ? 'true' : 'false');
      f24.setAttribute('aria-pressed', state.use24h ? 'true' : 'false');
    }

    // Sync edit/save button label
    document.getElementById('saveNoteBtn').textContent = state.editingNoteId ? t('updateNoteBtn') : t('saveNoteBtn');

    // Sync SW status text
    updateSWStatusLabel();
  }

  function uT(key) {
    const u = window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang];
    return (u && u[key]) ? u[key] : key;
  }

  // ============ RENDER: DASHBOARD ============
  function renderDashboard() {
    const p = state.cachedPanchang;
    const tz = state.city.tz;
    const tzSign = tz >= 0 ? '+' : '';
    const use24h = state.use24h;
    const shortM = N.gregMonthsShort[state.lang];
    const devaFn = state.lang === 'en' ? null : D.toDevaNum;
    const fmtDT = (ms) => A.formatDateTimeInTZ(ms, tz, use24h, shortM, devaFn);

    document.getElementById('datePickerInput').value = isoDate(p.date);
    document.getElementById('dashDateHeading').textContent = `${N.vara[state.lang][p.weekday]}, ${formatGregDate(p.date)}`;

    const coordLat = `${Math.abs(state.city.lat).toFixed(4)}° ${state.city.lat >= 0 ? 'N' : 'S'}`;
    const coordLon = `${Math.abs(state.city.lon).toFixed(4)}° ${state.city.lon >= 0 ? 'E' : 'W'}`;
    document.getElementById('dashDateMeta').innerHTML = `
      <span>📍 ${escapeHtml(cityDisplayName(state.city))}</span>
      <span>(${coordLat}, ${coordLon}, UTC${tzSign}${tz})</span>
      <span>${t('ayanamsa')}: ${A.formatDMS(p.ayanamsaDeg)}</span>
    `;

    // Samvat / Masa / Ritu / Ayana strip
    const masaPurn = (p.cal.isAdhika ? t('adhikaPrefix') + ' ' : '') + N.masa[state.lang][p.cal.purnimantaIdx];
    const masaAman = (p.cal.isAdhika ? t('adhikaPrefix') + ' ' : '') + N.masa[state.lang][p.cal.amantaIdx];
    const samvatsara = N.samvatsara[state.lang === 'en' ? 'en' : 'sa'][p.cal.samvatsaraIdx];
    const samvatItems = [
      [t('vikramSamvat'), locNum(p.cal.vikramSamvat)],
      [t('shakaSamvat'), locNum(p.cal.shakaSamvat)],
      [t('samvatsara'), samvatsara],
      [t('masaPurnimanta'), masaPurn],
      [t('masaAmanta'), masaAman],
      [t('ayana'), N.ayana[state.lang][p.cal.ayanaIdx]],
      [t('ritu'), N.ritu[state.lang][p.cal.rituIdx]],
      [t('moonRashi'), N.rashi[state.lang][p.moonRashiIdx]]
    ];
    document.getElementById('samvatStrip').innerHTML = samvatItems.map(([lbl, val]) => `
      <div class="samvat-item">
        <span class="label">${escapeHtml(lbl)}</span>
        <span class="val">${escapeHtml(val)}</span>
      </div>
    `).join('');

    // Bhadra banner
    document.getElementById('bhadraBanner').hidden = !p.hasBhadra;

    // 5-Limb Core Panchang Cards (with exact Start & End Date/Time + Live Tithi Progress + Kshaya/Vriddhi)
    const nowMs = Date.now();
    const viewingToday = isViewingToday();
    const liveTithi = viewingToday ? A.getTithiStateAtMs(nowMs) : null;

    const dispTithiIdx = liveTithi ? liveTithi.idx : p.tithi.idx;
    const tithiName = getTithiDisplay(dispTithiIdx);
    const pakshaName = N.paksha[state.lang][dispTithiIdx < 15 ? 0 : 1];
    const tithiStartDT = fmtDT(liveTithi ? liveTithi.startMs : p.tithi.startMs);
    const tithiEndDT = fmtDT(liveTithi ? liveTithi.endMs : p.tithi.endMs);
    const nextTithiIdx = (dispTithiIdx + 1) % 30;
    const nextTithiName = `${N.paksha[state.lang][nextTithiIdx < 15 ? 0 : 1]} ${getTithiDisplay(nextTithiIdx)}`;
    const tithiPct = Math.round((liveTithi ? liveTithi.progress : p.tithi.progress) * 100);

    const tithiExtraBadges = [];
    if (p.tithi.status === 'kshaya') {
      const kName = p.tithi.kshayaIdx !== null ? getTithiDisplay(p.tithi.kshayaIdx) : '';
      tithiExtraBadges.push(`<span class="tithi-kv-badge">▲ ${escapeHtml(uT('kshayaBadge'))}${kName ? ': ' + escapeHtml(kName) : ''}</span>`);
    } else if (p.tithi.status === 'vriddhi') {
      tithiExtraBadges.push(`<span class="tithi-kv-badge">● ${escapeHtml(uT('vriddhiBadge'))}</span>`);
    }
    if (p.sankranti && p.sankranti.isToday) {
      tithiExtraBadges.push(`<span class="tithi-kv-badge">☀ ${escapeHtml(uT('sankrantiBadge'))}: ${escapeHtml(N.rashi[state.lang][p.sankranti.toRashiIdx])} (${escapeHtml(A.formatTimeInTZ(p.sankranti.ms, tz, use24h))})</span>`);
    }

    const nakName = N.nakshatra[state.lang][p.nakshatra.idx];
    const nakStartDT = fmtDT(p.nakshatra.startMs);
    const nakEndDT = fmtDT(p.nakshatra.endMs);
    const nextNakName = N.nakshatra[state.lang][p.nakshatra.nextIdx];
    const nakPct = Math.round(p.nakshatra.progress * 100);

    const yogaName = N.yoga[state.lang][p.yoga.idx];
    const yogaStartDT = fmtDT(p.yoga.startMs);
    const yogaEndDT = fmtDT(p.yoga.endMs);
    const nextYogaName = N.yoga[state.lang][p.yoga.nextIdx];

    const kar1Name = N.karana[state.lang][p.karana.idx];
    const kar1StartDT = fmtDT(p.karana.startMs);
    const kar1EndDT = fmtDT(p.karana.endMs);
    const kar2Name = N.karana[state.lang][p.karana.nextIdx];
    const kar2EndDT = fmtDT(p.karana.nextEndMs);

    document.getElementById('corePanchangGrid').innerHTML = `
      <article class="limb-card">
        <div class="limb-label">1. ${t('vara')}</div>
        <div class="limb-value">${escapeHtml(N.vara[state.lang][p.weekday])}</div>
        <div class="limb-sub">${t('sunRashi')}: ${escapeHtml(N.rashi[state.lang][p.cal.sunRashiIdx])}</div>
        <div class="limb-next">${t('moonRashi')}: ${escapeHtml(N.rashi[state.lang][p.moonRashiIdx])}</div>
      </article>
      <article class="limb-card highlight">
        <div class="limb-label">2. ${t('tithi')} ${viewingToday ? `<span class="status-tag">${t('nowBadge')}</span>` : ''}</div>
        <div class="limb-value">${escapeHtml(pakshaName)} ${escapeHtml(tithiName)}</div>
        ${tithiExtraBadges.length ? `<div class="tithi-badge-row">${tithiExtraBadges.join('')}</div>` : ''}
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(tithiStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(tithiEndDT)}</span>
        </div>
        <div class="limb-sub">${escapeHtml(uT('liveProgress'))}: ${locNum(tithiPct)}%</div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${tithiPct}%"></div></div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextTithiName)}</div>
      </article>
      <article class="limb-card highlight">
        <div class="limb-label">3. ${t('nakshatra')}</div>
        <div class="limb-value">${escapeHtml(nakName)} (${t('pada')} ${locNum(p.nakshatra.pada)})</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(nakStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(nakEndDT)}</span>
        </div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${nakPct}%"></div></div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextNakName)}</div>
      </article>
      <article class="limb-card">
        <div class="limb-label">4. ${t('yoga')}</div>
        <div class="limb-value">${escapeHtml(yogaName)}</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(yogaStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(yogaEndDT)}</span>
        </div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextYogaName)}</div>
      </article>
      <article class="limb-card">
        <div class="limb-label">5. ${t('karana')}</div>
        <div class="limb-value">${escapeHtml(kar1Name)}</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(kar1StartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(kar1EndDT)}</span>
        </div>
        <div class="limb-next">${t('then')}: ${escapeHtml(kar2Name)} (${escapeHtml(kar2EndDT)})</div>
      </article>
    `;

    // Sun & Muhurta windows
    const fmt = (ms) => A.formatTimeInTZ(ms, tz, use24h);
    const abhijitClass = p.abhijit.isWednesday ? 'warn' : 'good';
    const abhijitTag = p.abhijit.isWednesday ? `▲ ${t('cautionTag')}` : `✓ ${t('auspiciousTag')}`;
    document.getElementById('sunMuhurtaGrid').innerHTML = `
      <div class="timing-card">
        <div class="timing-head"><span>☀ ${t('sunrise')}</span><span>${t('dayLength')}: ${formatDuration(p.dayDurationMs)}</span></div>
        <div class="timing-val">${fmt(p.sunriseMs)}</div>
        <div class="timing-note">${t('solarNoon')}: ${fmt(p.solarNoonMs)}</div>
      </div>
      <div class="timing-card">
        <div class="timing-head"><span>☾ ${t('sunset')}</span></div>
        <div class="timing-val">${fmt(p.sunsetMs)}</div>
        <div class="timing-note">${t('brahmaMuhurta')}: ${fmt(p.brahmaMuhurta.startMs)} – ${fmt(p.brahmaMuhurta.endMs)}</div>
      </div>
      <div class="timing-card ${abhijitClass}">
        <div class="timing-head"><span>✦ ${t('abhijitMuhurta')}</span><span class="status-tag">${abhijitTag}</span></div>
        <div class="timing-val">${fmt(p.abhijit.startMs)} – ${fmt(p.abhijit.endMs)}</div>
        ${p.abhijit.isWednesday ? `<div class="timing-note">${escapeHtml(t('abhijitWedNote'))}</div>` : ''}
      </div>
      <div class="timing-card bad">
        <div class="timing-head"><span>⚠ ${t('rahuKaal')}</span><span class="status-tag">✕ ${t('avoidTag')}</span></div>
        <div class="timing-val">${fmt(p.rahuKaal.startMs)} – ${fmt(p.rahuKaal.endMs)}</div>
      </div>
      <div class="timing-card bad">
        <div class="timing-head"><span>▲ ${t('yamaganda')}</span><span class="status-tag">✕ ${t('avoidTag')}</span></div>
        <div class="timing-val">${fmt(p.yamaganda.startMs)} – ${fmt(p.yamaganda.endMs)}</div>
      </div>
      <div class="timing-card warn">
        <div class="timing-head"><span>◐ ${t('gulikaKaal')}</span><span class="status-tag">▲ ${t('cautionTag')}</span></div>
        <div class="timing-val">${fmt(p.gulikaKaal.startMs)} – ${fmt(p.gulikaKaal.endMs)}</div>
      </div>
    `;

    // Day & Night Choghadiya
    const renderChog = (list, elId) => {
      document.getElementById(elId).innerHTML = list.map((slot) => {
        const q = N.chogQuality[slot.chogIdx];
        const icon = q.code === 'best' ? '★' : (q.code === 'good' ? '✓' : (q.code === 'bad' ? '✕' : '◐'));
        const isNow = viewingToday && nowMs >= slot.startMs && nowMs < slot.endMs;
        return `
          <div class="chog-row q-${q.code} ${isNow ? 'is-now' : ''}">
            <div class="chog-left">
              <span class="chog-name">${icon} ${escapeHtml(N.choghadiya[state.lang][slot.chogIdx])} ${isNow ? `<span class="status-tag">${t('nowBadge')}</span>` : ''}</span>
              <span class="chog-qual">${escapeHtml(q[state.lang])}</span>
            </div>
            <div class="chog-time">${fmt(slot.startMs)} – ${fmt(slot.endMs)}</div>
          </div>
        `;
      }).join('');
    };
    renderChog(p.dayChoghadiya, 'dayChogList');
    renderChog(p.nightChoghadiya, 'nightChogList');

    // Render upgraded Dashboard cards (Vrat banner, Grahan banner, Kshaur card, Grahan section, Weather card)
    if (window.SP.UpgradesUI) {
      window.SP.UpgradesUI.renderAllDashboardUpgrades();
    }
  }

  // ============ RENDER: MUHURTA & 60-DAY VRAT RADAR ============
  function renderMuhurtaTab() {
    const p = state.cachedPanchang;
    const lastKshaur = window.SP.SadhanaDB ? window.SP.SadhanaDB.getLastKshaurDate() : '';
    const evals = A.evaluateMuhurtas(p, {
      lastKshaurDate: lastKshaur,
      nowMs: isViewingToday() ? Date.now() : undefined
    });
    document.getElementById('muhurtaDateChip').textContent = `${N.vara[state.lang][p.weekday]}, ${formatGregDate(p.date)}`;

    const q = state.guideQuery.trim().toLowerCase();
    const items = D.MUHURTA_GUIDES.filter((g) => {
      if (!q) return true;
      const hay = `${g.title.hi} ${g.title.en} ${g.title.sa} ${g.summary.hi} ${g.summary.en} ${g.summary.sa} ${g.keywords}`.toLowerCase();
      return hay.includes(q);
    });

    const uPack = (window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang]) || {};
    const grid = document.getElementById('muhurtaGuideGrid');
    if (items.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('noGuideMatches'))}</div>`;
    } else {
      grid.innerHTML = items.map((g) => {
        const ev = evals[g.id] || { status: 'neutral', reasons: [] };
        const badgeIcon = ev.status === 'good' ? '✓' : (ev.status === 'avoid' ? '✕' : '◐');
        const badgeText = ev.status === 'good' ? t('statusGood') : (ev.status === 'avoid' ? t('statusAvoid') : t('statusNeutral'));
        const reasonStr = ev.reasons.map((r) => (uPack[r] || (D.REASON_TEXT[r] ? D.REASON_TEXT[r][state.lang] : r))).join(' • ');
        return `
          <article class="guide-card ${g.featured ? 'featured' : ''}">
            <div class="guide-head">
              <h4 class="guide-title"><span aria-hidden="true">${g.icon}</span> ${escapeHtml(g.title[state.lang])}</h4>
              <span class="verdict-badge verdict-${ev.status}">${badgeIcon} ${escapeHtml(badgeText)}</span>
            </div>
            <p class="guide-summary">${escapeHtml(g.summary[state.lang])}</p>
            ${reasonStr ? `<div class="guide-reasons"><strong>${escapeHtml(t('todayVerdict'))}</strong> ${escapeHtml(reasonStr)}</div>` : ''}
            <div class="guide-rule"><strong>✓ ${escapeHtml(t('bestLabel'))}</strong> ${escapeHtml(g.bestLabel[state.lang])}</div>
            <div class="guide-rule"><strong>✕ ${escapeHtml(t('avoidLabel'))}</strong> ${escapeHtml(g.avoidLabel[state.lang])}</div>
          </article>
        `;
      }).join('');
    }

    // 60-Day Vrat Radar
    document.getElementById('radarSubtitle').textContent = `${t('radarDesc')} ${cityDisplayName(state.city)})`;
    const allEvents = ensureRadar();
    const filtered = state.radarFilter === 'all' ? allEvents : allEvents.filter((e) => e.type === state.radarFilter);

    const listEl = document.getElementById('vratRadarList');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1">—</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((ev) => {
      const mIdx = state.convention === 'amanta' ? ev.amantaIdx : ev.purnimantaIdx;
      const masaTxt = (ev.isAdhika ? t('adhikaPrefix') + ' ' : '') + N.masa[state.lang][mIdx];
      let title = '';
      let icon = '✦';
      if (ev.type === 'ekadashi') {
        icon = 'ॐ';
        title = ev.isAdhika
          ? N.ekadashiAdhika[ev.paksha][state.lang]
          : N.ekadashiNames[ev.amantaIdx][ev.paksha][state.lang];
      } else if (ev.type === 'pradosh') {
        icon = '◐';
        title = `${N.varaPradosh[state.lang][ev.weekday]} ${t('pradoshSuffix')}`;
      } else if (ev.type === 'purnima') {
        icon = '●';
        title = `${masaTxt} ${t('purnimaLabel')}`;
      } else {
        icon = '○';
        title = `${masaTxt} ${t('amavasyaLabel')}`;
      }

      const rel = ev.daysFromStart === 0
        ? t('todayLabel')
        : (ev.daysFromStart === 1 ? t('tomorrowLabel') : `${locNum(ev.daysFromStart)} ${t('daysAway')}`);
      const dIso = isoDate(ev.date);
      const endTxt = A.formatEndTimeWithDay(ev.endMs, ev.date, state.city.tz, t('nextDayShort'));

      return `
        <article class="radar-row">
          <div class="radar-top">
            <div>
              <div class="radar-title">${icon} ${escapeHtml(title)}</div>
              <div class="radar-meta">${escapeHtml(N.vara[state.lang][ev.weekday])}, ${escapeHtml(formatGregDate(ev.date))}</div>
            </div>
            <span class="status-tag">${escapeHtml(rel)}</span>
          </div>
          <div class="radar-meta">${escapeHtml(t('endsAt'))} ${escapeHtml(endTxt)} • ${escapeHtml(masaTxt)} (${escapeHtml(N.paksha[state.lang][ev.paksha])})</div>
          <div class="radar-actions">
            <button type="button" class="btn btn-sm" data-jump-date="${dIso}">${escapeHtml(t('viewDayBtn'))}</button>
            <button type="button" class="btn btn-sm" data-add-vrat-date="${dIso}" data-add-vrat-title="${escapeHtml(title)}">✎ ${escapeHtml(t('addVratNoteBtn'))}</button>
          </div>
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('[data-jump-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [y, m, d] = btn.dataset.jumpDate.split('-').map(Number);
        setDate(y, m - 1, d);
        switchTab('dashboard');
      });
    });

    listEl.querySelectorAll('[data-add-vrat-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openNoteEditorFor(btn.dataset.addVratDate, 'vrat', btn.dataset.addVratTitle, '');
        switchTab('notes');
      });
    });

    if (window.SP.UpgradesUI) {
      window.SP.UpgradesUI.renderAllMuhurtaUpgrades();
    }
  }

  // ============ RENDER: SANSKRIT SANKALPA ============
  function renderSankalpa() {
    const p = state.cachedPanchang;
    const sp = state.sankalpa;

    // Sync controls
    document.getElementById('sankModeDetailed').setAttribute('aria-pressed', sp.mode === 'detailed' ? 'true' : 'false');
    document.getElementById('sankModeShort').setAttribute('aria-pressed', sp.mode === 'short' ? 'true' : 'false');
    document.getElementById('convPurnimanta').setAttribute('aria-pressed', state.convention === 'purnimanta' ? 'true' : 'false');
    document.getElementById('convAmanta').setAttribute('aria-pressed', state.convention === 'amanta' ? 'true' : 'false');
    document.getElementById('sankPurpose').value = sp.purpose;
    document.getElementById('customPurposeWrap').hidden = sp.purpose !== 'custom';
    document.getElementById('sankCustomPurpose').value = sp.customPurpose;
    document.getElementById('sankKshetra').value = sp.kshetra;
    document.getElementById('sankKshetra').placeholder = state.city.kshetra || 'भारतवर्षे';
    document.getElementById('sankGotra').value = sp.gotra;
    document.getElementById('sankName').value = sp.name;
    document.getElementById('sankSuffix').value = sp.suffix;

    const result = S.buildSankalpa(p, {
      mode: sp.mode,
      convention: state.convention,
      city: state.city,
      kshetra: sp.kshetra,
      gotra: sp.gotra,
      name: sp.name,
      suffix: sp.suffix,
      purpose: sp.purpose,
      customPurpose: sp.customPurpose
    });

    document.getElementById('sankalpaOutput').textContent = result.text;
    document.getElementById('sankalpaBreakdown').innerHTML = result.breakdown.map((b) => `
      <div class="breakdown-item">
        <div class="term" lang="sa">${escapeHtml(b.term)}</div>
        <div class="meaning">${escapeHtml(b[state.lang])}</div>
      </div>
    `).join('');
  }

  // ============ RENDER: SHARE CARD ============
  async function renderShareCard() {
    document.getElementById('cardStyleParchment').setAttribute('aria-pressed', state.cardTheme === 'parchment' ? 'true' : 'false');
    document.getElementById('cardStyleNight').setAttribute('aria-pressed', state.cardTheme === 'night' ? 'true' : 'false');
    document.getElementById('cardFormatPortrait').setAttribute('aria-pressed', state.cardFormat === 'portrait' ? 'true' : 'false');
    document.getElementById('cardFormatSquare').setAttribute('aria-pressed', state.cardFormat === 'square' ? 'true' : 'false');

    const canvas = document.getElementById('shareCanvas');
    await SC.renderCard(canvas, state.cachedPanchang, {
      lang: state.lang,
      theme: state.cardTheme,
      format: state.cardFormat,
      city: state.city,
      convention: state.convention
    });
  }

  // ============ RENDER: NOTES & BACKUP ============
  async function renderNotesList() {
    const container = document.getElementById('notesListContainer');
    const countEl = document.getElementById('notesCountText');
    let notes = [];
    try {
      notes = await DB.getAllNotes();
    } catch (err) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
      return;
    }
    countEl.textContent = locNum(notes.length);

    if (notes.length === 0) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(t('noNotesMsg'))}</div>`;
      return;
    }

    const tagLabel = (tag) => {
      if (tag === 'vrat') return t('tagVrat');
      if (tag === 'sankalpa') return t('tagSankalpa');
      if (tag === 'reminder') return t('tagReminder');
      return t('tagGeneral');
    };

    container.innerHTML = notes.map((note) => `
      <article class="note-item">
        <div class="note-item-head">
          <span class="note-item-title">${escapeHtml(note.title || tagLabel(note.tag))}</span>
          <span class="status-tag">${escapeHtml(tagLabel(note.tag))} • ${escapeHtml(note.date)}</span>
        </div>
        ${note.body ? `<div class="note-item-body">${escapeHtml(note.body)}</div>` : ''}
        <div class="note-item-actions">
          <button type="button" class="btn btn-sm" data-edit-note="${escapeHtml(note.id)}">✎ ${escapeHtml(t('editNoteBtn'))}</button>
          <button type="button" class="btn btn-sm btn-danger" data-del-note="${escapeHtml(note.id)}">✕ ${escapeHtml(t('deleteNoteBtn'))}</button>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('[data-edit-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = notes.find((n) => n.id === btn.dataset.editNote);
        if (!found) return;
        state.editingNoteId = found.id;
        document.getElementById('noteEditId').value = found.id;
        document.getElementById('noteDateInput').value = found.date;
        document.getElementById('noteTagInput').value = found.tag;
        document.getElementById('noteTitleInput').value = found.title;
        document.getElementById('noteBodyInput').value = found.body;
        document.getElementById('saveNoteBtn').textContent = t('updateNoteBtn');
        document.getElementById('cancelNoteEditBtn').hidden = false;
        document.getElementById('noteTitleInput').focus();
      });
    });

    container.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirmDeleteNote'))) return;
        await DB.deleteNote(btn.dataset.delNote);
        if (state.editingNoteId === btn.dataset.delNote) resetNoteForm();
        showToast(t('noteDeletedToast'));
        renderNotesList();
      });
    });
  }

  function resetNoteForm() {
    state.editingNoteId = null;
    document.getElementById('noteEditId').value = '';
    document.getElementById('noteDateInput').value = isoDate(state.date);
    document.getElementById('noteTagInput').value = 'vrat';
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteBodyInput').value = '';
    document.getElementById('saveNoteBtn').textContent = t('saveNoteBtn');
    document.getElementById('cancelNoteEditBtn').hidden = true;
  }

  function openNoteEditorFor(dateStr, tag, title, body) {
    resetNoteForm();
    document.getElementById('noteDateInput').value = dateStr || isoDate(state.date);
    document.getElementById('noteTagInput').value = tag || 'general';
    document.getElementById('noteTitleInput').value = title || '';
    document.getElementById('noteBodyInput').value = body || '';
  }

  // ============ MASTER RENDER ============
  function renderAll() {
    computeCurrent();
    applyStaticI18N();
    renderDashboard();
    if (state.tab === 'sadhana' && window.SP.SadhanaUI) window.SP.SadhanaUI.render();
    if (state.tab === 'muhurta') renderMuhurtaTab();
    if (state.tab === 'sankalpa') renderSankalpa();
    if (state.tab === 'share') renderShareCard();
    if (state.tab === 'notes') renderNotesList();
    if (!document.getElementById('cityModal').hidden) renderCityGrid();
  }

  function setDate(year, month, day) {
    state.date = { year, month, day };
    renderAll();
  }

  function shiftDate(deltaDays) {
    const dt = new Date(Date.UTC(state.date.year, state.date.month, state.date.day + deltaDays));
    setDate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  }

  function switchTab(tabName) {
    const allowed = ['dashboard', 'sadhana', 'muhurta', 'sankalpa', 'share', 'notes'];
    if (!allowed.includes(tabName)) tabName = 'dashboard';
    state.tab = tabName;

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.tab === tabName ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${tabName}`);
    });

    if (history.replaceState) {
      history.replaceState(null, '', `#${tabName}`);
    }

    if (tabName === 'sadhana' && window.SP.SadhanaUI) {
      window.SP.SadhanaUI.render();
    } else if (tabName === 'muhurta') renderMuhurtaTab();
    else if (tabName === 'sankalpa') renderSankalpa();
    else if (tabName === 'share') renderShareCard();
    else if (tabName === 'notes') {
      if (!state.editingNoteId && !document.getElementById('noteTitleInput').value) {
        document.getElementById('noteDateInput').value = isoDate(state.date);
      }
      renderNotesList();
    }
    if (window.SP.SadhanaUI) window.SP.SadhanaUI.syncWakeLock();
  }

  // ============ CITY MODAL ============
  function renderCityGrid(query) {
    const q = (query !== undefined ? query : document.getElementById('citySearchInput').value).trim().toLowerCase();
    const grid = document.getElementById('cityGrid');
    const matches = D.CITIES.filter((c) => {
      if (!q) return true;
      return `${c.name.hi} ${c.name.en} ${c.name.sa} ${c.id}`.toLowerCase().includes(q);
    });
    grid.innerHTML = matches.map((c) => {
      const active = !state.city.custom && state.city.id === c.id;
      return `
        <button type="button" class="city-option" data-city-id="${c.id}" aria-pressed="${active ? 'true' : 'false'}">
          ${escapeHtml(c.name[state.lang])}
          <small>${c.lat.toFixed(2)}°N, ${c.lon.toFixed(2)}°E</small>
        </button>
      `;
    }).join('');
    grid.querySelectorAll('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = D.CITIES.find((c) => c.id === btn.dataset.cityId);
        if (!picked) return;
        state.city = picked;
        localStorage.setItem(LS_CITY, JSON.stringify({ id: picked.id, lat: picked.lat, lon: picked.lon, tz: picked.tz }));
        closeModal('cityModal');
        renderAll();
        showToast(`${t('cityUpdated')} ${cityDisplayName(picked)}`);
      });
    });
  }

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  // ============ SERVICE WORKER ============
  function updateSWStatusLabel() {
    const el = document.getElementById('swStatusText');
    if (!el) return;
    if (!('serviceWorker' in navigator)) {
      el.textContent = t('swUnsupported');
    } else if (navigator.serviceWorker.controller) {
      el.textContent = `✓ ${t('swReady')}`;
    } else {
      el.textContent = t('swPending');
    }
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    // Only register on http(s)
    if (location.protocol !== 'https:' && location.protocol !== 'http:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then((reg) => {
        updateSWStatusLabel();
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'activated') updateSWStatusLabel();
          });
        });
      })
      .catch(() => { /* silently stay usable even if SW blocked */ });
  }

  // ============ WIRE EVENTS ============
  function wireEvents() {
    // Language switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        localStorage.setItem(LS_LANG, state.lang);
        renderAll();
      });
    });

    // Theme toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem(LS_THEME, state.theme);
      document.getElementById('themeIcon').textContent = state.theme === 'dark' ? '☀' : '☾';
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Date navigation
    document.getElementById('prevDayBtn').addEventListener('click', () => shiftDate(-1));
    document.getElementById('nextDayBtn').addEventListener('click', () => shiftDate(1));
    document.getElementById('todayBtn').addEventListener('click', () => {
      const td = getTodayLocal();
      setDate(td.year, td.month, td.day);
    });
    document.getElementById('datePickerInput').addEventListener('change', (e) => {
      const val = e.target.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
      const [y, m, d] = val.split('-').map(Number);
      setDate(y, m - 1, d);
    });

    // Dashboard quick actions
    document.getElementById('dashQuickNoteBtn').addEventListener('click', () => {
      const p = state.cachedPanchang;
      const tithiLbl = `${N.paksha[state.lang][p.tithi.paksha]} ${getTithiDisplay(p.tithi.idx)}`;
      openNoteEditorFor(isoDate(p.date), 'reminder', tithiLbl, '');
      switchTab('notes');
    });
    document.getElementById('dashQuickShareBtn').addEventListener('click', () => switchTab('share'));
    document.getElementById('dashQuickSankalpaBtn').addEventListener('click', () => switchTab('sankalpa'));

    // Muhurta search & radar filter
    document.getElementById('guideSearchInput').addEventListener('input', (e) => {
      state.guideQuery = e.target.value;
      renderMuhurtaTab();
    });
    document.querySelectorAll('[data-radar-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.radarFilter = btn.dataset.radarFilter;
        document.querySelectorAll('[data-radar-filter]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.radarFilter === state.radarFilter ? 'true' : 'false');
        });
        renderMuhurtaTab();
      });
    });

    // Sankalpa controls
    document.getElementById('sankModeDetailed').addEventListener('click', () => {
      state.sankalpa.mode = 'detailed'; saveSankalpaPrefs(); renderSankalpa();
    });
    document.getElementById('sankModeShort').addEventListener('click', () => {
      state.sankalpa.mode = 'short'; saveSankalpaPrefs(); renderSankalpa();
    });
    document.getElementById('convPurnimanta').addEventListener('click', () => {
      state.convention = 'purnimanta'; localStorage.setItem(LS_CONV, 'purnimanta'); renderSankalpa();
    });
    document.getElementById('convAmanta').addEventListener('click', () => {
      state.convention = 'amanta'; localStorage.setItem(LS_CONV, 'amanta'); renderSankalpa();
    });
    ['sankPurpose', 'sankCustomPurpose', 'sankKshetra', 'sankGotra', 'sankName', 'sankSuffix'].forEach((id) => {
      const el = document.getElementById(id);
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state.sankalpa.purpose = document.getElementById('sankPurpose').value;
        state.sankalpa.customPurpose = document.getElementById('sankCustomPurpose').value;
        state.sankalpa.kshetra = document.getElementById('sankKshetra').value;
        state.sankalpa.gotra = document.getElementById('sankGotra').value;
        state.sankalpa.name = document.getElementById('sankName').value;
        state.sankalpa.suffix = document.getElementById('sankSuffix').value;
        saveSankalpaPrefs();
        renderSankalpa();
      });
    });

    document.getElementById('copySankalpaBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      try {
        await navigator.clipboard.writeText(txt);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(t('copiedToast'));
    });

    document.getElementById('saveSankalpaNoteBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      await DB.saveNote({
        date: isoDate(state.date),
        tag: 'sankalpa',
        title: `${t('tabSankalpa')} — ${formatGregDate(state.date)}`,
        body: txt
      });
      showToast(t('noteSavedToast'));
      if (state.tab === 'notes') renderNotesList();
    });

    document.getElementById('shareSankalpaBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      if (navigator.share) {
        try {
          await navigator.share({ title: t('appTitle'), text: txt });
          return;
        } catch (_) { /* user cancelled or fallback */ }
      }
      try { await navigator.clipboard.writeText(txt); showToast(t('copiedToast')); } catch (_) {}
    });

    // Share Card controls
    document.getElementById('cardStyleParchment').addEventListener('click', () => { state.cardTheme = 'parchment'; renderShareCard(); });
    document.getElementById('cardStyleNight').addEventListener('click', () => { state.cardTheme = 'night'; renderShareCard(); });
    document.getElementById('cardFormatPortrait').addEventListener('click', () => { state.cardFormat = 'portrait'; renderShareCard(); });
    document.getElementById('cardFormatSquare').addEventListener('click', () => { state.cardFormat = 'square'; renderShareCard(); });

    document.getElementById('downloadCardBtn').addEventListener('click', async () => {
      await renderShareCard();
      const ok = await SC.downloadCanvasPNG(document.getElementById('shareCanvas'), isoDate(state.date));
      if (ok) showToast(t('pngDownloaded'));
    });

    document.getElementById('nativeShareCardBtn').addEventListener('click', async () => {
      await renderShareCard();
      const canvas = document.getElementById('shareCanvas');
      const blob = await SC.canvasToBlob(canvas);
      if (blob && navigator.canShare) {
        const file = new File([blob], `shri-panchangam-${isoDate(state.date)}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: t('appTitle'),
              text: `${t('appTitle')} — ${formatGregDate(state.date)}\n${SC.LIVE_URL}`,
              files: [file]
            });
            return;
          } catch (_) { /* cancelled or fallback */ }
        }
      }
      await SC.downloadCanvasPNG(canvas, isoDate(state.date));
      showToast(t('pngDownloaded'));
    });

    document.getElementById('copyCardImgBtn').addEventListener('click', async () => {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        showToast(t('copyImgUnsupported'));
        return;
      }
      await renderShareCard();
      const blob = await SC.canvasToBlob(document.getElementById('shareCanvas'));
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast(t('imageCopied'));
      } catch (_) {
        showToast(t('copyImgUnsupported'));
      }
    });

    // Notes CRUD
    document.getElementById('noteForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.saveNote({
        id: state.editingNoteId || undefined,
        date: document.getElementById('noteDateInput').value || isoDate(state.date),
        tag: document.getElementById('noteTagInput').value,
        title: document.getElementById('noteTitleInput').value,
        body: document.getElementById('noteBodyInput').value
      });
      resetNoteForm();
      showToast(t('noteSavedToast'));
      renderNotesList();
    });
    document.getElementById('cancelNoteEditBtn').addEventListener('click', resetNoteForm);

    document.getElementById('exportJsonBtn').addEventListener('click', async () => {
      await DB.exportBackup({
        lang: state.lang,
        theme: state.theme,
        city: state.city,
        convention: state.convention,
        sankalpa: state.sankalpa
      });
      showToast(t('exportSuccess'));
    });

    document.getElementById('importJsonBtn').addEventListener('click', () => {
      document.getElementById('importJsonInput').click();
    });

    document.getElementById('importJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const res = await DB.importBackup(text);
        if (res.preferences && res.preferences.sankalpa) {
          state.sankalpa = Object.assign(state.sankalpa, res.preferences.sankalpa);
          saveSankalpaPrefs();
        }
        showToast(`${t('importSuccess')} ${locNum(res.added)}`);
        renderNotesList();
      } catch (_) {
        showToast(t('importError'));
      }
    });

    document.getElementById('clearAllNotesBtn').addEventListener('click', async () => {
      if (!confirm(t('confirmClearAll'))) return;
      await DB.clearAllNotes();
      resetNoteForm();
      renderNotesList();
    });

    // Install PWA button
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      document.getElementById('installPwaBtn').hidden = false;
    });
    document.getElementById('installPwaBtn').addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      document.getElementById('installPwaBtn').hidden = true;
    });

    // City modal
    document.getElementById('openCityBtn').addEventListener('click', () => {
      document.getElementById('customCityNameInput').value = state.city.custom ? state.city.label : '';
      document.getElementById('customLatInput').value = state.city.lat;
      document.getElementById('customLonInput').value = state.city.lon;
      document.getElementById('customTzInput').value = state.city.tz;
      renderCityGrid('');
      openModal('cityModal');
    });
    document.getElementById('closeCityModalBtn').addEventListener('click', () => closeModal('cityModal'));
    document.getElementById('cityTabPresets').addEventListener('click', () => {
      document.getElementById('cityTabPresets').setAttribute('aria-pressed', 'true');
      document.getElementById('cityTabCustom').setAttribute('aria-pressed', 'false');
      document.getElementById('cityPresetsPane').hidden = false;
      document.getElementById('cityCustomPane').hidden = true;
    });
    document.getElementById('cityTabCustom').addEventListener('click', () => {
      document.getElementById('cityTabPresets').setAttribute('aria-pressed', 'false');
      document.getElementById('cityTabCustom').setAttribute('aria-pressed', 'true');
      document.getElementById('cityPresetsPane').hidden = true;
      document.getElementById('cityCustomPane').hidden = false;
    });
    document.getElementById('citySearchInput').addEventListener('input', (e) => renderCityGrid(e.target.value));
    document.getElementById('cityCustomPane').addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('customCityNameInput').value.trim();
      const lat = parseFloat(document.getElementById('customLatInput').value);
      const lon = parseFloat(document.getElementById('customLonInput').value);
      const tz = parseFloat(document.getElementById('customTzInput').value);
      if (!label || Number.isNaN(lat) || lat < -66.5 || lat > 66.5 || Number.isNaN(lon) || lon < -180 || lon > 180 || Number.isNaN(tz)) {
        showToast(t('invalidCoords'));
        return;
      }
      state.city = { id: 'custom', custom: true, label, lat, lon, tz, kshetra: label };
      localStorage.setItem(LS_CITY, JSON.stringify(state.city));
      closeModal('cityModal');
      renderAll();
      showToast(`${t('cityUpdated')} ${label}`);
    });

    // About modal
    document.getElementById('aboutBtn').addEventListener('click', () => openModal('aboutModal'));
    document.getElementById('closeAboutModalBtn').addEventListener('click', () => closeModal('aboutModal'));
    document.getElementById('aboutCloseOkBtn').addEventListener('click', () => closeModal('aboutModal'));

    // Close modals on backdrop click or Escape
    ['cityModal', 'aboutModal'].forEach((id) => {
      document.getElementById(id).addEventListener('click', (e) => {
        if (e.target.id === id) closeModal(id);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('cityModal');
        closeModal('aboutModal');
      }
    });

    // 12h / 24h time format toggle
    const f12 = document.getElementById('fmt12Btn');
    const f24 = document.getElementById('fmt24Btn');
    if (f12) {
      f12.addEventListener('click', () => {
        state.use24h = false;
        localStorage.setItem(LS_TIMEFMT, '12');
        renderAll();
      });
    }
    if (f24) {
      f24.addEventListener('click', () => {
        state.use24h = true;
        localStorage.setItem(LS_TIMEFMT, '24');
        renderAll();
      });
    }

    // Refresh "NOW" Choghadiya highlight & live Tithi progress every minute
    setInterval(() => {
      if (state.tab === 'dashboard' && isViewingToday()) {
        renderDashboard();
      }
    }, 60000);

    // Shri Sarvam parent postMessage sync (theme & language)
    window.addEventListener('message', (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object') return;
      let changed = false;
      if (data.lang === 'hi' || data.lang === 'en' || data.lang === 'sa') {
        state.lang = data.lang;
        localStorage.setItem(LS_LANG, state.lang);
        changed = true;
      }
      if (data.theme === 'light' || data.theme === 'dark') {
        state.theme = data.theme;
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem(LS_THEME, state.theme);
        changed = true;
      }
      if (changed) renderAll();
    });
  }

  // Shared context for modular extensions (panchang-upgrades-ui.js & sadhana-ui.js)
  window.SP.AppContext = {
    getState: () => state,
    getTodayLocal,
    isViewingToday,
    setDate,
    switchTab,
    renderAll,
    renderMuhurta: renderMuhurtaTab,
    showToast
  };

  function handleDeepLinkHash(rawHash) {
    const h = String(rawHash || '').replace('#', '').toLowerCase();
    if (!h) return;
    if (['dashboard', 'sadhana', 'muhurta', 'sankalpa', 'share', 'notes'].includes(h)) {
      switchTab(h);
    } else if (h === 'kshaur' || h === 'grahan' || h === 'weather') {
      switchTab('dashboard');
      setTimeout(() => {
        const el = document.getElementById(`${h}Section`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (h === 'reminders') {
      switchTab('muhurta');
      setTimeout(() => {
        const el = document.getElementById('remindersSection');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  // ============ INIT ============
  document.addEventListener('DOMContentLoaded', () => {
    wireEvents();
    document.getElementById('noteDateInput').value = isoDate(state.date);
    renderAll();
    handleDeepLinkHash(location.hash);
    window.addEventListener('hashchange', () => handleDeepLinkHash(location.hash));
    if (window.SP.Reminders) {
      window.SP.Reminders.checkAndNotifyToday(
        window.SP.Reminders.loadSettings(),
        getTodayLocal(), state.city, state.lang, state.convention
      );
    }
    if (window.SP.UpgradesUI && window.SP.Weather && window.SP.Weather.isEnabled()) {
      window.SP.UpgradesUI.refreshEnvData(false);
    }
    registerSW();
  });
})();
