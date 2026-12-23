/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Opt-In Weather, Rain, Storm & Earthquake Alerts
 * Free, zero-API-key open endpoints:
 *   - Weather: Open-Meteo (https://api.open-meteo.com/v1/forecast)
 *   - Earthquakes: USGS GeoJSON Feed (https://earthquake.usgs.gov/fdsnws/event/1/query)
 * 100% opt-in and offline-first cached in localStorage so offline use never throws errors.
 */
(function (global) {
  'use strict';

  const LS_ENABLED = 'srk_panchang_env_enabled';
  const LS_CACHE = 'srk_panchang_env_cache_v1';
  const LS_RADIUS = 'srk_panchang_quake_radius_km';

  function isEnabled() {
    return localStorage.getItem(LS_ENABLED) === '1';
  }

  function setEnabled(flag) {
    localStorage.setItem(LS_ENABLED, flag ? '1' : '0');
  }

  function getRadiusKm() {
    const v = Number(localStorage.getItem(LS_RADIUS));
    return (v >= 250 && v <= 3000) ? v : 1200;
  }

  function setRadiusKm(km) {
    localStorage.setItem(LS_RADIUS, String(km));
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(LS_CACHE);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveCache(cache) {
    try {
      localStorage.setItem(LS_CACHE, JSON.stringify(cache));
    } catch (_) {}
  }

  // Great-circle distance in km
  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Localized WMO Weather Codes
  const WMO_MAP = {
    0:  { icon: '☀', hi: 'स्वच्छ आकाश', en: 'Clear sky', sa: 'निर्मलमाकाशम्' },
    1:  { icon: '🌤', hi: 'मुख्यतः स्वच्छ', en: 'Mainly clear', sa: 'प्रायः निर्मलम्' },
    2:  { icon: '⛅', hi: 'आंशिक बादल', en: 'Partly cloudy', sa: 'आंशिकमेघम्' },
    3:  { icon: '☁', hi: 'घने बादल', en: 'Overcast', sa: 'मेघाच्छन्नम्' },
    45: { icon: '🌫', hi: 'कोहरा', en: 'Fog', sa: 'नीहारः' },
    48: { icon: '🌫', hi: 'घना पाला/कोहरा', en: 'Depositing rime fog', sa: 'घननीहारः' },
    51: { icon: '🌦', hi: 'हल्की फुहार', en: 'Light drizzle', sa: 'लघुशीकरः' },
    53: { icon: '🌦', hi: 'मध्यम फुहार', en: 'Moderate drizzle', sa: 'मध्यमशीकरः' },
    55: { icon: '🌧', hi: 'घनी फुहार', en: 'Dense drizzle', sa: 'घनशीकरः' },
    61: { icon: '🌧', hi: 'हल्की वर्षा', en: 'Slight rain', sa: 'लघुवृष्टिः' },
    63: { icon: '🌧', hi: 'मध्यम वर्षा', en: 'Moderate rain', sa: 'मध्यमवृष्टिः' },
    65: { icon: '⛈', hi: 'भारी वर्षा', en: 'Heavy rain', sa: 'अतिवृष्टिः' },
    71: { icon: '❄', hi: 'हल्की बर्फ़बारी', en: 'Slight snowfall', sa: 'लघुहिमपातः' },
    73: { icon: '❄', hi: 'मध्यम बर्फ़बारी', en: 'Moderate snowfall', sa: 'मध्यमहिमपातः' },
    75: { icon: '❄', hi: 'भारी बर्फ़बारी', en: 'Heavy snowfall', sa: 'अतिहिमपातः' },
    80: { icon: '🌦', hi: 'वर्षा की बौछारें', en: 'Rain showers', sa: 'वृष्टिधारा' },
    81: { icon: '🌧', hi: 'तेज़ बौछारें', en: 'Moderate rain showers', sa: 'तीव्रवृष्टिः' },
    82: { icon: '⛈', hi: 'मूसलाधार वर्षा', en: 'Violent rain showers', sa: 'मूसलधारावृष्टिः' },
    95: { icon: '⛈', hi: 'आँधी–तूफ़ान व वज्रपात', en: 'Thunderstorm', sa: 'मेघगर्जनं वज्रपातश्च' },
    96: { icon: '⛈', hi: 'ओलावृष्टि सहित तूफ़ान', en: 'Thunderstorm with hail', sa: 'करकासहितं झञ्झावातम्' },
    99: { icon: '⛈', hi: 'भीषण तूफ़ान व ओले', en: 'Severe thunderstorm & hail', sa: 'भीषणझञ्झावातम्' }
  };

  function describeWMO(code, lang) {
    const row = WMO_MAP[code] || { icon: '☁', hi: `मौसम कोड ${code}`, en: `Weather code ${code}`, sa: `स्थितिः ${code}` };
    return { icon: row.icon, label: row[lang] || row.en };
  }

  // Classify severe weather alerts from current + next 24h forecast
  function analyzeWeatherAlerts(weather) {
    const alerts = [];
    if (!weather || !weather.current) return alerts;
    const c = weather.current;
    const h = weather.hourly || {};
    const codes = (h.weather_code || []).slice(0, 24);
    const rains = (h.precipitation || []).slice(0, 24);
    const probs = (h.precipitation_probability || []).slice(0, 24);
    const gusts = (h.wind_gusts_10m || []).slice(0, 24);

    const hasThunder = codes.some((k) => k >= 95) || c.weather_code >= 95;
    const maxRainHr = Math.max(c.precipitation || 0, ...rains);
    const maxProb = Math.max(0, ...probs);
    const maxGust = Math.max(c.wind_gusts_10m || 0, ...gusts);

    if (hasThunder) alerts.push({ level: 'high', code: 'thunderstorm' });
    if (maxRainHr >= 7.5 || codes.some((k) => k === 65 || k === 82)) alerts.push({ level: 'high', code: 'heavyRain' });
    else if (maxRainHr >= 2.0 || maxProb >= 65) alerts.push({ level: 'moderate', code: 'rainLikely' });
    if (maxGust >= 50 || c.wind_speed_10m >= 40) alerts.push({ level: 'high', code: 'highWind' });
    else if (maxGust >= 35) alerts.push({ level: 'moderate', code: 'breezy' });

    return alerts;
  }

  async function fetchWeatherAndQuakes(lat, lon, radiusKm) {
    const radius = radiusKm || getRadiusKm();
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const startIso = weekAgo.toISOString().slice(0, 19);

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat.toFixed(4))}&longitude=${encodeURIComponent(lon.toFixed(4))}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m` +
      `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m` +
      `&forecast_days=2&timezone=auto`;

    const quakeUrl =
      `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${encodeURIComponent(startIso)}` +
      `&minmagnitude=2.5&latitude=${encodeURIComponent(lat.toFixed(4))}&longitude=${encodeURIComponent(lon.toFixed(4))}` +
      `&maxradiuskm=${encodeURIComponent(radius)}&orderby=time&limit=25`;

    const prev = loadCache() || {};
    let weather = prev.weather || null;
    let quakes = prev.quakes || [];
    let weatherError = false;
    let quakeError = false;

    const [wRes, qRes] = await Promise.allSettled([
      fetch(weatherUrl, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }),
      fetch(quakeUrl, { cache: 'no-store' }).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
    ]);

    if (wRes.status === 'fulfilled' && wRes.value && wRes.value.current) {
      weather = wRes.value;
    } else {
      weatherError = true;
    }

    if (qRes.status === 'fulfilled' && qRes.value && Array.isArray(qRes.value.features)) {
      quakes = qRes.value.features.map((f) => {
        const [qLon, qLat, depthKm] = f.geometry.coordinates;
        return {
          id: f.id,
          mag: f.properties.mag,
          place: f.properties.place || 'Unknown location',
          timeMs: f.properties.time,
          depthKm: typeof depthKm === 'number' ? Math.round(depthKm) : null,
          distanceKm: Math.round(haversineKm(lat, lon, qLat, qLon)),
          url: f.properties.url || ''
        };
      });
    } else {
      quakeError = true;
    }

    const updatedAt = (!weatherError || !quakeError) ? Date.now() : (prev.updatedAt || null);
    const cacheObj = {
      lat, lon, radiusKm: radius,
      weather, quakes,
      updatedAt,
      weatherError,
      quakeError,
      offline: weatherError && quakeError
    };
    saveCache(cacheObj);
    return cacheObj;
  }

  global.SP = global.SP || {};
  global.SP.Weather = {
    isEnabled,
    setEnabled,
    getRadiusKm,
    setRadiusKm,
    loadCache,
    describeWMO,
    analyzeWeatherAlerts,
    fetchWeatherAndQuakes,
    haversineKm
  };
})(window);
