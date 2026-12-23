/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Customizable Vrat & Parva Reminders
 * Triple-Reliability:
 *   1. Browser / PWA Notifications API (with permission & test trigger)
 *   2. Prominent In-App Upcoming Vrat Banner (today & tomorrow)
 *   3. Standards-compliant .ics Calendar Export with VALARM triggers (6 or 12 months)
 */
(function (global) {
  'use strict';

  const LS_KEY = 'srk_panchang_reminders_v1';

  const DEFAULT_SETTINGS = {
    types: {
      ekadashi: true,
      purnima: true,
      amavasya: true,
      pradosh: true,
      ashtami: false,
      chaturdashi: false,
      sankashti: false,
      vinayaka: false,
      sankranti: true,
      grahan: true
    },
    weeklyVrats: {
      0: false, // Sun
      1: false, // Mon
      2: false, // Tue
      3: false, // Wed
      4: false, // Thu
      5: false, // Fri
      6: false  // Sat
    },
    customVrats: [], // [{ id, title, date: 'YYYY-MM-DD', repeatYearly: boolean }]
    leadMode: 'both', // 'eve' | 'morning' | 'both'
    eveHour: 19,      // 7:00 PM day before
    morningHour: 6,   // 6:00 AM same day
    exportMonths: 12, // 6 | 12
    notificationsEnabled: false,
    lastNotifiedKey: ''
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
      const parsed = JSON.parse(raw);
      return {
        ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
        ...parsed,
        types: { ...DEFAULT_SETTINGS.types, ...(parsed.types || {}) },
        weeklyVrats: { ...DEFAULT_SETTINGS.weeklyVrats, ...(parsed.weeklyVrats || {}) },
        customVrats: Array.isArray(parsed.customVrats) ? parsed.customVrats : []
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  function getEventTitle(ev, lang, convention) {
    const D = global.SP.Data;
    const N = D.NAMES;
    const T = global.SP.SadhanaData ? global.SP.SadhanaData.UPGRADES_I18N[lang] : null;
    const mIdx = convention === 'amanta' ? ev.amantaIdx : ev.purnimantaIdx;
    const masaTxt = (ev.isAdhika ? D.I18N[lang].adhikaPrefix + ' ' : '') + (N.masa[lang][mIdx] || '');
    if (ev.type === 'ekadashi') {
      return ev.isAdhika ? N.ekadashiAdhika[ev.paksha][lang] : N.ekadashiNames[ev.amantaIdx][ev.paksha][lang];
    }
    if (ev.type === 'pradosh') {
      return `${N.varaPradosh[lang][ev.weekday]} ${D.I18N[lang].pradoshSuffix}`;
    }
    if (ev.type === 'purnima') return `${masaTxt} ${D.I18N[lang].purnimaLabel}`;
    if (ev.type === 'amavasya') return `${masaTxt} ${D.I18N[lang].amavasyaLabel}`;
    if (ev.type === 'ashtami') {
      if (ev.paksha === 0) return lang === 'en' ? 'Durga Ashtami' : (lang === 'sa' ? 'दुर्गाष्टमी' : 'दुर्गा अष्टमी');
      return lang === 'en' ? 'Kalashtami' : (lang === 'sa' ? 'कालाष्टमी' : 'कालाष्टमी');
    }
    if (ev.type === 'chaturdashi') {
      return lang === 'en' ? 'Masik Shivaratri (Chaturdashi)' : (lang === 'sa' ? 'मासिकशिवरात्रिः (चतुर्दशी)' : 'मासिक शिवरात्रि (चतुर्दशी)');
    }
    if (ev.type === 'sankashti') {
      return lang === 'en' ? 'Sankashti Chaturthi' : (lang === 'sa' ? 'सङ्कष्टी चतुर्थी' : 'संकष्टी चतुर्थी');
    }
    if (ev.type === 'vinayaka') {
      return lang === 'en' ? 'Vinayaka Chaturthi' : (lang === 'sa' ? 'विनायकचतुर्थी' : 'विनायक चतुर्थी');
    }
    if (ev.type === 'sankranti') {
      const rName = N.rashi[lang][ev.toRashiIdx] || '';
      return lang === 'en' ? `${rName} Sankranti` : (lang === 'sa' ? `${rName}सङ्क्रान्तिः` : `${rName} संक्रांति`);
    }
    if (ev.type === 'grahan' && ev.eclipse) {
      const isSolar = ev.eclipse.kind === 'solar';
      const label = T ? (isSolar ? T.suryaGrahan : T.chandraGrahan) : (isSolar ? 'Surya Grahan' : 'Chandra Grahan');
      return `${label} (${ev.eclipse.type})`;
    }
    if (ev.type === 'weekly') {
      const vName = N.vara[lang][ev.weekday];
      return lang === 'en' ? `${vName} Weekly Vrat` : (lang === 'sa' ? `${vName} साप्ताहिकव्रतम्` : `${vName} साप्ताहिक व्रत`);
    }
    if (ev.type === 'custom') return ev.title || 'Custom Vrat';
    return ev.type;
  }

  function getUpcomingEnabledEvents(settings, startDate, city, lang, convention, daysAhead) {
    const A = global.SP.Astronomy;
    const days = daysAhead || 2;
    const cal = A.computeVratCalendar(startDate.year, startDate.month, startDate.day, city.lat, city.lon, city.tz, days);
    const out = [];

    for (const ev of cal) {
      if (settings.types[ev.type]) {
        out.push({ ...ev, title: getEventTitle(ev, lang, convention) });
      }
    }

    // Weekly Saptaha-Vrats
    for (let d = 0; d < days; d++) {
      const dt = new Date(Date.UTC(startDate.year, startDate.month, startDate.day + d));
      const w = dt.getUTCDay();
      if (settings.weeklyVrats[w]) {
        const wDate = { year: dt.getUTCFullYear(), month: dt.getUTCMonth(), day: dt.getUTCDate() };
        const wEv = { type: 'weekly', date: wDate, daysFromStart: d, weekday: w };
        out.push({ ...wEv, title: getEventTitle(wEv, lang, convention) });
      }
    }

    // Custom user Vrats
    for (const cv of settings.customVrats || []) {
      const parsed = A.parseIsoDate(cv.date);
      if (!parsed) continue;
      for (let d = 0; d < days; d++) {
        const dt = new Date(Date.UTC(startDate.year, startDate.month, startDaySafe(startDate.day) + d));
        const y = dt.getUTCFullYear();
        const m = dt.getUTCMonth();
        const day = dt.getUTCDate();
        const matchExact = (y === parsed.year && m === parsed.month && day === parsed.day);
        const matchYearly = cv.repeatYearly && (m === parsed.month && day === parsed.day);
        if (matchExact || matchYearly) {
          out.push({
            type: 'custom',
            title: cv.title,
            date: { year: y, month: m, day },
            daysFromStart: d,
            weekday: dt.getUTCDay()
          });
        }
      }
    }

    out.sort((a, b) => a.daysFromStart - b.daysFromStart);
    return out;
  }

  function startDaySafe(d) { return Number(d) || 1; }

  // Escape ICS text fields per RFC 5545
  function icsEscape(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function fmtIcsDate(d) {
    return `${d.year}${String(d.month + 1).padStart(2, '0')}${String(d.day).padStart(2, '0')}`;
  }

  function nextDayDate(d) {
    const dt = new Date(Date.UTC(d.year, d.month, d.day + 1));
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth(), day: dt.getUTCDate() };
  }

  function buildICSContent(settings, startDate, city, lang, convention) {
    const months = Number(settings.exportMonths) === 6 ? 6 : 12;
    const days = months === 6 ? 185 : 366;
    const events = getUpcomingEnabledEvents(settings, startDate, city, lang, convention, days);
    const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const eveH = Math.max(0, Math.min(23, Number(settings.eveHour) || 19));
    const mornH = Math.max(0, Math.min(23, Number(settings.morningHour) || 6));

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Shriradhakrishnasharnam Informatics//Shri Panchangam//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Shri Panchangam Vrat Reminders',
      'X-WR-CALDESC:Offline Vrat, Ekadashi, Pradosh, Sankranti and Grahan reminders by Shri Panchangam (GNU AGPLv3)'
    ];

    events.forEach((ev, idx) => {
      const ds = fmtIcsDate(ev.date);
      const de = fmtIcsDate(nextDayDate(ev.date));
      const uid = `srk-vrat-${ev.type}-${ds}-${idx}@shri-panchangam`;
      const desc = `Shri Panchangam reminder (${city.custom ? city.label : city.name.en}). Computed offline with Lahiri Ayanamsa. https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART;VALUE=DATE:${ds}`);
      lines.push(`DTEND;VALUE=DATE:${de}`);
      lines.push(`SUMMARY:${icsEscape(ev.title)}`);
      lines.push(`DESCRIPTION:${icsEscape(desc)}`);
      lines.push('TRANSP:TRANSPARENT');

      // Add RFC 5545 VALARM triggers based on user's lead time preference
      // Relative to DTSTART (00:00 local):
      //   - Evening before at eveHour => -(24 - eveHour) hours
      //   - Same day morning at mornHour => +mornHour hours
      if (settings.leadMode === 'eve' || settings.leadMode === 'both') {
        const hrsBefore = 24 - eveH;
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${icsEscape(ev.title + ' (Tomorrow)')}`);
        lines.push(`TRIGGER:-PT${hrsBefore}H`);
        lines.push('END:VALARM');
      }
      if (settings.leadMode === 'morning' || settings.leadMode === 'both') {
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${icsEscape(ev.title + ' (Today)')}`);
        lines.push(`TRIGGER:PT${mornH}H`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    return { content: lines.join('\r\n') + '\r\n', count: events.length };
  }

  function downloadICS(settings, startDate, city, lang, convention) {
    const res = buildICSContent(settings, startDate, city, lang, convention);
    const blob = new Blob([res.content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shri-panchangam-vrats-${startDate.year}-${String(startDate.month + 1).padStart(2, '0')}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return res.count;
  }

  // Browser / PWA Notifications API helpers
  function notificationSupport() {
    if (!('Notification' in global)) return 'unsupported';
    return Notification.permission; // 'granted' | 'denied' | 'default'
  }

  async function requestNotificationPermission() {
    if (!('Notification' in global)) return 'unsupported';
    try {
      return await Notification.requestPermission();
    } catch (_) {
      return 'denied';
    }
  }

  async function sendNotification(title, body) {
    if (!('Notification' in global) || Notification.permission !== 'granted') return false;
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(title, {
          body,
          icon: './favicon.svg',
          badge: './favicon.svg',
          tag: 'srk-vrat-reminder'
        });
        return true;
      }
      new Notification(title, { body, icon: './favicon.svg' });
      return true;
    } catch (_) {
      return false;
    }
  }

  // Check if any enabled reminder should fire right now while app is open
  async function checkAndNotifyToday(settings, todayDate, city, lang, convention) {
    if (!settings.notificationsEnabled || notificationSupport() !== 'granted') return;
    const key = `${todayDate.year}-${todayDate.month + 1}-${todayDate.day}`;
    if (settings.lastNotifiedKey === key) return;
    const upcoming = getUpcomingEnabledEvents(settings, todayDate, city, lang, convention, 2);
    const relevant = upcoming.filter((e) => e.daysFromStart === 0 || (e.daysFromStart === 1 && (settings.leadMode === 'eve' || settings.leadMode === 'both')));
    if (relevant.length === 0) return;
    const body = relevant.map((e) => `${e.daysFromStart === 0 ? '• ' : '→ '}${e.title}`).join('\n');
    const ok = await sendNotification('Shri Panchangam • Vrat Reminder', body);
    if (ok) {
      settings.lastNotifiedKey = key;
      saveSettings(settings);
    }
  }

  global.SP = global.SP || {};
  global.SP.Reminders = {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    getEventTitle,
    getUpcomingEnabledEvents,
    buildICSContent,
    downloadICS,
    notificationSupport,
    requestNotificationPermission,
    sendNotification,
    checkAndNotifyToday
  };
})(window);
