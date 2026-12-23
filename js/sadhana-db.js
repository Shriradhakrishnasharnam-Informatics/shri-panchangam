/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Shri Sadhana IndexedDB (SRK_Sadhana_DB)
 * Isolated database so existing SRK_Panchangam_DB notes are NEVER wiped or altered.
 * Stores: profiles, logs, sankalpas, stotras, meta (incl. Kshaur Karma completion log).
 * Supports deduplicating Devanagari Stotra JSON import & unified full backup export/merge.
 */
(function (global) {
  'use strict';

  const DB_NAME = 'SRK_Sadhana_DB';
  const DB_VERSION = 1;
  const STORES = {
    profiles: 'profiles',
    logs: 'logs',
    sankalpas: 'sankalpas',
    stotras: 'stotras',
    meta: 'meta'
  };

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in global)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORES.profiles)) {
          db.createObjectStore(STORES.profiles, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.logs)) {
          const s = db.createObjectStore(STORES.logs, { keyPath: 'key' }); // `${date}|${profileId}`
          s.createIndex('date', 'date', { unique: false });
          s.createIndex('profileId', 'profileId', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORES.sankalpas)) {
          db.createObjectStore(STORES.sankalpas, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.stotras)) {
          db.createObjectStore(STORES.stotras, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORES.meta)) {
          db.createObjectStore(STORES.meta, { keyPath: 'key' });
        }
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        dbInstance.onclose = () => { dbInstance = null; };
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  async function getAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function putItem(storeName, item) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(item);
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteItem(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMeta(key, fallback) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORES.meta, 'readonly');
      const req = tx.objectStore(STORES.meta).get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : fallback);
      req.onerror = () => resolve(fallback);
    });
  }

  async function setMeta(key, value) {
    return putItem(STORES.meta, { key, value, updatedAt: Date.now() });
  }

  // Ensure starter Ishta Devata profiles & starter Stotras exist without wiping user edits
  async function seedIfNeeded() {
    const existingProfiles = await getAll(STORES.profiles);
    if (existingProfiles.length === 0 && global.SP.SadhanaData) {
      for (const p of global.SP.SadhanaData.ISHTA_PRESETS) {
        await putItem(STORES.profiles, { ...p, lifetimeCount: 0, createdAt: Date.now() });
      }
    }
    const existingStotras = await getAll(STORES.stotras);
    if (existingStotras.length === 0 && global.SP.SadhanaData) {
      for (const st of global.SP.SadhanaData.STARTER_STOTRAS) {
        await putItem(STORES.stotras, { ...st, createdAt: Date.now() });
      }
    }
  }

  // Unicode-normalized fingerprint for deduplicating Devanagari stotras
  function normalizeDevanagariKey(str) {
    return String(str || '')
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[।॥.,;:!?'"()[\]{}\-\s]+/g, '')
      .toLowerCase();
  }

  async function importStotrasDeduplicated(rawArray) {
    const existing = await getAll(STORES.stotras);
    const seen = new Set(existing.map((s) => `${normalizeDevanagariKey(s.title)}|${normalizeDevanagariKey(s.text).slice(0, 140)}`));
    const seenTextOnly = new Set(existing.map((s) => normalizeDevanagariKey(s.text)));

    let added = 0;
    let skipped = 0;
    for (const raw of rawArray) {
      if (!raw || typeof raw !== 'object') { skipped++; continue; }
      const title = String(raw.title || raw.name || '').trim();
      const text = String(raw.text || raw.content || raw.body || '').trim();
      if (!title || !text) { skipped++; continue; }
      const normText = normalizeDevanagariKey(text);
      const combo = `${normalizeDevanagariKey(title)}|${normText.slice(0, 140)}`;
      if (seen.has(combo) || (normText.length >= 20 && seenTextOnly.has(normText))) {
        skipped++;
        continue;
      }
      await putItem(STORES.stotras, {
        id: makeId('stotra'),
        title,
        deity: String(raw.deity || '').trim(),
        category: String(raw.category || 'custom').trim(),
        text,
        builtIn: false,
        createdAt: Date.now()
      });
      seen.add(combo);
      seenTextOnly.add(normText);
      added++;
    }
    return { added, skipped };
  }

  // Kshaur Karma completion date persistence (mirrored to localStorage for instant synchronous reads)
  const LS_KSHAUR = 'srk_last_kshaur_date';
  function getLastKshaurDate() {
    return localStorage.getItem(LS_KSHAUR) || '';
  }

  async function setLastKshaurDate(isoDate) {
    if (isoDate) localStorage.setItem(LS_KSHAUR, isoDate);
    else localStorage.removeItem(LS_KSHAUR);
    try { await setMeta('lastKshaurDate', isoDate || ''); } catch (_) {}
  }

  // Increment / decrement daily Jaap log atomically
  async function adjustJaapLog(dateIso, profileId, delta) {
    const key = `${dateIso}|${profileId}`;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORES.logs, STORES.profiles], 'readwrite');
      const logStore = tx.objectStore(STORES.logs);
      const profStore = tx.objectStore(STORES.profiles);

      const getLog = logStore.get(key);
      getLog.onsuccess = () => {
        const cur = getLog.result || { key, date: dateIso, profileId, count: 0 };
        const nextCount = Math.max(0, cur.count + delta);
        const actualDelta = nextCount - cur.count;
        cur.count = nextCount;
        cur.updatedAt = Date.now();
        logStore.put(cur);

        const getProf = profStore.get(profileId);
        getProf.onsuccess = () => {
          const prof = getProf.result;
          if (prof) {
            prof.lifetimeCount = Math.max(0, (prof.lifetimeCount || 0) + actualDelta);
            profStore.put(prof);
          }
          tx.oncomplete = () => resolve({ count: nextCount, actualDelta, lifetime: prof ? prof.lifetimeCount : 0 });
        };
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function resetDailyJaap(dateIso, profileId) {
    const key = `${dateIso}|${profileId}`;
    const allLogs = await getAll(STORES.logs);
    const cur = allLogs.find((l) => l.key === key);
    if (!cur || !cur.count) return { count: 0, actualDelta: 0 };
    return adjustJaapLog(dateIso, profileId, -cur.count);
  }

  // Unified Full Panchangam + Sadhana JSON Backup Export
  async function exportFullBackup() {
    const panchangNotes = global.SP.DB ? await global.SP.DB.getAllNotes() : [];
    const [profiles, logs, sankalpas, stotras, meta] = await Promise.all([
      getAll(STORES.profiles),
      getAll(STORES.logs),
      getAll(STORES.sankalpas),
      getAll(STORES.stotras),
      getAll(STORES.meta)
    ]);

    const payload = {
      app: 'Shri Panchangam + Shri Sadhana',
      publisher: 'Shriradhakrishnasharnam Informatics',
      license: 'GNU AGPLv3',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      preferences: {
        lang: localStorage.getItem('srk_panchang_lang') || 'hi',
        theme: localStorage.getItem('srk_panchang_theme') || 'light',
        timeFormat: localStorage.getItem('srk_panchang_timefmt') || '12',
        convention: localStorage.getItem('srk_panchang_convention') || 'purnimanta',
        city: localStorage.getItem('srk_panchang_city') || null,
        sankalpaPrefs: localStorage.getItem('srk_panchang_sankalpa_prefs') || null,
        lastKshaurDate: getLastKshaurDate(),
        reminders: global.SP.Reminders ? global.SP.Reminders.loadSettings() : null
      },
      panchangNotes,
      sadhana: { profiles, logs, sankalpas, stotras, meta }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shri-panchangam-sadhana-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return payload;
  }

  // Unified Import / Merge (never wipes unrelated data!)
  async function importFullBackup(fileText) {
    const data = JSON.parse(fileText);
    if (!data || typeof data !== 'object') throw new Error('INVALID_BACKUP');

    let mergedCount = 0;

    // 1. Merge Panchang notes (supports both v1 notes[] and v2 panchangNotes[])
    const notesArr = Array.isArray(data.panchangNotes) ? data.panchangNotes : (Array.isArray(data.notes) ? data.notes : []);
    if (notesArr.length > 0 && global.SP.DB) {
      const res = await global.SP.DB.importBackup(JSON.stringify({ notes: notesArr }));
      mergedCount += res.added;
    }

    // 2. Merge Sadhana stores
    if (data.sadhana && typeof data.sadhana === 'object') {
      const sd = data.sadhana;
      if (Array.isArray(sd.profiles)) {
        for (const p of sd.profiles) {
          if (p && p.id && p.mantra) { await putItem(STORES.profiles, p); mergedCount++; }
        }
      }
      if (Array.isArray(sd.logs)) {
        const curLogs = await getAll(STORES.logs);
        const curMap = new Map(curLogs.map((l) => [l.key, l]));
        for (const l of sd.logs) {
          if (l && l.key && l.date && l.profileId) {
            const prev = curMap.get(l.key);
            if (!prev || (l.count || 0) > (prev.count || 0)) {
              await putItem(STORES.logs, l);
              mergedCount++;
            }
          }
        }
      }
      if (Array.isArray(sd.sankalpas)) {
        for (const sk of sd.sankalpas) {
          if (sk && sk.id && sk.title) { await putItem(STORES.sankalpas, sk); mergedCount++; }
        }
      }
      if (Array.isArray(sd.stotras)) {
        const stRes = await importStotrasDeduplicated(sd.stotras);
        mergedCount += stRes.added;
      }
    }

    // 3. Merge safe preferences
    if (data.preferences && typeof data.preferences === 'object') {
      if (data.preferences.lastKshaurDate) await setLastKshaurDate(data.preferences.lastKshaurDate);
      if (data.preferences.reminders && global.SP.Reminders) {
        global.SP.Reminders.saveSettings(data.preferences.reminders);
      }
    }

    return { mergedCount };
  }

  global.SP = global.SP || {};
  global.SP.SadhanaDB = {
    DB_NAME,
    STORES,
    openDB,
    makeId,
    getAll,
    putItem,
    deleteItem,
    getMeta,
    setMeta,
    seedIfNeeded,
    normalizeDevanagariKey,
    importStotrasDeduplicated,
    getLastKshaurDate,
    setLastKshaurDate,
    adjustJaapLog,
    resetDailyJaap,
    exportFullBackup,
    importFullBackup
  };
})(window);
