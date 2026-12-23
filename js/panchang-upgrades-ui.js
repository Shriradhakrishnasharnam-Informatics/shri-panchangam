/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Modular UI for Panchangam Upgrades
 *   - Kshaur Karma Shastric Decision Card + 9th-day log + 30-day preview
 *   - Surya & Chandra Grahan (2025–2035) section + 7-day dashboard banner
 *   - Vrat & Parva Reminder Settings (.ics export + Notifications + In-app banner)
 *   - Opt-In Live Weather, Rain, Storm & Earthquake Alerts (Open-Meteo + USGS)
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function ctx() {
    return global.SP.AppContext;
  }

  function UT(key) {
    const lang = ctx().getState().lang;
    const pack = global.SP.SadhanaData.UPGRADES_I18N[lang] || global.SP.SadhanaData.UPGRADES_I18N.hi;
    return pack[key] !== undefined ? pack[key] : (global.SP.SadhanaData.UPGRADES_I18N.en[key] || key);
  }

  function T(key) {
    const lang = ctx().getState().lang;
    return global.SP.Data.I18N[lang][key] || global.SP.Data.I18N.en[key] || key;
  }

  function locNum(v) {
    const lang = ctx().getState().lang;
    return lang === 'en' ? String(v) : global.SP.Data.toDevaNum(v);
  }

  function fmtDateTime(ms) {
    const st = ctx().getState();
    const lang = st.lang;
    const shortM = global.SP.Data.NAMES.gregMonthsShort[lang];
    const devaFn = lang === 'en' ? null : global.SP.Data.toDevaNum;
    return global.SP.Astronomy.formatDateTimeInTZ(ms, st.city.tz, st.use24h, shortM, devaFn);
  }

  function fmtTime(ms) {
    const st = ctx().getState();
    return global.SP.Astronomy.formatTimeInTZ(ms, st.city.tz, st.use24h);
  }

  function reasonLabel(code) {
    const lang = ctx().getState().lang;
    const u = global.SP.SadhanaData.UPGRADES_I18N[lang];
    if (u && u[code]) return u[code];
    const r = global.SP.Data.REASON_TEXT[code];
    if (r && r[lang]) return r[lang];
    return code;
  }

  function isoOf(d) {
    return `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
  }

  function formatGregDate(d) {
    const lang = ctx().getState().lang;
    return `${locNum(d.day)} ${global.SP.Data.NAMES.gregMonths[lang][d.month]} ${locNum(d.year)}`;
  }

  function eclipseTypeLabel(type) {
    if (type === 'total') return UT('typeTotal');
    if (type === 'annular') return UT('typeAnnular');
    if (type === 'partial') return UT('typePartial');
    if (type === 'penumbral') return UT('typePenumbral');
    if (type === 'hybrid') return UT('typeHybrid');
    return type;
  }

  function eclipseVisBadge(ec) {
    if (ec.localVis === 'visible') return { cls: 'verdict-avoid', icon: '●', text: UT('visIndiaYes') };
    if (ec.localVis === 'partial_edge') return { cls: 'verdict-neutral', icon: '◐', text: UT('visIndiaEdge') };
    if (ec.localVis === 'penumbral' || ec.localVis === 'penumbral_global') return { cls: 'verdict-neutral', icon: '○', text: UT('visPenumbral') };
    if (ec.localVis === 'not_visible') return { cls: 'verdict-good', icon: '✓', text: UT('visIndiaNo') };
    return { cls: 'verdict-neutral', icon: '◐', text: UT('visCheckLocal') };
  }

  // ============ 1. IN-APP UPCOMING VRAT BANNER ============
  function renderUpcomingVratBanner() {
    const el = document.getElementById('vratAlertBanner');
    if (!el || !global.SP.Reminders) return;
    const st = ctx().getState();
    const settings = global.SP.Reminders.loadSettings();
    const today = ctx().getTodayLocal();
    const upcoming = global.SP.Reminders.getUpcomingEnabledEvents(settings, today, st.city, st.lang, st.convention, 2);
    if (upcoming.length === 0) {
      el.hidden = true;
      return;
    }
    const itemsHtml = upcoming.map((ev) => {
      const when = ev.daysFromStart === 0 ? T('todayLabel') : T('tomorrowLabel');
      return `<span class="banner-chip"><strong>${esc(when)}:</strong> ${esc(ev.title)}</span>`;
    }).join(' ');
    el.innerHTML = `
      <span aria-hidden="true">🔔</span>
      <div class="banner-body">
        <strong>${esc(UT('remUpcomingBannerTitle'))}</strong> ${itemsHtml}
      </div>
      <button type="button" class="btn btn-sm" id="bannerOpenRemBtn">${esc(T('editNoteBtn').replace(/संपादित करें|Edit|सम्पाद्यताम्/, UT('remindersTitle').split(' ')[0]))}</button>
    `;
    el.hidden = false;
    const openBtn = document.getElementById('bannerOpenRemBtn');
    if (openBtn) {
      openBtn.textContent = st.lang === 'en' ? 'Settings' : (st.lang === 'sa' ? 'विन्यासः' : 'सेटिंग्स');
      openBtn.onclick = () => {
        ctx().switchTab('muhurta');
        setTimeout(() => {
          const sec = document.getElementById('remindersSection');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      };
    }
  }

  // ============ 2. 7-DAY GRAHAN BANNER ON DASHBOARD ============
  function renderGrahanBanner() {
    const el = document.getElementById('grahanAlertBanner');
    if (!el || !global.SP.Grahan) return;
    const st = ctx().getState();
    const ec = global.SP.Grahan.getRecentOrActiveEclipse(Date.now(), st.city.lat, st.city.lon, 7);
    if (!ec) {
      el.hidden = true;
      return;
    }
    const kindTxt = ec.kind === 'solar' ? UT('suryaGrahan') : UT('chandraGrahan');
    const vis = eclipseVisBadge(ec);
    el.innerHTML = `
      <span aria-hidden="true">${ec.kind === 'solar' ? '◉' : '◐'}</span>
      <div class="banner-body">
        <strong>${esc(UT('grahanBannerPrefix'))}</strong>
        ${esc(kindTxt)} (${esc(eclipseTypeLabel(ec.type))}) — ${esc(fmtDateTime(ec.maxMs))} • <strong>${esc(vis.text)}</strong>
      </div>
      <button type="button" class="btn btn-sm" id="bannerOpenGrahanBtn">${st.lang === 'en' ? 'Details' : (st.lang === 'sa' ? 'विवरणम्' : 'विवरण')}</button>
    `;
    el.hidden = false;
    const btn = document.getElementById('bannerOpenGrahanBtn');
    if (btn) {
      btn.onclick = () => {
        ctx().switchTab('dashboard');
        setTimeout(() => {
          const sec = document.getElementById('grahanSection');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      };
    }
  }

  // ============ 3. KSHAUR KARMA DEDICATED CARD + 30-DAY PREVIEW ============
  function renderKshaurCard() {
    const wrap = document.getElementById('kshaurDashboardCard');
    if (!wrap) return;
    const st = ctx().getState();
    const p = st.cachedPanchang;
    const A = global.SP.Astronomy;
    const lastIso = global.SP.SadhanaDB ? global.SP.SadhanaDB.getLastKshaurDate() : '';
    const isToday = ctx().isViewingToday();
    const ev = A.evaluateKshaurKarma(p, {
      lastKshaurDate: lastIso,
      nowMs: isToday ? Date.now() : undefined
    });

    let badgeCls = 'verdict-avoid';
    let badgeIcon = '✕';
    let badgeText = UT('kshaurProhibitedBadge');
    if (ev.dayAllowed && !ev.timeWarnings.length) {
      badgeCls = 'verdict-good';
      badgeIcon = '✓';
      badgeText = UT('kshaurAllowedBadge');
    } else if (ev.dayAllowed && ev.timeWarnings.length) {
      badgeCls = 'verdict-neutral';
      badgeIcon = '◐';
      badgeText = UT('kshaurTimeCaution');
    }

    const reasonItems = [
      ...ev.dayReasons.map((r) => `<li class="kr-bad">✕ ${esc(reasonLabel(r.code))}</li>`),
      ...ev.timeWarnings.map((r) => `<li class="kr-warn">▲ ${esc(reasonLabel(r.code))}</li>`),
      ...ev.passedReasons.map((r) => `<li class="kr-good">✓ ${esc(reasonLabel(r.code))}</li>`)
    ].join('');

    let lastTxt = UT('kshaurNoneLogged');
    if (lastIso) {
      const diff = A.civilDayDiff(p.date, A.parseIsoDate(lastIso));
      if (diff === 0) lastTxt = `${lastIso} (${UT('kshaurTodayLogged')})`;
      else if (diff !== null) lastTxt = `${lastIso} (${locNum(diff)} ${UT('kshaurDaysAgo')})`;
      else lastTxt = lastIso;
    }

    // 30-day preview
    const nextDays = A.getNextAuspiciousKshaurDays(
      p.date.year, p.date.month, p.date.day,
      st.city.lat, st.city.lon, st.city.tz,
      lastIso, 30
    );
    const nextHtml = nextDays.length === 0
      ? `<div class="empty-state">${esc(UT('kshaurNoNext30'))}</div>`
      : `<div class="kshaur-next-grid">
          ${nextDays.map((item) => {
            const dIso = isoOf(item.date);
            const rel = item.daysFromStart === 0 ? T('todayLabel') : (item.daysFromStart === 1 ? T('tomorrowLabel') : `${locNum(item.daysFromStart)} ${T('daysAway')}`);
            const tName = item.tithiIdx === 29 ? global.SP.Data.NAMES.amavasya[st.lang] : global.SP.Data.NAMES.tithi15[st.lang][item.tithiIdx % 15];
            return `
              <button type="button" class="kshaur-day-chip" data-jump-kshaur="${dIso}">
                <strong>✓ ${esc(global.SP.Data.NAMES.vara[st.lang][item.weekday])}, ${esc(formatGregDate(item.date))}</strong>
                <span>${esc(rel)} • ${esc(tName)} • ${esc(fmtTime(item.daytimeWindow.startMs))}–${esc(fmtTime(item.daytimeWindow.endMs))}</span>
              </button>
            `;
          }).join('')}
        </div>`;

    wrap.innerHTML = `
      <div class="card-panel kshaur-card ${ev.dayAllowed ? 'kshaur-ok' : 'kshaur-no'}">
        <div class="guide-head">
          <div>
            <h4>✂ ${esc(UT('kshaurCardTitle'))}</h4>
            <p class="section-sub">${esc(UT('sandhyaMorning'))}: ${fmtTime(p.sandhya.morning.startMs)}–${fmtTime(p.sandhya.morning.endMs)} • ${esc(UT('sandhyaEvening'))}: ${fmtTime(p.sandhya.evening.startMs)}–${fmtTime(p.sandhya.evening.endMs)}</p>
          </div>
          <span class="verdict-badge ${badgeCls}">${badgeIcon} ${esc(badgeText)}</span>
        </div>

        <ul class="kshaur-reasons-list">${reasonItems}</ul>

        <div class="kshaur-log-row">
          <div class="kshaur-log-meta">
            <strong>${esc(UT('kshaurLastLogged'))}</strong> <span>${esc(lastTxt)}</span>
          </div>
          <div class="kshaur-log-btns">
            <button type="button" class="btn btn-primary btn-sm" id="logKshaurTodayBtn">✓ ${esc(UT('kshaurLogBtn'))}</button>
            ${lastIso ? `<button type="button" class="btn btn-sm" id="clearKshaurLogBtn">${esc(UT('kshaurClearLogBtn'))}</button>` : ''}
          </div>
        </div>

        <p class="section-sub" style="margin-top:8px">${esc(UT('kshaurRuleSummary'))}</p>

        <div class="kshaur-next-wrap">
          <h5>${esc(UT('kshaurNext30Title'))} <small>(${esc(UT('kshaurDaytimeOnly'))})</small></h5>
          ${nextHtml}
        </div>
      </div>
    `;

    const logBtn = document.getElementById('logKshaurTodayBtn');
    if (logBtn) {
      logBtn.onclick = async () => {
        const td = ctx().getTodayLocal();
        await global.SP.SadhanaDB.setLastKshaurDate(isoOf(td));
        ctx().showToast(UT('kshaurLoggedToast'));
        renderKshaurCard();
        if (st.tab === 'muhurta') ctx().renderMuhurta();
      };
    }
    const clearBtn = document.getElementById('clearKshaurLogBtn');
    if (clearBtn) {
      clearBtn.onclick = async () => {
        await global.SP.SadhanaDB.setLastKshaurDate('');
        renderKshaurCard();
        if (st.tab === 'muhurta') ctx().renderMuhurta();
      };
    }
    wrap.querySelectorAll('[data-jump-kshaur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [y, m, d] = btn.dataset.jumpKshaur.split('-').map(Number);
        ctx().setDate(y, m - 1, d);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // ============ 4. SURYA & CHANDRA GRAHAN SECTION ============
  function renderGrahanSection() {
    const wrap = document.getElementById('grahanContainer');
    if (!wrap || !global.SP.Grahan) return;
    const st = ctx().getState();
    const list = global.SP.Grahan.getUpcomingEclipses(Date.now(), st.city.lat, st.city.lon, 10);

    wrap.innerHTML = `
      <div class="grahan-grid">
        ${list.map((ec) => {
          const isSolar = ec.kind === 'solar';
          const vis = eclipseVisBadge(ec);
          const sutakNote = ec.sutakApplies
            ? `${esc(fmtDateTime(ec.sutakStartMs))} → ${esc(fmtDateTime(ec.sutakEndMs))} (${esc(isSolar ? UT('sutakSolarNote') : UT('sutakLunarNote'))})`
            : esc(UT('sutakNotApplicable'));
          return `
            <article class="card-panel grahan-card">
              <div class="guide-head">
                <h4>${isSolar ? '◉' : '◐'} ${esc(isSolar ? UT('suryaGrahan') : UT('chandraGrahan'))} • ${esc(eclipseTypeLabel(ec.type))}</h4>
                <span class="verdict-badge ${vis.cls}">${vis.icon} ${esc(vis.text)}</span>
              </div>
              <div class="grahan-times">
                <div><span>${esc(UT('sparshaLabel'))}:</span> <strong>${esc(fmtDateTime(ec.sparshaMs))}</strong></div>
                <div><span>${esc(UT('madhyaLabel'))}:</span> <strong>${esc(fmtDateTime(ec.maxMs))}</strong></div>
                <div><span>${esc(UT('mokshaLabel'))}:</span> <strong>${esc(fmtDateTime(ec.mokshaMs))}</strong></div>
              </div>
              <div class="grahan-sutak ${ec.sutakApplies ? 'sutak-active' : 'sutak-none'}">
                <strong>${esc(UT('sutakLabel'))}:</strong> ${sutakNote}
              </div>
            </article>
          `;
        }).join('')}
      </div>
      <p class="section-sub" style="margin-top:10px">${esc(UT('grahanSourceNote'))}</p>
    `;
  }

  // ============ 5. VRAT & PARVA REMINDERS PANEL ============
  function renderRemindersPanel() {
    const wrap = document.getElementById('remindersContainer');
    if (!wrap || !global.SP.Reminders) return;
    const st = ctx().getState();
    const R = global.SP.Reminders;
    const settings = R.loadSettings();
    const perm = R.notificationSupport();
    const permLabel = perm === 'granted' ? UT('notifGranted') : (perm === 'denied' ? UT('notifDenied') : (perm === 'unsupported' ? UT('notifUnsupported') : UT('notifDefault')));

    const typeItems = [
      ['ekadashi', UT('remTypeEkadashi')],
      ['purnima', UT('remTypePurnima')],
      ['amavasya', UT('remTypeAmavasya')],
      ['pradosh', UT('remTypePradosh')],
      ['ashtami', UT('remTypeAshtami')],
      ['chaturdashi', UT('remTypeChaturdashi')],
      ['sankashti', UT('remTypeSankashti')],
      ['vinayaka', UT('remTypeVinayaka')],
      ['sankranti', UT('remTypeSankranti')],
      ['grahan', UT('remTypeGrahan')]
    ];

    const weekDays = global.SP.Data.NAMES.vara[st.lang];

    wrap.innerHTML = `
      <div class="card-panel">
        <div class="field">
          <label>${esc(UT('remTypesLabel'))}</label>
          <div class="rem-toggle-grid">
            ${typeItems.map(([k, lbl]) => `
              <label class="rem-check">
                <input type="checkbox" data-rem-type="${k}" ${settings.types[k] ? 'checked' : ''}>
                <span>${esc(lbl)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="field" style="margin-top:14px">
          <label>${esc(UT('remWeeklyLabel'))}</label>
          <div class="rem-week-grid">
            ${weekDays.map((lbl, idx) => `
              <label class="rem-check">
                <input type="checkbox" data-rem-week="${idx}" ${settings.weeklyVrats[idx] ? 'checked' : ''}>
                <span>${esc(lbl)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="row-3" style="margin-top:14px">
          <div class="field">
            <label for="remLeadSel">${esc(UT('remLeadLabel'))}</label>
            <select id="remLeadSel" class="select-input">
              <option value="eve" ${settings.leadMode === 'eve' ? 'selected' : ''}>${esc(UT('leadEve'))}</option>
              <option value="morning" ${settings.leadMode === 'morning' ? 'selected' : ''}>${esc(UT('leadMorning'))}</option>
              <option value="both" ${settings.leadMode === 'both' ? 'selected' : ''}>${esc(UT('leadBoth'))}</option>
            </select>
          </div>
          <div class="field">
            <label for="remEveHour">${esc(UT('eveHourLabel'))}</label>
            <input type="number" id="remEveHour" class="text-input" min="12" max="23" value="${settings.eveHour}">
          </div>
          <div class="field">
            <label for="remMorningHour">${esc(UT('morningHourLabel'))}</label>
            <input type="number" id="remMorningHour" class="text-input" min="3" max="11" value="${settings.morningHour}">
          </div>
        </div>

        <div class="custom-vrat-box">
          <h5>${esc(UT('remCustomTitle'))}</h5>
          <div class="custom-vrat-form">
            <input type="text" id="customVratTitle" class="text-input" placeholder="${esc(UT('remCustomNamePlaceholder'))}">
            <input type="date" id="customVratDate" class="date-input" value="${isoOf(st.date)}">
            <label class="rem-check">
              <input type="checkbox" id="customVratYearly" checked>
              <span>${esc(UT('remRepeatYearly'))}</span>
            </label>
            <button type="button" class="btn btn-primary btn-sm" id="addCustomVratBtn">+ ${esc(UT('remAddCustomBtn'))}</button>
          </div>
          ${settings.customVrats.length > 0 ? `
            <div class="custom-vrat-list">
              ${settings.customVrats.map((cv) => `
                <div class="custom-vrat-item">
                  <span><strong>${esc(cv.title)}</strong> • ${esc(cv.date)} ${cv.repeatYearly ? '↻' : ''}</span>
                  <button type="button" class="btn btn-sm btn-danger" data-del-cv="${esc(cv.id)}">✕</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="rem-actions-row">
          <div class="field" style="min-width:160px">
            <label for="remExportMonths">${esc(UT('exportRangeLabel'))}</label>
            <select id="remExportMonths" class="select-input">
              <option value="6" ${Number(settings.exportMonths) === 6 ? 'selected' : ''}>${esc(UT('months6'))}</option>
              <option value="12" ${Number(settings.exportMonths) !== 6 ? 'selected' : ''}>${esc(UT('months12'))}</option>
            </select>
          </div>
          <button type="button" class="btn btn-primary" id="exportIcsBtn">📅 ${esc(UT('exportIcsBtn'))}</button>
          <button type="button" class="btn" id="enableNotifBtn">🔔 ${esc(UT('enableNotifBtn'))}</button>
          <button type="button" class="btn" id="testNotifBtn">${esc(UT('testNotifBtn'))}</button>
          <span class="status-tag">${esc(permLabel)}</span>
        </div>
      </div>
    `;

    // Wire events
    wrap.querySelectorAll('[data-rem-type]').forEach((chk) => {
      chk.addEventListener('change', () => {
        settings.types[chk.dataset.remType] = chk.checked;
        R.saveSettings(settings);
        renderUpcomingVratBanner();
      });
    });
    wrap.querySelectorAll('[data-rem-week]').forEach((chk) => {
      chk.addEventListener('change', () => {
        settings.weeklyVrats[Number(chk.dataset.remWeek)] = chk.checked;
        R.saveSettings(settings);
        renderUpcomingVratBanner();
      });
    });
    document.getElementById('remLeadSel').addEventListener('change', (e) => {
      settings.leadMode = e.target.value; R.saveSettings(settings);
    });
    document.getElementById('remEveHour').addEventListener('change', (e) => {
      settings.eveHour = Math.max(12, Math.min(23, Number(e.target.value) || 19)); R.saveSettings(settings);
    });
    document.getElementById('remMorningHour').addEventListener('change', (e) => {
      settings.morningHour = Math.max(3, Math.min(11, Number(e.target.value) || 6)); R.saveSettings(settings);
    });
    document.getElementById('remExportMonths').addEventListener('change', (e) => {
      settings.exportMonths = Number(e.target.value) === 6 ? 6 : 12; R.saveSettings(settings);
    });
    document.getElementById('addCustomVratBtn').addEventListener('click', () => {
      const title = document.getElementById('customVratTitle').value.trim();
      const date = document.getElementById('customVratDate').value;
      const repeatYearly = document.getElementById('customVratYearly').checked;
      if (!title || !date) return;
      settings.customVrats.push({ id: 'cv_' + Date.now().toString(36), title, date, repeatYearly });
      R.saveSettings(settings);
      renderRemindersPanel();
      renderUpcomingVratBanner();
    });
    wrap.querySelectorAll('[data-del-cv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        settings.customVrats = settings.customVrats.filter((c) => c.id !== btn.dataset.delCv);
        R.saveSettings(settings);
        renderRemindersPanel();
        renderUpcomingVratBanner();
      });
    });
    document.getElementById('exportIcsBtn').addEventListener('click', () => {
      const count = R.downloadICS(settings, ctx().getTodayLocal(), st.city, st.lang, st.convention);
      ctx().showToast(`${UT('icsExportedToast')} ${locNum(count)}`);
    });
    document.getElementById('enableNotifBtn').addEventListener('click', async () => {
      const res = await R.requestNotificationPermission();
      settings.notificationsEnabled = (res === 'granted');
      R.saveSettings(settings);
      renderRemindersPanel();
    });
    document.getElementById('testNotifBtn').addEventListener('click', async () => {
      let ok = await R.sendNotification('Shri Panchangam', UT('testNotifSent'));
      if (!ok) {
        const permRes = await R.requestNotificationPermission();
        if (permRes === 'granted') {
          settings.notificationsEnabled = true;
          R.saveSettings(settings);
          ok = await R.sendNotification('Shri Panchangam', UT('testNotifSent'));
        }
      }
      ctx().showToast(ok ? UT('testNotifSent') : UT('notifDenied'));
      renderRemindersPanel();
    });
  }

  // ============ 6. LIVE WEATHER, RAIN, STORM & EARTHQUAKE ALERTS ============
  let envLoading = false;

  async function refreshEnvData(force) {
    const W = global.SP.Weather;
    if (!W || !W.isEnabled()) {
      renderWeatherCard();
      return;
    }
    if (envLoading) return;
    const st = ctx().getState();
    const cache = W.loadCache();
    const sameCity = cache && Math.abs((cache.lat || 0) - st.city.lat) < 0.05 && Math.abs((cache.lon || 0) - st.city.lon) < 0.05 && cache.radiusKm === W.getRadiusKm();
    const fresh = sameCity && cache.updatedAt && (Date.now() - cache.updatedAt < 15 * 60000);
    if (!force && fresh) {
      renderWeatherCard();
      return;
    }
    envLoading = true;
    renderWeatherCard();
    try {
      await W.fetchWeatherAndQuakes(st.city.lat, st.city.lon, W.getRadiusKm());
    } catch (_) {
      // Never throw offline
    } finally {
      envLoading = false;
      renderWeatherCard();
    }
  }

  function renderWeatherCard() {
    const wrap = document.getElementById('weatherContainer');
    if (!wrap || !global.SP.Weather) return;
    const W = global.SP.Weather;
    const st = ctx().getState();
    const enabled = W.isEnabled();
    const radius = W.getRadiusKm();
    const cache = W.loadCache();

    const headerHtml = `
      <div class="env-head-controls">
        <button type="button" class="btn ${enabled ? 'btn-primary' : ''} btn-sm" id="toggleEnvFeedBtn" aria-pressed="${enabled ? 'true' : 'false'}">
          ${enabled ? '● ' + esc(UT('envToggleOn')) : '○ ' + esc(UT('envToggleOff'))}
        </button>
        ${enabled ? `
          <label class="env-radius-lbl">
            <span>${esc(UT('envRadiusLabel'))}:</span>
            <select id="envRadiusSel" class="select-input" style="width:auto;min-height:36px;padding:4px 8px">
              <option value="500" ${radius === 500 ? 'selected' : ''}>500 km</option>
              <option value="1200" ${radius === 1200 ? 'selected' : ''}>1200 km</option>
              <option value="2000" ${radius === 2000 ? 'selected' : ''}>2000 km</option>
            </select>
          </label>
          <button type="button" class="btn btn-sm" id="refreshEnvBtn">↻ ${esc(UT('envRefreshBtn'))}</button>
        ` : ''}
      </div>
    `;

    if (!enabled) {
      wrap.innerHTML = `
        <div class="card-panel">
          ${headerHtml}
          <p class="section-sub" style="margin-top:12px">${esc(UT('envDisabledMsg'))}</p>
        </div>
      `;
      document.getElementById('toggleEnvFeedBtn').onclick = () => {
        W.setEnabled(true);
        refreshEnvData(true);
      };
      return;
    }

    let bodyHtml = '';
    if (envLoading) {
      bodyHtml += `<p class="section-sub" style="margin-top:10px">⏳ ${esc(UT('envLoading'))}</p>`;
    }
    if (cache && (cache.offline || cache.weatherError || cache.quakeError)) {
      bodyHtml += `<div class="alert-banner" style="margin-top:10px"><span>▲</span><span>${esc(UT('envOfflineNote'))}</span></div>`;
    }
    if (cache && cache.updatedAt) {
      bodyHtml += `<p class="section-sub" style="margin-top:8px">${esc(UT('envLastUpdated'))} ${esc(fmtDateTime(cache.updatedAt))}</p>`;
    }

    if (cache && cache.weather && cache.weather.current) {
      const c = cache.weather.current;
      const wmo = W.describeWMO(c.weather_code, st.lang);
      const alerts = W.analyzeWeatherAlerts(cache.weather);
      const alertTextMap = {
        thunderstorm: UT('alertThunderstorm'),
        heavyRain: UT('alertHeavyRain'),
        rainLikely: UT('alertRainLikely'),
        highWind: UT('alertHighWind'),
        breezy: UT('alertBreezy')
      };

      if (alerts.length > 0) {
        bodyHtml += `<div class="env-alerts-row">
          ${alerts.map((al) => `<span class="verdict-badge ${al.level === 'high' ? 'verdict-avoid' : 'verdict-neutral'}">${al.level === 'high' ? '⚠' : '▲'} ${esc(alertTextMap[al.code] || al.code)}</span>`).join('')}
        </div>`;
      }

      bodyHtml += `
        <div class="env-metrics-grid">
          <div class="samvat-item"><span class="label">${wmo.icon} ${esc(wmo.label)}</span><span class="val">${locNum(Math.round(c.temperature_2m))}°C</span></div>
          <div class="samvat-item"><span class="label">${esc(UT('envFeels'))}</span><span class="val">${locNum(Math.round(c.apparent_temperature))}°C</span></div>
          <div class="samvat-item"><span class="label">${esc(UT('envHumidity'))}</span><span class="val">${locNum(Math.round(c.relative_humidity_2m))}%</span></div>
          <div class="samvat-item"><span class="label">${esc(UT('envRain'))}</span><span class="val">${locNum((c.precipitation || 0).toFixed(1))} mm</span></div>
          <div class="samvat-item"><span class="label">${esc(UT('envWind'))}</span><span class="val">${locNum(Math.round(c.wind_speed_10m || 0))} km/h</span></div>
          <div class="samvat-item"><span class="label">${esc(UT('envGust'))}</span><span class="val">${locNum(Math.round(c.wind_gusts_10m || 0))} km/h</span></div>
        </div>
      `;

      // 24-hour rain & storm timeline (every 2 hours for compact legibility)
      const h = cache.weather.hourly || {};
      const times = h.time || [];
      const probs = h.precipitation_probability || [];
      const rains = h.precipitation || [];
      const codes = h.weather_code || [];
      const nowIsoHour = new Date().toISOString().slice(0, 13);
      let startIdx = times.findIndex((ts) => ts >= nowIsoHour);
      if (startIdx < 0) startIdx = 0;

      const slots = [];
      for (let i = startIdx; i < Math.min(startIdx + 24, times.length); i += 2) {
        const hh = times[i].slice(11, 16);
        const prob = probs[i] || 0;
        const rain = rains[i] || 0;
        const info = W.describeWMO(codes[i], st.lang);
        const storm = codes[i] >= 95;
        slots.push(`
          <div class="rain-slot ${storm ? 'is-storm' : (prob >= 60 ? 'is-rain' : '')}">
            <span class="rs-time">${esc(hh)}</span>
            <span aria-hidden="true">${info.icon}</span>
            <div class="rs-bar-wrap"><div class="rs-bar" style="height:${Math.max(4, Math.min(100, prob))}%"></div></div>
            <span class="rs-prob">${locNum(prob)}%</span>
            <span class="rs-mm">${rain > 0 ? locNum(rain.toFixed(1)) + 'mm' : '—'}</span>
          </div>
        `);
      }
      if (slots.length) {
        bodyHtml += `
          <h5 style="margin:14px 0 8px">${esc(UT('envTimeline24'))}</h5>
          <div class="rain-timeline">${slots.join('')}</div>
        `;
      }
    }

    // Earthquake monitor (USGS)
    const quakes = (cache && Array.isArray(cache.quakes)) ? cache.quakes : [];
    const majorNearby = quakes.some((q) => q.mag >= 4.5);
    bodyHtml += `
      <h5 style="margin:16px 0 8px;display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <span>${esc(UT('envQuakeTitle'))}</span>
        ${majorNearby ? `<span class="verdict-badge verdict-avoid">⚠ ${esc(UT('envQuakeNearbyAlert'))}</span>` : ''}
      </h5>
    `;
    if (quakes.length === 0) {
      bodyHtml += `<p class="section-sub">${esc(UT('envNoQuakes'))}</p>`;
    } else {
      bodyHtml += `<div class="quake-list">
        ${quakes.slice(0, 8).map((q) => {
          const isMajor = q.mag >= 4.5;
          return `
            <div class="quake-row ${isMajor ? 'is-major' : ''}">
              <span class="quake-mag">M${q.mag.toFixed(1)}</span>
              <div class="quake-info">
                <strong>${esc(q.place)}</strong>
                <span>${esc(fmtDateTime(q.timeMs))} • ${locNum(q.distanceKm)} km${q.depthKm !== null ? ` • ↓ ${locNum(q.depthKm)} km` : ''}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>`;
    }

    wrap.innerHTML = `<div class="card-panel">${headerHtml}${bodyHtml}</div>`;

    document.getElementById('toggleEnvFeedBtn').onclick = () => {
      W.setEnabled(false);
      renderWeatherCard();
    };
    const rSel = document.getElementById('envRadiusSel');
    if (rSel) {
      rSel.onchange = (e) => {
        W.setRadiusKm(Number(e.target.value));
        refreshEnvData(true);
      };
    }
    const refBtn = document.getElementById('refreshEnvBtn');
    if (refBtn) {
      refBtn.onclick = () => refreshEnvData(true);
    }
  }

  function renderAllDashboardUpgrades() {
    renderUpcomingVratBanner();
    renderGrahanBanner();
    renderKshaurCard();
    renderGrahanSection();
    renderWeatherCard();
  }

  function renderAllMuhurtaUpgrades() {
    renderRemindersPanel();
  }

  global.SP = global.SP || {};
  global.SP.UpgradesUI = {
    renderUpcomingVratBanner,
    renderGrahanBanner,
    renderKshaurCard,
    renderGrahanSection,
    renderRemindersPanel,
    renderWeatherCard,
    refreshEnvData,
    renderAllDashboardUpgrades,
    renderAllMuhurtaUpgrades
  };
})(window);
