/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Offline Astronomical Engine
 * Jean Meeus (Astronomical Algorithms, 2nd ed., Ch. 25 & Ch. 47)
 * + Lahiri (Chitra Paksha) Ayanamsa
 * Zero external dependencies — 100% offline.
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function (global) {
  'use strict';

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;
  const MS_PER_DAY = 86400000;
  const J2000 = 2451545.0;

  function norm360(deg) {
    let x = deg % 360;
    if (x < 0) x += 360;
    return x;
  }

  function norm180(deg) {
    let x = norm360(deg);
    if (x > 180) x -= 360;
    return x;
  }

  function sinD(deg) { return Math.sin(deg * DEG2RAD); }
  function cosD(deg) { return Math.cos(deg * DEG2RAD); }
  function tanD(deg) { return Math.tan(deg * DEG2RAD); }

  function msToJD(ms) {
    return 2440587.5 + ms / MS_PER_DAY;
  }

  function jdToMs(jd) {
    return (jd - 2440587.5) * MS_PER_DAY;
  }

  // Lahiri (Chitra Paksha) Ayanamsa in degrees (IAE / Spica-aligned J2000 polynomial)
  function getLahiriAyanamsa(jd) {
    const T = (jd - J2000) / 36525.0;
    return 23.8570923 + (5028.796195 * T + 1.1054348 * T * T) / 3600.0;
  }

  // Nutation in longitude (approx, degrees) — Meeus Ch. 22 leading terms
  function getNutationLon(T) {
    const omega = 125.04452 - 1934.136261 * T;
    const L0 = 280.4665 + 36000.7698 * T;
    const Lp = 218.3165 + 481267.8813 * T;
    const dPsiArcsec =
      -17.20 * sinD(omega) -
      1.32 * sinD(2 * L0) -
      0.23 * sinD(2 * Lp) +
      0.21 * sinD(2 * omega);
    return dPsiArcsec / 3600.0;
  }

  // Meeus Ch. 25: Apparent geocentric solar longitude (degrees)
  function getSolarLongitude(jd) {
    const T = (jd - J2000) / 36525.0;
    const T2 = T * T;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T2);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T2);
    const C =
      (1.914602 - 0.004817 * T - 0.000014 * T2) * sinD(M) +
      (0.019993 - 0.000101 * T) * sinD(2 * M) +
      0.000289 * sinD(3 * M);
    const trueLon = L0 + C;
    const omega = 125.04 - 1934.136 * T;
    const apparentLon = trueLon - 0.00569 - 0.00478 * sinD(omega);
    return norm360(apparentLon);
  }

  // Meeus Ch. 47 Table 47.A: 60 principal periodic terms for Moon's longitude [D, M, Mp, F, Sl]
  const MOON_LON_TERMS = [
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069],
    [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595],
    [4, -1, -1, 0, 1215],
    [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810],
    [4, -1, -2, 0, 759],
    [0, 2, -1, 0, -713],
    [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691],
    [2, -1, 0, -2, 596],
    [4, 0, 1, 0, 549],
    [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520],
    [1, 0, -2, 0, -487],
    [2, 1, 0, -2, -399],
    [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351],
    [3, 0, -2, 0, -340],
    [4, 0, -3, 0, 330],
    [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323],
    [1, 1, -1, 0, 299],
    [2, 0, 3, 0, 294]
  ];

  // Meeus Ch. 47: Apparent geocentric lunar longitude (degrees)
  function getLunarLongitude(jd) {
    const T = (jd - J2000) / 36525.0;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D  = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    const M  = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    const F  = norm360(93.2720950  + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

    const A1 = norm360(119.75 + 131.849 * T);
    const A2 = norm360(53.09 + 479264.290 * T);
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;

    let sumL = 0;
    for (let i = 0; i < MOON_LON_TERMS.length; i++) {
      const [d, m, mp, f, coef] = MOON_LON_TERMS[i];
      let term = coef * sinD(d * D + m * M + mp * Mp + f * F);
      const absM = Math.abs(m);
      if (absM === 1) term *= E;
      else if (absM === 2) term *= E2;
      sumL += term;
    }

    // Additive terms (Venus, Jupiter, Earth flattening)
    sumL += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2);

    const trueLon = Lp + sumL / 1000000.0;
    const dPsi = getNutationLon(T);
    return norm360(trueLon + dPsi);
  }

  function getElongation(jd) {
    return norm360(getLunarLongitude(jd) - getSolarLongitude(jd));
  }

  function getSiderealSun(jd) {
    return norm360(getSolarLongitude(jd) - getLahiriAyanamsa(jd));
  }

  function getSiderealMoon(jd) {
    return norm360(getLunarLongitude(jd) - getLahiriAyanamsa(jd));
  }

  function getYogaAngle(jd) {
    const aya = getLahiriAyanamsa(jd);
    return norm360((getSolarLongitude(jd) - aya) + (getLunarLongitude(jd) - aya));
  }

  // NOAA Solar Equations for Sunrise / Sunset / Solar Noon (returns JD UTC)
  function getSolarDeclinationAndEoT(jd) {
    const T = (jd - J2000) / 36525.0;
    const L0 = norm360(280.46646 + T * (36000.76983 + T * 0.0003032));
    const M = norm360(357.52911 + T * (35999.05029 - 0.0001537 * T));
    const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    const C =
      sinD(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      sinD(2 * M) * (0.019993 - 0.000101 * T) +
      sinD(3 * M) * 0.000289;
    const trueLon = L0 + C;
    const omega = 125.04 - 1934.136 * T;
    const appLon = trueLon - 0.00569 - 0.00478 * sinD(omega);
    const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    const eps = eps0 + 0.00256 * cosD(omega);
    const decl = Math.asin(sinD(eps) * sinD(appLon)) * RAD2DEG;
    const y = Math.pow(tanD(eps / 2), 2);
    const EoT = 4 * RAD2DEG * (
      y * sinD(2 * L0) -
      2 * e * sinD(M) +
      4 * e * y * sinD(M) * cosD(2 * L0) -
      0.5 * y * y * sinD(4 * L0) -
      1.25 * e * e * sinD(2 * M)
    );
    return { decl, EoT };
  }

  // Computes sunrise, sunset, solar noon in UTC ms for a local civil date (year, month 0..11, day 1..31)
  function getSunTimes(year, month, day, lat, lon, tzHours) {
    // UTC midnight corresponding to local civil date 00:00
    const localMidnightUtcMs = Date.UTC(year, month, day, 0, 0, 0) - tzHours * 3600000;
    const baseJD = msToJD(localMidnightUtcMs);

    function solveEvent(isRise) {
      let approxMin = isRise ? 360 : 1080; // 06:00 or 18:00 local
      for (let iter = 0; iter < 3; iter++) {
        const jd = baseJD + approxMin / 1440.0;
        const { decl, EoT } = getSolarDeclinationAndEoT(jd);
        const zenith = 90.833; // standard atmospheric refraction + solar radius
        const cosHA = (cosD(zenith) / (cosD(lat) * cosD(decl))) - tanD(lat) * tanD(decl);
        if (cosHA > 1) return { polar: 'night', ms: null };
        if (cosHA < -1) return { polar: 'day', ms: null };
        const HA = Math.acos(cosHA) * RAD2DEG;
        const solarNoonMin = 720 - 4 * lon - EoT + tzHours * 60;
        approxMin = isRise ? (solarNoonMin - 4 * HA) : (solarNoonMin + 4 * HA);
      }
      return { polar: null, ms: localMidnightUtcMs + approxMin * 60000 };
    }

    const rise = solveEvent(true);
    const set = solveEvent(false);

    // Solar noon refinement
    let noonMin = 720;
    for (let i = 0; i < 2; i++) {
      const { EoT } = getSolarDeclinationAndEoT(baseJD + noonMin / 1440.0);
      noonMin = 720 - 4 * lon - EoT + tzHours * 60;
    }

    return {
      sunriseMs: rise.ms,
      sunsetMs: set.ms,
      noonMs: localMidnightUtcMs + noonMin * 60000,
      polar: rise.polar || set.polar,
      localMidnightUtcMs
    };
  }

  // Generic forward/backward bisection to find when valueFn(jd) crosses targetDeg
  function findCrossingJD(angleFn, startJD, targetDeg, maxHours, direction) {
    const step = (direction || 1) * (1 / 24); // 1 hour step
    const limit = Math.abs(maxHours || 40);
    let jdPrev = startJD;
    let dPrev = norm180(angleFn(jdPrev) - targetDeg);

    for (let h = 1; h <= limit; h++) {
      const jdCurr = startJD + h * step;
      const dCurr = norm180(angleFn(jdCurr) - targetDeg);
      // Crossing occurs when sign flips and jump is small (avoid ±180° discontinuity)
      if (Math.abs(dCurr - dPrev) < 90 && ((dPrev <= 0 && dCurr >= 0) || (dPrev >= 0 && dCurr <= 0))) {
        let a = jdPrev;
        let b = jdCurr;
        let da = dPrev;
        for (let iter = 0; iter < 24; iter++) {
          const mid = 0.5 * (a + b);
          const dm = norm180(angleFn(mid) - targetDeg);
          if ((da <= 0 && dm <= 0) || (da >= 0 && dm >= 0)) {
            a = mid;
            da = dm;
          } else {
            b = mid;
          }
        }
        return 0.5 * (a + b);
      }
      jdPrev = jdCurr;
      dPrev = dCurr;
    }
    return null;
  }

  // Find New Moon (elongation = 0) nearest before/after a reference JD
  function findNewMoonJD(refJD, direction) {
    const startJD = direction < 0 ? refJD - 0.05 : refJD + 0.05;
    return findCrossingJD(getElongation, startJD, 0, 32 * 24, direction);
  }

  function findFullMoonJD(refJD, direction) {
    const startJD = direction < 0 ? refJD - 0.05 : refJD + 0.05;
    return findCrossingJD(getElongation, startJD, 180, 32 * 24, direction);
  }

  // Karana index (0..10) from half-tithi index (0..59)
  // 0: Kimstughna (1st half of Shukla 1)
  // 1..56: repeating 7 movable karanas Bava(0)..Vishti(6)
  // 57: Shakuni(7), 58: Chatushpada(8), 59: Naga(9), Kimstughna(10)
  function halfTithiToKaranaIdx(halfIdx) {
    if (halfIdx === 0) return 10; // Kimstughna
    if (halfIdx === 57) return 7; // Shakuni
    if (halfIdx === 58) return 8; // Chatushpada
    if (halfIdx === 59) return 9; // Naga
    return (halfIdx - 1) % 7; // 0..6: Bava..Vishti
  }

  // Compute Hindu lunar Masa, Adhika status, Samvat, Samvatsara, Ayana, Ritu
  function getLunarCalendarInfo(jdSunrise, gregYear) {
    const elong = getElongation(jdSunrise);
    const tithiIdx = Math.floor(elong / 12); // 0..29
    const isShukla = tithiIdx < 15;

    // Bracket current Amanta lunar month by previous & next New Moon
    const prevNM = findNewMoonJD(jdSunrise + 0.02, -1);
    const nextNM = findNewMoonJD(jdSunrise - 0.02, 1);

    const sunAtPrevNM = getSiderealSun(prevNM || jdSunrise);
    const sunAtNextNM = getSiderealSun(nextNM || jdSunrise + 29.5);
    const rashiStart = Math.floor(sunAtPrevNM / 30); // 0=Mesha..11=Meena
    const rashiEnd = Math.floor(sunAtNextNM / 30);

    const isAdhika = (rashiStart === rashiEnd);
    // Amanta month index: 0=Chaitra, 1=Vaishakha, ..., 8=Margashirsha, 9=Pausha, 10=Magha, 11=Phalguna
    // Note: Chaitra is the lunar month ending with Sun in Mesha (rashiEnd=0) or containing Mesha Sankranti
    const amantaIdx = isAdhika ? (rashiStart + 1) % 12 : (rashiEnd % 12);
    // Wait: let's double check!
    // If prevNM Sun is in Meena(11) and nextNM Sun is in Mesha(0), rashiEnd=0 -> amantaIdx = 0 (Chaitra)!
    // If prevNM Sun is in Vrishchika(7) and nextNM Sun is in Dhanu(8), rashiEnd=8 -> amantaIdx = 8 (Margashirsha)!
    // If Adhika: prevNM Sun in Vrishchika(7) and nextNM Sun in Vrishchika(7) -> rashiStart+1 = 8 (Adhika Margashirsha)!
    // Check: prevNM Sun in Meena(11), nextNM Sun in Meena(11) -> (11+1)%12 = 0 (Adhika Chaitra)!
    // That is exact!

    // Purnimanta month index:
    // Shukla Paksha (tithiIdx 0..14): same as Amanta
    // Krishna Paksha (tithiIdx 15..29): next lunar month (except Adhika Krishna!)
    const purnimantaIdx = (!isShukla && !isAdhika) ? (amantaIdx + 1) % 12 : amantaIdx;

    // Vikram & Shaka Samvat (Chaitradi / North Indian)
    // Before Chaitra Shukla 1 (i.e. Jan–Mar when amantaIdx is Pausha(9), Magha(10), or Phalguna(11)):
    const sunTropical = getSolarLongitude(jdSunrise);
    const gregApproxMonth = new Date(jdToMs(jdSunrise)).getUTCMonth(); // 0..11
    const isBeforeChaitraNewYear = (gregApproxMonth <= 3 && amantaIdx >= 9);
    const vikramSamvat = isBeforeChaitraNewYear ? gregYear + 56 : gregYear + 57;
    const shakaSamvat = isBeforeChaitraNewYear ? gregYear - 79 : gregYear - 78;

    // 60-year Samvatsara index (0-based: Prabhava=0 .. Akshaya=59; Shaka 1948 = 39 Parabhava)
    const samvatsaraIdx = ((shakaSamvat + 11) % 60 + 60) % 60;

    // Ayana (Drik / Sayana solstice): Uttarayana when tropical Sun is 270°..360° or 0°..90°
    const ayanaIdx = (sunTropical >= 270 || sunTropical < 90) ? 0 : 1; // 0=Uttarayana, 1=Dakshinayana

    // Ritu paired classically with lunar Masa (0=Vasanta .. 5=Shishira)
    // Chaitra(0),Vaishakha(1) -> Vasanta(0)
    // Jyeshtha(2),Ashadha(3) -> Grishma(1)
    // Shravana(4),Bhadrapada(5) -> Varsha(2)
    // Ashwin(6),Kartika(7) -> Sharad(3)
    // Margashirsha(8),Pausha(9) -> Hemanta(4)
    // Magha(10),Phalguna(11) -> Shishira(5)
    const rituIdx = Math.floor(amantaIdx / 2);

    // Sidereal Sun Rashi (0=Mesha..11=Meena)
    const sunRashiIdx = Math.floor(getSiderealSun(jdSunrise) / 30);

    return {
      amantaIdx,
      purnimantaIdx,
      isAdhika,
      vikramSamvat,
      shakaSamvat,
      samvatsaraIdx,
      ayanaIdx,
      rituIdx,
      sunRashiIdx,
      sunTropical,
      sunSidereal: getSiderealSun(jdSunrise),
      moonSidereal: getSiderealMoon(jdSunrise)
    };
  }

  // Traditional Rahu Kaal / Yamaganda / Gulika Kaal 1-indexed 8th-slot mappings (0=Sun .. 6=Sat)
  const RAHU_SLOT      = [8, 2, 7, 5, 6, 4, 3];
  const YAMAGANDA_SLOT = [5, 4, 3, 2, 1, 7, 6];
  const GULIKA_SLOT    = [7, 6, 5, 4, 3, 2, 1];

  // Choghadiya planet lords in order: 0=Udveg(Sun), 1=Chal(Ven), 2=Labh(Mer), 3=Amrit(Mon), 4=Kaal(Sat), 5=Shubh(Jup), 6=Rog(Mar)
  // Day starts with weekday lord's Choghadiya index:
  const DAY_CHOG_START = [0, 3, 6, 2, 5, 1, 4]; // Sun=Udveg, Mon=Amrit, Tue=Rog, Wed=Labh, Thu=Shubh, Fri=Chal, Sat=Kaal
  const DAY_CHOG_SEQ   = [0, 1, 2, 3, 4, 5, 6]; // forward cycle: Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog
  // Night sequence order: starting with lord based on weekday
  // Sun: Shubh(5), Mon: Chal(1), Tue: Kaal(4), Wed: Udveg(0), Thu: Amrit(3), Fri: Rog(6), Sat: Labh(2)
  const NIGHT_CHOG_SEQ = [5, 3, 1, 6, 4, 2, 0]; // Shubh, Amrit, Chal, Rog, Kaal, Labh, Udveg
  const NIGHT_CHOG_START_POS = [0, 2, 4, 6, 1, 3, 5]; // Index inside NIGHT_CHOG_SEQ for Sun..Sat

  function buildChoghadiya(startMs, endMs, weekday, isNight) {
    const slotDur = (endMs - startMs) / 8;
    const list = [];
    for (let i = 0; i < 8; i++) {
      let chogIdx;
      if (!isNight) {
        const sPos = DAY_CHOG_START[weekday];
        chogIdx = DAY_CHOG_SEQ[(sPos + i) % 7];
      } else {
        const sPos = NIGHT_CHOG_START_POS[weekday];
        chogIdx = NIGHT_CHOG_SEQ[(sPos + i) % 7];
      }
      list.push({
        slot: i + 1,
        chogIdx,
        startMs: startMs + i * slotDur,
        endMs: startMs + (i + 1) * slotDur
      });
    }
    return list;
  }

  // Full Panchang calculation for a local civil date (year, month 0..11, day 1..31)
  function computePanchang(year, month, day, lat, lon, tzHours) {
    const sunToday = getSunTimes(year, month, day, lat, lon, tzHours);

    // Next day's sunrise for Night Choghadiya & Hindu day boundary
    const nextDate = new Date(Date.UTC(year, month, day + 1));
    const sunNext = getSunTimes(
      nextDate.getUTCFullYear(),
      nextDate.getUTCMonth(),
      nextDate.getUTCDate(),
      lat, lon, tzHours
    );

    // Previous day's sunrise for Vriddhi / Kshaya Tithi & civil-day Sankranti boundary
    const prevDate = new Date(Date.UTC(year, month, day - 1));
    const sunPrev = getSunTimes(
      prevDate.getUTCFullYear(),
      prevDate.getUTCMonth(),
      prevDate.getUTCDate(),
      lat, lon, tzHours
    );

    // Fallback to 06:00 / 18:00 local for extreme polar latitudes
    const sunriseMs = sunToday.sunriseMs || (sunToday.localMidnightUtcMs + 6 * 3600000);
    const sunsetMs = sunToday.sunsetMs || (sunToday.localMidnightUtcMs + 18 * 3600000);
    const nextSunriseMs = sunNext.sunriseMs || (sunriseMs + MS_PER_DAY);
    const prevSunriseMs = sunPrev.sunriseMs || (sunriseMs - MS_PER_DAY);
    const solarNoonMs = sunToday.noonMs || ((sunriseMs + sunsetMs) / 2);

    const jdSunrise = msToJD(sunriseMs);
    const jdNextSunrise = msToJD(nextSunriseMs);
    const jdPrevSunrise = msToJD(prevSunriseMs);
    const dayDurMs = sunsetMs - sunriseMs;
    const nightDurMs = nextSunriseMs - sunsetMs;
    const weekday = new Date(Date.UTC(year, month, day)).getUTCDay(); // 0=Sun..6=Sat

    // --- Tithi (Start & End + Kshaya / Vriddhi) ---
    const elong = getElongation(jdSunrise);
    const tithiIdx = Math.floor(elong / 12); // 0..29
    const tithiProgress = (elong % 12) / 12;
    const tithiStartJD = findCrossingJD(getElongation, jdSunrise, (tithiIdx * 12) % 360, 32, -1);
    const tithiEndJD = findCrossingJD(getElongation, jdSunrise, ((tithiIdx + 1) * 12) % 360, 32, 1);
    const tithiStartMs = tithiStartJD ? jdToMs(tithiStartJD) : null;
    const tithiEndMs = tithiEndJD ? jdToMs(tithiEndJD) : null;
    const nextTithiIdx = (tithiIdx + 1) % 30;
    const nextTithiEndJD = (tithiEndJD && tithiEndJD < jdNextSunrise)
      ? findCrossingJD(getElongation, tithiEndJD + 0.005, ((nextTithiIdx + 1) * 12) % 360, 32, 1)
      : null;

    const prevTithiIdx = Math.floor(getElongation(jdPrevSunrise) / 12);
    const tomorrowTithiIdx = Math.floor(getElongation(jdNextSunrise) / 12);
    const forwardGap = (tomorrowTithiIdx - tithiIdx + 30) % 30;
    let tithiStatus = 'normal';
    let kshayaIdx = null;
    if (forwardGap >= 2) {
      tithiStatus = 'kshaya';
      kshayaIdx = (tithiIdx + 1) % 30;
    } else if (tithiIdx === tomorrowTithiIdx || tithiIdx === prevTithiIdx) {
      tithiStatus = 'vriddhi';
    }

    // --- Nakshatra (Start & End) ---
    const moonSid = getSiderealMoon(jdSunrise);
    const nakSpan = 360 / 27;
    const nakIdx = Math.floor(moonSid / nakSpan); // 0..26
    const nakProgress = (moonSid % nakSpan) / nakSpan;
    const nakPada = Math.floor(nakProgress * 4) + 1; // 1..4
    const nakStartJD = findCrossingJD(getSiderealMoon, jdSunrise, (nakIdx * nakSpan) % 360, 32, -1);
    const nakEndJD = findCrossingJD(getSiderealMoon, jdSunrise, ((nakIdx + 1) * nakSpan) % 360, 32, 1);
    const nakStartMs = nakStartJD ? jdToMs(nakStartJD) : null;
    const nakEndMs = nakEndJD ? jdToMs(nakEndJD) : null;
    const nextNakIdx = (nakIdx + 1) % 27;
    const nextNakEndJD = (nakEndJD && nakEndJD < jdNextSunrise)
      ? findCrossingJD(getSiderealMoon, nakEndJD + 0.005, ((nextNakIdx + 1) * nakSpan) % 360, 32, 1)
      : null;

    // --- Yoga (Start & End) ---
    const yogaDeg = getYogaAngle(jdSunrise);
    const yogaIdx = Math.floor(yogaDeg / nakSpan); // 0..26
    const yogaStartJD = findCrossingJD(getYogaAngle, jdSunrise, (yogaIdx * nakSpan) % 360, 32, -1);
    const yogaEndJD = findCrossingJD(getYogaAngle, jdSunrise, ((yogaIdx + 1) * nakSpan) % 360, 32, 1);
    const yogaStartMs = yogaStartJD ? jdToMs(yogaStartJD) : null;
    const yogaEndMs = yogaEndJD ? jdToMs(yogaEndJD) : null;
    const nextYogaIdx = (yogaIdx + 1) % 27;

    // --- Karana (Start & End) ---
    const halfIdx = Math.floor(elong / 6); // 0..59
    const karana1Idx = halfTithiToKaranaIdx(halfIdx);
    const karana1StartJD = findCrossingJD(getElongation, jdSunrise, (halfIdx * 6) % 360, 20, -1);
    const karana1EndJD = findCrossingJD(getElongation, jdSunrise, ((halfIdx + 1) * 6) % 360, 20, 1);
    const karana1StartMs = karana1StartJD ? jdToMs(karana1StartJD) : null;
    const karana1EndMs = karana1EndJD ? jdToMs(karana1EndJD) : null;
    const half2Idx = (halfIdx + 1) % 60;
    const karana2Idx = halfTithiToKaranaIdx(half2Idx);
    const karana2EndJD = karana1EndJD
      ? findCrossingJD(getElongation, karana1EndJD + 0.005, ((half2Idx + 1) * 6) % 360, 20, 1)
      : null;
    const karana2EndMs = karana2EndJD ? jdToMs(karana2EndJD) : null;

    // --- Moon Rashi (Chandra Rashi) ---
    const moonRashiIdx = Math.floor(moonSid / 30);

    // --- Surya Sankranti check (civil day [localMidnight, localMidnight + 24h)) ---
    const jdLocalMid = msToJD(sunToday.localMidnightUtcMs);
    const rashiAtMid = Math.floor(getSiderealSun(jdLocalMid) / 30);
    const rashiAtEnd = Math.floor(getSiderealSun(jdLocalMid + 1.0) / 30);
    let sankranti = { isToday: false, toRashiIdx: null, ms: null };
    if (rashiAtMid !== rashiAtEnd) {
      const targetDeg = ((rashiAtEnd) * 30) % 360;
      const sJD = findCrossingJD(getSiderealSun, jdLocalMid, targetDeg, 26, 1);
      sankranti = {
        isToday: true,
        toRashiIdx: rashiAtEnd,
        ms: sJD ? jdToMs(sJD) : null
      };
    }

    // --- Muhurtas & Inauspicious Windows ---
    const eighth = dayDurMs / 8;
    const makeSlot = (slot1) => ({
      startMs: sunriseMs + (slot1 - 1) * eighth,
      endMs: sunriseMs + slot1 * eighth
    });
    const rahuKaal = makeSlot(RAHU_SLOT[weekday]);
    const yamaganda = makeSlot(YAMAGANDA_SLOT[weekday]);
    const gulikaKaal = makeSlot(GULIKA_SLOT[weekday]);

    // Abhijit Muhurta: 8th of 15 solar-day muhurtas centered at solar noon
    const muhurtaDur = dayDurMs / 15;
    const abhijit = {
      startMs: solarNoonMs - muhurtaDur / 2,
      endMs: solarNoonMs + muhurtaDur / 2,
      isWednesday: weekday === 3
    };

    // Brahma Muhurta: 2 muhurtas (~96 min to ~48 min) before sunrise
    const nightMuhurta = nightDurMs / 15;
    const brahmaMuhurta = {
      startMs: sunriseMs - 2 * nightMuhurta,
      endMs: sunriseMs - 1 * nightMuhurta
    };

    // Sandhya Kala (±36 minutes around Sunrise and Sunset — dawn & dusk twilight)
    const sandhyaHalfMs = 36 * 60000;
    const sandhya = {
      morning: { startMs: sunriseMs - sandhyaHalfMs, endMs: sunriseMs + sandhyaHalfMs },
      evening: { startMs: sunsetMs - sandhyaHalfMs, endMs: sunsetMs + sandhyaHalfMs }
    };

    // Amanta / Purnimanta / Samvat / Ritu / Ayana
    const cal = getLunarCalendarInfo(jdSunrise, year);

    // Tithi at sunset (important for Pradosh!)
    const jdSunset = msToJD(sunsetMs);
    const tithiAtSunset = Math.floor(getElongation(jdSunset) / 12);

    // Check Bhadra (Vishti Karana = 6) active at sunrise or during day
    const hasBhadra = (karana1Idx === 6) || (karana2Idx === 6 && karana1EndMs && karana1EndMs < sunsetMs);

    return {
      date: { year, month, day },
      weekday,
      sunriseMs,
      sunsetMs,
      nextSunriseMs,
      prevSunriseMs,
      solarNoonMs,
      polar: sunToday.polar,
      dayDurationMs: dayDurMs,
      ayanamsaDeg: getLahiriAyanamsa(jdSunrise),
      tithi: {
        idx: tithiIdx, // 0..29
        paksha: tithiIdx < 15 ? 0 : 1, // 0=Shukla, 1=Krishna
        number: (tithiIdx % 15) + 1, // 1..15
        progress: tithiProgress,
        startMs: tithiStartMs,
        endMs: tithiEndMs,
        nextIdx: nextTithiIdx,
        nextStartMs: tithiEndMs,
        nextEndMs: nextTithiEndJD ? jdToMs(nextTithiEndJD) : null,
        spansFullDay: nextTithiEndJD !== null && nextTithiEndJD < jdNextSunrise,
        status: tithiStatus, // 'normal' | 'kshaya' | 'vriddhi'
        kshayaIdx
      },
      tithiAtSunset,
      nakshatra: {
        idx: nakIdx, // 0..26
        pada: nakPada,
        progress: nakProgress,
        startMs: nakStartMs,
        endMs: nakEndMs,
        nextIdx: nextNakIdx,
        nextEndMs: nextNakEndJD ? jdToMs(nextNakEndJD) : null
      },
      yoga: {
        idx: yogaIdx, // 0..26
        startMs: yogaStartMs,
        endMs: yogaEndMs,
        nextIdx: nextYogaIdx
      },
      karana: {
        idx: karana1Idx,
        startMs: karana1StartMs,
        endMs: karana1EndMs,
        nextIdx: karana2Idx,
        nextStartMs: karana1EndMs,
        nextEndMs: karana2EndMs
      },
      sankranti,
      sandhya,
      hasBhadra,
      moonRashiIdx,
      rahuKaal,
      yamaganda,
      gulikaKaal,
      abhijit,
      brahmaMuhurta,
      dayChoghadiya: buildChoghadiya(sunriseMs, sunsetMs, weekday, false),
      nightChoghadiya: buildChoghadiya(sunsetMs, nextSunriseMs, weekday, true),
      cal
    };
  }

  // Exact day difference between two civil dates (a - b)
  function civilDayDiff(dateA, dateB) {
    if (!dateA || !dateB) return null;
    const msA = Date.UTC(dateA.year, dateA.month, dateA.day);
    const msB = Date.UTC(dateB.year, dateB.month, dateB.day);
    return Math.round((msA - msB) / MS_PER_DAY);
  }

  function parseIsoDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [year, month1, day] = iso.split('-').map(Number);
    return { year, month: month1 - 1, day };
  }

  // Exact Shastric Kshaur Karma (क्षौर कर्म) Decision Engine
  // Prescribed (विहित): Wed (3), Fri (5)
  // Prohibited Varas (त्याज्य): Sun (0), Mon (1), Tue (2), Thu (4), Sat (6)
  // Prohibited Tithis (त्याज्य): Chaturthi (4), Ashtami (8), Navami (9), Ekadashi (11), Dwadashi (12), Chaturdashi (14), Purnima (idx 14), Amavasya (idx 29), Surya Sankranti
  // Prohibited Nakshatras (त्याज्य): Krittika (2), Rohini (3), Magha (9), Uttara Phalguni (11), Anuradha (16)
  // Other Prohibitions: Sandhya Kala (sunrise/sunset ±36 min), Night (sunset→sunrise), 9th day from previous Kshaur Karma
  function evaluateKshaurKarma(p, opts) {
    const o = opts || {};
    const w = p.weekday;
    const tNum = p.tithi.number;
    const tIdx = p.tithi.idx;
    const nak = p.nakshatra.idx;

    const prescribedVara = (w === 3 || w === 5); // बुध, शुक्र
    const prohibitedTithiList = [4, 8, 9, 11, 12, 14];
    const isProhibitedTithi = prohibitedTithiList.includes(tNum) || tIdx === 14 || tIdx === 29;
    const isSankranti = Boolean(p.sankranti && p.sankranti.isToday);
    const prohibitedNakList = [2, 3, 9, 11, 16]; // कृत्तिका, रोहिणी, मघा, उत्तरा फाल्गुनी, अनुराधा
    const isProhibitedNak = prohibitedNakList.includes(nak);

    const dayReasons = [];
    const timeWarnings = [];
    const passedReasons = [];

    if (!prescribedVara) {
      dayReasons.push({ code: 'kshaurVaraAvoid', key: 'vara', value: w });
    } else {
      passedReasons.push({ code: 'kshaurVaraGood', key: 'vara', value: w });
    }

    if (tIdx === 14) dayReasons.push({ code: 'purnimaAvoid', key: 'tithi', value: tIdx });
    else if (tIdx === 29) dayReasons.push({ code: 'amavasyaAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 4) dayReasons.push({ code: 'kshaurChaturthiAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 8) dayReasons.push({ code: 'kshaurAshtamiAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 9) dayReasons.push({ code: 'kshaurNavamiAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 11) dayReasons.push({ code: 'ekadashiAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 12) dayReasons.push({ code: 'kshaurDwadashiAvoid', key: 'tithi', value: tIdx });
    else if (tNum === 14) dayReasons.push({ code: 'kshaurChaturdashiAvoid', key: 'tithi', value: tIdx });
    else passedReasons.push({ code: 'tithiGood', key: 'tithi', value: tIdx });

    if (isSankranti) {
      dayReasons.push({ code: 'kshaurSankrantiAvoid', key: 'sankranti', value: p.sankranti.toRashiIdx });
    }

    if (isProhibitedNak) {
      dayReasons.push({ code: 'kshaurNakAvoid', key: 'nakshatra', value: nak });
    } else {
      passedReasons.push({ code: 'nakGood', key: 'nakshatra', value: nak });
    }

    // 9th day from previous Kshaur Karma
    let daysSinceLast = null;
    let isNinthDay = false;
    const lastDate = typeof o.lastKshaurDate === 'string' ? parseIsoDate(o.lastKshaurDate) : o.lastKshaurDate;
    if (lastDate) {
      daysSinceLast = civilDayDiff(p.date, lastDate);
      if (daysSinceLast === 9) {
        isNinthDay = true;
        dayReasons.push({ code: 'kshaurNinthDayAvoid', key: 'ninthDay', value: 9 });
      }
    }

    // Time-of-day check (only when checking live "now" on today's date)
    let isSandhya = false;
    let isNight = false;
    if (typeof o.nowMs === 'number') {
      const n = o.nowMs;
      if (
        (n >= p.sandhya.morning.startMs && n <= p.sandhya.morning.endMs) ||
        (n >= p.sandhya.evening.startMs && n <= p.sandhya.evening.endMs)
      ) {
        isSandhya = true;
        timeWarnings.push({ code: 'kshaurSandhyaAvoid', key: 'sandhya' });
      }
      if (n < p.sunriseMs || n >= p.sunsetMs) {
        isNight = true;
        timeWarnings.push({ code: 'kshaurNightAvoid', key: 'night' });
      }
    }

    const dayAllowed = prescribedVara && !isProhibitedTithi && !isSankranti && !isProhibitedNak && !isNinthDay;
    const nowAllowed = dayAllowed && !isSandhya && !isNight;
    const status = dayAllowed ? (timeWarnings.length ? 'neutral' : 'good') : 'avoid';

    return {
      status,
      dayAllowed,
      nowAllowed,
      prescribedVara,
      isProhibitedTithi,
      isSankranti,
      isProhibitedNak,
      isNinthDay,
      isSandhya,
      isNight,
      daysSinceLast,
      dayReasons,
      timeWarnings,
      passedReasons,
      reasons: dayAllowed
        ? [...passedReasons.map((x) => x.code), ...timeWarnings.map((x) => x.code)]
        : [...dayReasons.map((x) => x.code), ...timeWarnings.map((x) => x.code)]
    };
  }

  // Next 30-day lookahead for auspicious Kshaur Karma days
  function getNextAuspiciousKshaurDays(startYear, startMonth, startDay, lat, lon, tzHours, lastKshaurIso, daysCount) {
    const count = daysCount || 30;
    const results = [];
    for (let d = 0; d < count; d++) {
      const dt = new Date(Date.UTC(startYear, startMonth, startDay + d));
      const y = dt.getUTCFullYear();
      const m = dt.getUTCMonth();
      const day = dt.getUTCDate();
      const p = computePanchang(y, m, day, lat, lon, tzHours);
      const ev = evaluateKshaurKarma(p, { lastKshaurDate: lastKshaurIso });
      if (ev.dayAllowed) {
        results.push({
          date: { year: y, month: m, day },
          daysFromStart: d,
          weekday: p.weekday,
          tithiIdx: p.tithi.idx,
          paksha: p.tithi.paksha,
          nakIdx: p.nakshatra.idx,
          daytimeWindow: { startMs: p.sandhya.morning.endMs, endMs: p.sandhya.evening.startMs },
          daysSinceLast: ev.daysSinceLast
        });
      }
    }
    return results;
  }

  // Evaluate daily classical suitability for Kshaur Karma, Vidyarambh, Vivah Muhurta, etc.
  function evaluateMuhurtas(p, opts) {
    const w = p.weekday; // 0=Sun..6=Sat
    const tNum = p.tithi.number; // 1..15
    const tIdx = p.tithi.idx; // 0..29 (14=Purnima, 29=Amavasya)
    const nak = p.nakshatra.idx; // 0..26
    const sunRashi = p.cal.sunRashiIdx; // 0=Mesha..11=Meena
    const masaAmanta = p.cal.amantaIdx; // 0=Chaitra..11=Phalguna
    const isAdhika = p.cal.isAdhika;

    // Rikta tithis: 4, 9, 14
    const isRikta = (tNum === 4 || tNum === 9 || tNum === 14);

    // 1. Kshaur Karma — delegates strictly to exact Shastric engine
    const kshaurEval = evaluateKshaurKarma(p, opts || {});

    // 2. Vidyarambh (Initiation into learning)
    const vidyaAnadhyaya = (tNum === 1 || tNum === 8 || tNum === 14 || tIdx === 14 || tIdx === 29);
    const vidyaGoodVara = [1, 3, 4, 5].includes(w);
    const vidyaBadVara = [2, 6].includes(w);
    const vidyaGoodTithi = [2, 3, 5, 6, 7, 10, 11, 12, 13].includes(tNum);
    const vidyaGoodNak = [0, 3, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26].includes(nak);
    let vidyaStatus = 'neutral';
    const vidyaReasons = [];
    if (vidyaAnadhyaya || p.hasBhadra) {
      vidyaStatus = 'avoid';
      if (vidyaAnadhyaya) vidyaReasons.push('anadhyayaAvoid');
      if (p.hasBhadra) vidyaReasons.push('bhadraAvoid');
    } else if (vidyaBadVara) {
      vidyaStatus = 'avoid';
      vidyaReasons.push('varaAvoid');
    } else if (vidyaGoodVara && vidyaGoodTithi && vidyaGoodNak) {
      vidyaStatus = 'good';
      vidyaReasons.push('varaGood', 'tithiGood', 'nakGood');
    } else if (vidyaGoodVara && vidyaGoodTithi) {
      vidyaStatus = 'neutral';
      vidyaReasons.push('varaGood', 'tithiGood', 'nakMixed');
    } else {
      vidyaStatus = 'neutral';
      if (!vidyaGoodNak) vidyaReasons.push('nakMixed');
      if (!vidyaGoodTithi) vidyaReasons.push('tithiMixed');
    }

    // 3. Vivah Muhurta (Marriage — general classical screening; Acharya lagna check always advised)
    const isKharmas = (sunRashi === 8 || sunRashi === 11);
    const isChaturmas = (
      (masaAmanta === 3 && p.tithi.paksha === 0 && tNum >= 11) ||
      (masaAmanta === 3 && p.tithi.paksha === 1) ||
      masaAmanta === 4 || masaAmanta === 5 || masaAmanta === 6 ||
      (masaAmanta === 7 && p.tithi.paksha === 0 && tNum <= 10)
    );
    const vivahGoodNak = [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26].includes(nak);
    const vivahGoodTithi = [2, 3, 5, 7, 10, 11, 12, 13].includes(tNum) && tIdx !== 14 && tIdx !== 29;
    const vivahGoodVara = [0, 1, 3, 4, 5].includes(w);
    let vivahStatus = 'neutral';
    const vivahReasons = [];
    if (isKharmas || isChaturmas || isAdhika || isRikta || tIdx === 29 || p.hasBhadra) {
      vivahStatus = 'avoid';
      if (isKharmas) vivahReasons.push('kharmasAvoid');
      if (isChaturmas) vivahReasons.push('chaturmasAvoid');
      if (isAdhika) vivahReasons.push('adhikaAvoid');
      if (tIdx === 29) vivahReasons.push('amavasyaAvoid');
      else if (isRikta) vivahReasons.push('riktaAvoid');
      if (p.hasBhadra) vivahReasons.push('bhadraAvoid');
    } else if (vivahGoodNak && vivahGoodTithi && vivahGoodVara) {
      vivahStatus = 'good';
      vivahReasons.push('nakGood', 'tithiGood', 'varaGood');
    } else {
      vivahStatus = 'neutral';
      if (vivahGoodNak) vivahReasons.push('nakGood');
      else vivahReasons.push('nakMixed');
      if (!vivahGoodTithi) vivahReasons.push('tithiMixed');
      if (!vivahGoodVara) vivahReasons.push('varaMixed');
    }

    // 4. Yatra (Travel — Dishashool check)
    const yatraGoodNak = [0, 4, 6, 7, 12, 14, 16, 21, 22, 26].includes(nak);
    const yatraStatus = (isRikta || p.hasBhadra) ? 'avoid' : (yatraGoodNak ? 'good' : 'neutral');
    const yatraReasons = [];
    if (isRikta) yatraReasons.push('riktaAvoid');
    if (p.hasBhadra) yatraReasons.push('bhadraAvoid');
    if (yatraGoodNak) yatraReasons.push('nakGood');

    // 5. Griha Pravesh (Housewarming)
    const gpGoodNak = [3, 4, 11, 16, 20, 21, 22, 23, 25, 26].includes(nak);
    const gpStatus = (isKharmas || isChaturmas || isAdhika || isRikta || tIdx === 29 || p.hasBhadra || w === 2 || w === 0)
      ? 'avoid'
      : (gpGoodNak && vivahGoodTithi ? 'good' : 'neutral');
    const gpReasons = [];
    if (isKharmas) gpReasons.push('kharmasAvoid');
    if (isChaturmas) gpReasons.push('chaturmasAvoid');
    if (isRikta) gpReasons.push('riktaAvoid');
    if (gpGoodNak) gpReasons.push('nakGood');

    // 6. Kraya / Vahana (Purchase / Vehicle)
    const krGoodNak = [0, 3, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26].includes(nak);
    const krStatus = (isRikta || p.hasBhadra || tIdx === 29) ? 'avoid' : ((krGoodNak && [1, 3, 4, 5].includes(w)) ? 'good' : 'neutral');
    const krReasons = [];
    if (krGoodNak) krReasons.push('nakGood');
    if (isRikta || tIdx === 29) krReasons.push('riktaAvoid');
    if (p.hasBhadra) krReasons.push('bhadraAvoid');

    return {
      kshaur: { status: kshaurEval.status, reasons: kshaurEval.reasons, detail: kshaurEval },
      vidyarambh: { status: vidyaStatus, reasons: vidyaReasons },
      vivah: { status: vivahStatus, reasons: vivahReasons },
      yatra: { status: yatraStatus, reasons: yatraReasons },
      grihapravesh: { status: gpStatus, reasons: gpReasons },
      kraya: { status: krStatus, reasons: krReasons }
    };
  }

  // 60-day Vrat Radar: Ekadashi, Pradosh, Purnima, Amavasya (backward-compatible)
  function computeVratRadar(startYear, startMonth, startDay, lat, lon, tzHours, daysCount) {
    const count = daysCount || 60;
    const events = [];
    let lastEkadashiDay = -30;
    let lastPradoshDay = -30;
    let lastPurnimaDay = -30;
    let lastAmavasyaDay = -30;

    for (let d = 0; d < count; d++) {
      const dt = new Date(Date.UTC(startYear, startMonth, startDay + d));
      const y = dt.getUTCFullYear();
      const m = dt.getUTCMonth();
      const day = dt.getUTCDate();
      const p = computePanchang(y, m, day, lat, lon, tzHours);

      const tIdx = p.tithi.idx;
      const tAtSunset = p.tithiAtSunset;
      const amantaIdx = p.cal.amantaIdx;
      const purnimantaIdx = p.cal.purnimantaIdx;

      const isSunriseEkadashi = (tIdx === 10 || tIdx === 25);
      const isKshayaEkadashi = (
        (tIdx === 9 || tIdx === 24) &&
        p.tithi.endMs !== null &&
        p.tithi.endMs < p.nextSunriseMs &&
        p.tithi.nextEndMs !== null &&
        p.tithi.nextEndMs < p.nextSunriseMs
      );
      if ((isSunriseEkadashi || isKshayaEkadashi) && (d - lastEkadashiDay > 7)) {
        const effIdx = isSunriseEkadashi ? tIdx : tIdx + 1;
        events.push({
          type: 'ekadashi',
          date: { year: y, month: m, day },
          daysFromStart: d,
          weekday: p.weekday,
          paksha: effIdx === 10 ? 0 : 1,
          amantaIdx,
          purnimantaIdx,
          isAdhika: p.cal.isAdhika,
          endMs: isSunriseEkadashi ? p.tithi.endMs : p.tithi.nextEndMs
        });
        lastEkadashiDay = d;
      }

      if ((tAtSunset === 12 || tAtSunset === 27) && (d - lastPradoshDay > 7)) {
        const sunsetTithiEndJD = findCrossingJD(getElongation, msToJD(p.sunsetMs), ((tAtSunset + 1) * 12) % 360, 28, 1);
        events.push({
          type: 'pradosh',
          date: { year: y, month: m, day },
          daysFromStart: d,
          weekday: p.weekday,
          paksha: tAtSunset === 12 ? 0 : 1,
          amantaIdx,
          purnimantaIdx,
          isAdhika: p.cal.isAdhika,
          endMs: sunsetTithiEndJD ? jdToMs(sunsetTithiEndJD) : null
        });
        lastPradoshDay = d;
      }

      const isPurnimaDay = (tIdx === 14) || (tAtSunset === 14);
      if (isPurnimaDay && (d - lastPurnimaDay > 20)) {
        const refEnd = tIdx === 14
          ? p.tithi.endMs
          : jdToMs(findCrossingJD(getElongation, msToJD(p.sunsetMs), 180, 28, 1) || msToJD(p.sunsetMs));
        events.push({
          type: 'purnima',
          date: { year: y, month: m, day },
          daysFromStart: d,
          weekday: p.weekday,
          paksha: 0,
          amantaIdx,
          purnimantaIdx,
          isAdhika: p.cal.isAdhika,
          endMs: refEnd
        });
        lastPurnimaDay = d;
      }

      const isAmavasyaDay = (tIdx === 29) || (tAtSunset === 29);
      if (isAmavasyaDay && (d - lastAmavasyaDay > 20)) {
        const refEnd = tIdx === 29
          ? p.tithi.endMs
          : jdToMs(findCrossingJD(getElongation, msToJD(p.sunsetMs), 0, 28, 1) || msToJD(p.sunsetMs));
        events.push({
          type: 'amavasya',
          date: { year: y, month: m, day },
          daysFromStart: d,
          weekday: p.weekday,
          paksha: 1,
          amantaIdx,
          purnimantaIdx,
          isAdhika: p.cal.isAdhika,
          endMs: refEnd
        });
        lastAmavasyaDay = d;
      }
    }

    return events;
  }

  // Extended multi-category Vrat & Parva Calendar (6–12 months) for Reminders & .ics export
  function computeVratCalendar(startYear, startMonth, startDay, lat, lon, tzHours, daysCount) {
    const count = daysCount || 365;
    const events = [];
    const lastDay = {
      ekadashi: -30, pradosh: -30, purnima: -30, amavasya: -30,
      ashtami: -30, chaturdashi: -30, sankashti: -30, vinayaka: -30, sankranti: -30
    };

    for (let d = 0; d < count; d++) {
      const dt = new Date(Date.UTC(startYear, startMonth, startDay + d));
      const y = dt.getUTCFullYear();
      const m = dt.getUTCMonth();
      const day = dt.getUTCDate();
      const p = computePanchang(y, m, day, lat, lon, tzHours);
      const tIdx = p.tithi.idx;
      const tAtSunset = p.tithiAtSunset;
      const base = {
        date: { year: y, month: m, day },
        daysFromStart: d,
        weekday: p.weekday,
        amantaIdx: p.cal.amantaIdx,
        purnimantaIdx: p.cal.purnimantaIdx,
        isAdhika: p.cal.isAdhika
      };

      // Ekadashi
      const isSunEk = (tIdx === 10 || tIdx === 25);
      const isKshEk = ((tIdx === 9 || tIdx === 24) && p.tithi.endMs !== null && p.tithi.endMs < p.nextSunriseMs && p.tithi.nextEndMs !== null && p.tithi.nextEndMs < p.nextSunriseMs);
      if ((isSunEk || isKshEk) && (d - lastDay.ekadashi > 7)) {
        const eff = isSunEk ? tIdx : tIdx + 1;
        events.push({ ...base, type: 'ekadashi', paksha: eff === 10 ? 0 : 1, endMs: isSunEk ? p.tithi.endMs : p.tithi.nextEndMs });
        lastDay.ekadashi = d;
      }

      // Pradosh (Trayodashi at sunset)
      if ((tAtSunset === 12 || tAtSunset === 27) && (d - lastDay.pradosh > 7)) {
        events.push({ ...base, type: 'pradosh', paksha: tAtSunset === 12 ? 0 : 1, endMs: null });
        lastDay.pradosh = d;
      }

      // Purnima
      if ((tIdx === 14 || tAtSunset === 14) && (d - lastDay.purnima > 20)) {
        events.push({ ...base, type: 'purnima', paksha: 0, endMs: p.tithi.endMs });
        lastDay.purnima = d;
      }

      // Amavasya
      if ((tIdx === 29 || tAtSunset === 29) && (d - lastDay.amavasya > 20)) {
        events.push({ ...base, type: 'amavasya', paksha: 1, endMs: p.tithi.endMs });
        lastDay.amavasya = d;
      }

      // Ashtami (Durga Ashtami = Shukla 8 / idx 7, Kalashtami = Krishna 8 / idx 22)
      if ((tIdx === 7 || tIdx === 22) && (d - lastDay.ashtami > 7)) {
        events.push({ ...base, type: 'ashtami', paksha: tIdx === 7 ? 0 : 1, endMs: p.tithi.endMs });
        lastDay.ashtami = d;
      }

      // Chaturdashi (Masik Shivaratri = Krishna 14 / idx 28 at night/sunset or sunrise)
      if ((tIdx === 28 || tAtSunset === 28) && (d - lastDay.chaturdashi > 20)) {
        events.push({ ...base, type: 'chaturdashi', paksha: 1, endMs: p.tithi.endMs });
        lastDay.chaturdashi = d;
      }

      // Sankashti Chaturthi (Krishna 4 / idx 18 at sunset/moonrise)
      if ((tAtSunset === 18 || (tIdx === 18 && tAtSunset !== 19)) && (d - lastDay.sankashti > 20)) {
        events.push({ ...base, type: 'sankashti', paksha: 1, endMs: p.tithi.endMs });
        lastDay.sankashti = d;
      }

      // Vinayaka Chaturthi (Shukla 4 / idx 3)
      if (tIdx === 3 && (d - lastDay.vinayaka > 20)) {
        events.push({ ...base, type: 'vinayaka', paksha: 0, endMs: p.tithi.endMs });
        lastDay.vinayaka = d;
      }

      // Surya Sankranti
      if (p.sankranti && p.sankranti.isToday && (d - lastDay.sankranti > 20)) {
        events.push({ ...base, type: 'sankranti', toRashiIdx: p.sankranti.toRashiIdx, eventMs: p.sankranti.ms });
        lastDay.sankranti = d;
      }
    }

    // Add Grahan (Eclipses) inside range
    if (global.SP && global.SP.Grahan) {
      const startMs = Date.UTC(startYear, startMonth, startDay, 0, 0, 0) - tzHours * 3600000;
      const endMs = startMs + count * MS_PER_DAY;
      const eclipses = global.SP.Grahan.getAllEclipses(lat, lon);
      for (const ec of eclipses) {
        if (ec.sparshaMs >= startMs && ec.sparshaMs <= endMs) {
          const shifted = new Date(ec.maxMs + tzHours * 3600000);
          const ed = { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth(), day: shifted.getUTCDate() };
          events.push({
            type: 'grahan',
            date: ed,
            daysFromStart: civilDayDiff(ed, { year: startYear, month: startMonth, day: startDay }),
            weekday: shifted.getUTCDay(),
            eclipse: ec
          });
        }
      }
      events.sort((a, b) => a.daysFromStart - b.daysFromStart);
    }

    return events;
  }

  // Format a UTC ms timestamp in target fixed timezone offset (hours)
  function formatTimeInTZ(ms, tzHours, use24h) {
    if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
    const shifted = new Date(ms + tzHours * 3600000);
    let h = shifted.getUTCHours();
    const m = shifted.getUTCMinutes();
    if (use24h) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    const suffix = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
  }

  // Format full local Date & Time (e.g. "23 Dec, 10:49 AM" or "२३ दिस, १०:४९ AM")
  function formatDateTimeInTZ(ms, tzHours, use24h, monthShortNames, toDevaFn) {
    if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
    const shifted = new Date(ms + tzHours * 3600000);
    const d = shifted.getUTCDate();
    const m = shifted.getUTCMonth();
    const mLabel = monthShortNames ? monthShortNames[m] : String(m + 1).padStart(2, '0');
    const dLabel = toDevaFn ? toDevaFn(d) : String(d);
    const tLabel = formatTimeInTZ(ms, tzHours, use24h);
    return `${dLabel} ${mLabel}, ${tLabel}`;
  }

  // Format end time with "+1" / next-day marker if it crosses midnight relative to selected civil date
  function formatEndTimeWithDay(ms, civilDate, tzHours, nextDayLabel, use24h) {
    if (ms === null || ms === undefined || Number.isNaN(ms)) return '—';
    const shifted = new Date(ms + tzHours * 3600000);
    const tStr = formatTimeInTZ(ms, tzHours, use24h);
    const sameDay =
      shifted.getUTCFullYear() === civilDate.year &&
      shifted.getUTCMonth() === civilDate.month &&
      shifted.getUTCDate() === civilDate.day;
    if (!sameDay) {
      return `${tStr} (${nextDayLabel || '+1d'})`;
    }
    return tStr;
  }

  // Compute live Tithi progress for an arbitrary timestamp ms (clamped 0..100%)
  function getTithiStateAtMs(ms) {
    const jd = msToJD(ms);
    const elong = getElongation(jd);
    const idx = Math.floor(elong / 12);
    const progress = (elong % 12) / 12;
    const startJD = findCrossingJD(getElongation, jd, (idx * 12) % 360, 32, -1);
    const endJD = findCrossingJD(getElongation, jd, ((idx + 1) * 12) % 360, 32, 1);
    return {
      idx,
      paksha: idx < 15 ? 0 : 1,
      number: (idx % 15) + 1,
      progress,
      startMs: startJD ? jdToMs(startJD) : null,
      endMs: endJD ? jdToMs(endJD) : null
    };
  }

  // Format degree to D° M' S"
  function formatDMS(deg) {
    const d = Math.floor(deg);
    const remM = (deg - d) * 60;
    const m = Math.floor(remM);
    const s = Math.round((remM - m) * 60);
    return `${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
  }

  global.SP = global.SP || {};
  global.SP.Astronomy = {
    msToJD,
    jdToMs,
    getLahiriAyanamsa,
    getSolarLongitude,
    getLunarLongitude,
    getElongation,
    getSiderealSun,
    getSiderealMoon,
    getSunTimes,
    computePanchang,
    evaluateKshaurKarma,
    getNextAuspiciousKshaurDays,
    evaluateMuhurtas,
    computeVratRadar,
    computeVratCalendar,
    getTithiStateAtMs,
    civilDayDiff,
    parseIsoDate,
    formatTimeInTZ,
    formatDateTimeInTZ,
    formatEndTimeWithDay,
    formatDMS
  };
})(window);
