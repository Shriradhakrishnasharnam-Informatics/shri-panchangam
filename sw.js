/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Offline-First Service Worker (v2.0.0)
 * Relative paths (./) for GitHub Pages subpath deployment.
 * A Shriradhakrishnasharnam Informatics Initiative
 */
'use strict';

const CACHE_VERSION = 'shri-panchangam-v2.0.0';
const FONT_CACHE = 'shri-panchangam-fonts-v1';
const DATA_CACHE = 'shri-panchangam-live-v1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './css/styles.css',
  './css/upgrades.css',
  './js/data.js',
  './js/sadhana-data.js',
  './js/grahan.js',
  './js/astronomy.js',
  './js/reminders.js',
  './js/weather.js',
  './js/sankalpa.js',
  './js/db.js',
  './js/sadhana-db.js',
  './js/sharecard.js',
  './js/panchang-upgrades-ui.js',
  './js/sadhana-ui.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION && key !== FONT_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Network-First with cache fallback for opt-in Weather (Open-Meteo) & Earthquake (USGS) feeds
  if (url.hostname === 'api.open-meteo.com' || url.hostname === 'earthquake.usgs.gov') {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          if (res && res.status === 200) {
            cache.put(req, res.clone());
          }
          return res;
        } catch (_) {
          const cached = await cache.match(req);
          return cached || new Response(JSON.stringify({ offline: true }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      })
    );
    return;
  }

  // Cache Google Fonts stylesheets & font binaries gently (stale-while-revalidate)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const fetchPromise = fetch(req)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
        return cached || fetchPromise;
      })
    );
    return;
  }

  // Only intercept same-origin requests
  if (url.origin !== self.location.origin) return;

  // Navigation requests: serve cached index.html offline cleanly
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((r) => r || caches.match('./index.html'))
        )
    );
    return;
  }

  // Static app shell assets: Cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.destination === 'document') {
          return caches.match('./index.html');
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
