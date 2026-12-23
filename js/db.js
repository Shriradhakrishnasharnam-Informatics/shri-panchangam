/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — IndexedDB Local Storage (SRK_Panchangam_DB)
 * Personal Vrat & Sankalpa notes + 1-tap JSON Export/Import Backup.
 * 100% local, zero cloud, zero tracking.
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function (global) {
  'use strict';

  const DB_NAME = 'SRK_Panchangam_DB';
  const DB_VERSION = 1;
  const STORE_NOTES = 'notes';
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
        if (!db.objectStoreNames.contains(STORE_NOTES)) {
          const store = db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
          store.createIndex('date', 'date', { unique: false });
          store.createIndex('tag', 'tag', { unique: false });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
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

  function makeId() {
    return 'srk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  async function getAllNotes() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NOTES, 'readonly');
      const store = tx.objectStore(STORE_NOTES);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = req.result || [];
        rows.sort((a, b) => {
          if (a.date !== b.date) return a.date > b.date ? -1 : 1;
          return (b.updatedAt || 0) - (a.updatedAt || 0);
        });
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function saveNote(note) {
    const db = await openDB();
    const now = Date.now();
    const record = {
      id: note.id || makeId(),
      date: note.date || new Date().toISOString().slice(0, 10),
      tag: note.tag || 'general',
      title: String(note.title || '').trim(),
      body: String(note.body || '').trim(),
      createdAt: note.createdAt || now,
      updatedAt: now
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      tx.objectStore(STORE_NOTES).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteNote(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      tx.objectStore(STORE_NOTES).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function clearAllNotes() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      tx.objectStore(STORE_NOTES).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  // Export complete local backup (notes + preferences)
  async function exportBackup(prefs) {
    const notes = await getAllNotes();
    const payload = {
      app: 'Shri Panchangam',
      publisher: 'Shriradhakrishnasharnam Informatics',
      schemaVersion: 1,
      dbName: DB_NAME,
      exportedAt: new Date().toISOString(),
      preferences: prefs || {},
      notes
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shri-panchangam-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return payload;
  }

  // Import & validate JSON backup; merges safely by id (updates if newer)
  async function importBackup(fileText) {
    const data = JSON.parse(fileText);
    if (!data || typeof data !== 'object' || !Array.isArray(data.notes)) {
      throw new Error('INVALID_BACKUP_SCHEMA');
    }
    const existing = await getAllNotes();
    const existingMap = new Map(existing.map((n) => [n.id, n]));
    let added = 0;

    for (const raw of data.notes) {
      if (!raw || typeof raw !== 'object') continue;
      const title = String(raw.title || '').trim();
      const body = String(raw.body || '').trim();
      if (!title && !body) continue;
      const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(raw.date || ''))
        ? String(raw.date)
        : new Date().toISOString().slice(0, 10);
      const allowedTags = ['vrat', 'sankalpa', 'reminder', 'general'];
      const tag = allowedTags.includes(raw.tag) ? raw.tag : 'general';
      const id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : makeId();
      const prev = existingMap.get(id);
      if (!prev || (raw.updatedAt || 0) >= (prev.updatedAt || 0)) {
        await saveNote({
          id,
          date: dateStr,
          tag,
          title,
          body,
          createdAt: Number(raw.createdAt) || Date.now()
        });
        added++;
      }
    }

    return {
      added,
      preferences: (data.preferences && typeof data.preferences === 'object') ? data.preferences : null
    };
  }

  global.SP = global.SP || {};
  global.SP.DB = {
    DB_NAME,
    openDB,
    getAllNotes,
    saveNote,
    deleteNote,
    clearAllNotes,
    exportBackup,
    importBackup
  };
})(window);
