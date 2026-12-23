/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — High-Resolution HTML5 Canvas Share Card Generator
 * Produces WhatsApp-ready PNG cards (1080x1350 portrait / 1080x1080 square)
 * Footer: Shri Panchangam • Shriradhakrishnasharnam Informatics
 * Live URL: https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/
 */
(function (global) {
  'use strict';

  const LIVE_URL = 'https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/';
  const FOOTER_CREDIT = 'Shri Panchangam • Shriradhakrishnasharnam Informatics';

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawMandalaArc(ctx, cx, cy, outerR, color, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.6;
    const petals = 16;
    for (let i = 0; i < petals; i++) {
      ctx.rotate((Math.PI * 2) / petals);
      ctx.beginPath();
      ctx.moveTo(outerR * 0.55, 0);
      ctx.quadraticCurveTo(outerR * 0.8, -outerR * 0.16, outerR, 0);
      ctx.quadraticCurveTo(outerR * 0.8, outerR * 0.16, outerR * 0.55, 0);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 1.03, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawShriBadge(ctx, cx, cy, size) {
    const half = size / 2;
    const grad = ctx.createLinearGradient(cx - half, cy - half, cx + half, cy + half);
    grad.addColorStop(0, '#FF8F00');
    grad.addColorStop(0.52, '#D84315');
    grad.addColorStop(1, '#880E4F');
    ctx.save();
    roundRectPath(ctx, cx - half, cy - half, size, size, size * 0.22);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFD54F';
    ctx.stroke();

    ctx.fillStyle = '#FFF8E1';
    ctx.font = `700 ${Math.round(size * 0.48)}px "Noto Serif Devanagari", "Noto Sans Devanagari", "Nirmala UI", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('श्री', cx, cy + size * 0.04);
    ctx.restore();
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 4 && ctx.measureText(t + '…').width > maxWidth) {
      t = t.slice(0, -1);
    }
    return t + '…';
  }

  async function renderCard(canvas, p, options) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) { /* ignore offline font errors */ }
    }

    const D = global.SP.Data;
    const A = global.SP.Astronomy;
    const N = D.NAMES;
    const lang = options.lang || 'hi';
    const t = D.I18N[lang];
    const theme = options.theme || 'parchment'; // 'parchment' | 'night'
    const format = options.format || 'portrait'; // 'portrait' | 'square'
    const city = options.city;
    const tz = city.tz;
    const convention = options.convention || 'purnimanta';

    const W = 1080;
    const H = format === 'square' ? 1080 : 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const isNight = theme === 'night';
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isNight) {
      bgGrad.addColorStop(0, '#1A1110');
      bgGrad.addColorStop(0.5, '#261414');
      bgGrad.addColorStop(1, '#120C0E');
    } else {
      bgGrad.addColorStop(0, '#FFFDF7');
      bgGrad.addColorStop(0.5, '#FFF5E4');
      bgGrad.addColorStop(1, '#FCEBD2');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle sacred mandala watermark behind header
    drawMandalaArc(ctx, W / 2, format === 'square' ? 130 : 175, format === 'square' ? 210 : 250, isNight ? '#FFD54F' : '#C6531A', isNight ? 0.08 : 0.09);

    // Double ornamental border
    const pad = 28;
    roundRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
    ctx.lineWidth = 4;
    ctx.strokeStyle = isNight ? '#D99B26' : '#B73212';
    ctx.stroke();

    roundRectPath(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, H - (pad + 12) * 2, 18);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isNight ? 'rgba(255,213,79,0.55)' : 'rgba(183,50,18,0.42)';
    ctx.stroke();

    // Header stripe accent
    const headerGrad = ctx.createLinearGradient(pad + 12, 0, W - pad - 12, 0);
    headerGrad.addColorStop(0, '#880E4F');
    headerGrad.addColorStop(0.5, '#D84315');
    headerGrad.addColorStop(1, '#FF8F00');
    ctx.fillStyle = headerGrad;
    roundRectPath(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, 12, 6);
    ctx.fill();

    const textPrimary = isNight ? '#FFF4DE' : '#2A140B';
    const textMuted = isNight ? '#D7C1A1' : '#6A4432';
    const accent = isNight ? '#FFD54F' : '#A52A0A';
    const panelBg = isNight ? 'rgba(255,244,222,0.06)' : 'rgba(255,255,255,0.72)';
    const panelBorder = isNight ? 'rgba(255,213,79,0.28)' : 'rgba(183,50,18,0.20)';

    const serifFont = '"Noto Serif Devanagari", "Noto Sans Devanagari", "Nirmala UI", Georgia, serif';
    const sansFont = '"Noto Sans Devanagari", "Nirmala UI", system-ui, sans-serif';

    // Badge + Title
    const badgeY = format === 'square' ? 112 : 132;
    drawShriBadge(ctx, W / 2, badgeY, format === 'square' ? 84 : 96);

    let y = badgeY + (format === 'square' ? 76 : 90);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent;
    ctx.font = `700 ${format === 'square' ? 46 : 54}px ${serifFont}`;
    ctx.fillText(t.appTitle, W / 2, y);

    y += format === 'square' ? 44 : 52;
    const gregMonth = N.gregMonths[lang][p.date.month];
    const dayStr = lang === 'en' ? String(p.date.day) : D.toDevaNum(p.date.day);
    const yrStr = lang === 'en' ? String(p.date.year) : D.toDevaNum(p.date.year);
    const varaStr = N.vara[lang][p.weekday];
    ctx.fillStyle = textPrimary;
    ctx.font = `600 ${format === 'square' ? 28 : 32}px ${sansFont}`;
    ctx.fillText(`${varaStr} • ${dayStr} ${gregMonth} ${yrStr}`, W / 2, y);

    y += format === 'square' ? 36 : 42;
    const masaIdx = convention === 'amanta' ? p.cal.amantaIdx : p.cal.purnimantaIdx;
    const masaName = (p.cal.isAdhika ? t.adhikaPrefix + ' ' : '') + N.masa[lang][masaIdx];
    const pakshaName = N.paksha[lang][p.tithi.paksha];
    const vsNum = lang === 'en' ? String(p.cal.vikramSamvat) : D.toDevaNum(p.cal.vikramSamvat);
    const cityName = city.custom ? city.label : (city.name[lang] || city.name.en);
    ctx.fillStyle = textMuted;
    ctx.font = `500 ${format === 'square' ? 22 : 25}px ${sansFont}`;
    ctx.fillText(fitText(ctx, `${cityName}  |  ${t.vikramSamvat} ${vsNum}  •  ${masaName}, ${pakshaName}`, W - 150), W / 2, y);

    // Thin divider
    y += format === 'square' ? 26 : 34;
    ctx.beginPath();
    ctx.moveTo(96, y);
    ctx.lineTo(W - 96, y);
    ctx.strokeStyle = panelBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Primary 5-limb Panchang grid
    const tithiName = p.tithi.idx === 29 ? N.amavasya[lang] : N.tithi15[lang][p.tithi.idx % 15];
    const tithiEnd = A.formatEndTimeWithDay(p.tithi.endMs, p.date, tz, t.nextDayShort);
    const nakName = N.nakshatra[lang][p.nakshatra.idx];
    const nakEnd = A.formatEndTimeWithDay(p.nakshatra.endMs, p.date, tz, t.nextDayShort);
    const yogaName = N.yoga[lang][p.yoga.idx];
    const yogaEnd = A.formatEndTimeWithDay(p.yoga.endMs, p.date, tz, t.nextDayShort);
    const karName = N.karana[lang][p.karana.idx];
    const karEnd = A.formatEndTimeWithDay(p.karana.endMs, p.date, tz, t.nextDayShort);

    const rows = [
      { label: t.tithi, value: `${pakshaName} ${tithiName}`, sub: `${t.until}: ${tithiEnd}` },
      { label: t.nakshatra, value: `${nakName} (${t.pada} ${lang === 'en' ? p.nakshatra.pada : D.toDevaNum(p.nakshatra.pada)})`, sub: `${t.until}: ${nakEnd}` },
      { label: t.yoga, value: yogaName, sub: `${t.until}: ${yogaEnd}` },
      { label: t.karana, value: karName, sub: `${t.until}: ${karEnd}` }
    ];

    const panelX = 76;
    const panelW = W - panelX * 2;
    const rowH = format === 'square' ? 86 : 108;
    const rowGap = format === 'square' ? 14 : 18;
    y += format === 'square' ? 22 : 30;

    for (const row of rows) {
      roundRectPath(ctx, panelX, y, panelW, rowH, 16);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = panelBorder;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      ctx.font = `700 ${format === 'square' ? 20 : 22}px ${sansFont}`;
      ctx.fillText(row.label, panelX + 26, y + rowH * 0.34);

      ctx.fillStyle = textPrimary;
      ctx.font = `700 ${format === 'square' ? 26 : 31}px ${serifFont}`;
      ctx.fillText(fitText(ctx, row.value, panelW - 52 - 220), panelX + 26, y + rowH * 0.70);

      ctx.textAlign = 'right';
      ctx.fillStyle = textMuted;
      ctx.font = `500 ${format === 'square' ? 19 : 21}px ${sansFont}`;
      ctx.fillText(row.sub, panelX + panelW - 24, y + rowH * 0.68);

      y += rowH + rowGap;
    }

    // 4-box Sun & Muhurta strip
    const boxGap = 16;
    const boxW = (panelW - boxGap) / 2;
    const boxH = format === 'square' ? 84 : 98;
    const timingBoxes = [
      { label: `☀ ${t.sunrise} / ${t.sunset}`, value: `${A.formatTimeInTZ(p.sunriseMs, tz)}  •  ${A.formatTimeInTZ(p.sunsetMs, tz)}`, color: isNight ? '#FFD54F' : '#B45309' },
      { label: `✦ ${t.abhijitMuhurta}`, value: p.abhijit.isWednesday ? t.cautionTag : `${A.formatTimeInTZ(p.abhijit.startMs, tz)} – ${A.formatTimeInTZ(p.abhijit.endMs, tz)}`, color: isNight ? '#86EFAC' : '#166534' },
      { label: `⚠ ${t.rahuKaal}`, value: `${A.formatTimeInTZ(p.rahuKaal.startMs, tz)} – ${A.formatTimeInTZ(p.rahuKaal.endMs, tz)}`, color: isNight ? '#FCA5A5' : '#991B1B' },
      { label: `☾ ${t.moonRashi} / ${t.ritu}`, value: `${N.rashi[lang][p.moonRashiIdx]}  •  ${N.ritu[lang][p.cal.rituIdx]}`, color: accent }
    ];

    y += 4;
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const r = Math.floor(i / 2);
      const bx = panelX + col * (boxW + boxGap);
      const by = y + r * (boxH + boxGap);
      roundRectPath(ctx, bx, by, boxW, boxH, 14);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = panelBorder;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = timingBoxes[i].color;
      ctx.font = `700 ${format === 'square' ? 18 : 20}px ${sansFont}`;
      ctx.fillText(timingBoxes[i].label, bx + boxW / 2, by + boxH * 0.34);

      ctx.fillStyle = textPrimary;
      ctx.font = `600 ${format === 'square' ? 20 : 23}px ${sansFont}`;
      ctx.fillText(fitText(ctx, timingBoxes[i].value, boxW - 24), bx + boxW / 2, by + boxH * 0.70);
    }

    // Portrait extra: next major Vrat or Samvatsara/Ayana line
    y += boxH * 2 + boxGap + (format === 'square' ? 16 : 30);
    if (format !== 'square') {
      const samvatsara = N.samvatsara[lang === 'en' ? 'en' : 'sa'][p.cal.samvatsaraIdx];
      ctx.textAlign = 'center';
      ctx.fillStyle = textMuted;
      ctx.font = `500 22px ${sansFont}`;
      ctx.fillText(`${t.samvatsara}: ${samvatsara}  •  ${N.ayana[lang][p.cal.ayanaIdx]}  •  ${t.ayanamsa}: ${A.formatDMS(p.ayanamsaDeg)}`, W / 2, y + 18);
      y += 58;
    }

    // Footer branding (exact required string + live GitHub Pages URL)
    const footerBottom = H - 72;
    ctx.beginPath();
    ctx.moveTo(96, footerBottom - 44);
    ctx.lineTo(W - 96, footerBottom - 44);
    ctx.strokeStyle = panelBorder;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `700 ${format === 'square' ? 22 : 24}px ${serifFont}`;
    ctx.fillText(FOOTER_CREDIT, W / 2, footerBottom - 10);

    ctx.fillStyle = textMuted;
    ctx.font = `500 ${format === 'square' ? 16 : 18}px ${sansFont}`;
    ctx.fillText(LIVE_URL, W / 2, footerBottom + 20);
  }

  function downloadCanvasPNG(canvas, dateStr) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shri-panchangam-${dateStr}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve(true);
      }, 'image/png');
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  global.SP = global.SP || {};
  global.SP.ShareCard = {
    LIVE_URL,
    FOOTER_CREDIT,
    renderCard,
    downloadCanvasPNG,
    canvasToBlob
  };
})(window);
