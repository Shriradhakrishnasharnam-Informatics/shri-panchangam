/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Classical Sanskrit Sankalpa Generator
 * Grammatically accurate vibhakti, gender agreement & sandhi.
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function (global) {
  'use strict';

  const RASHI_STEM = [
    'मेष', 'वृषभ', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनुर्', 'मकर', 'कुम्भ', 'मीन'
  ];

  const PURPOSES = {
    daily: {
      sa: 'मम कायिकवाचिकमानसिक-सकलपापक्षयपूर्वकं श्रीपरमेश्वरप्रीत्यर्थं नित्यभगवत्पूजनम् अहं करिष्ये।'
    },
    ekadashi: {
      sa: 'मम सकलपापक्षयपूर्वकं श्रीलक्ष्मीनारायणप्रीत्यर्थं विष्णुसायुज्यप्राप्त्यर्थं च एकादशीव्रतम् अहं करिष्ये।'
    },
    pradosh: {
      sa: 'मम सकलमनोरथसिद्ध्यर्थं श्रीसाम्बसदाशिवप्रीत्यर्थं च प्रदोषव्रतम् अहं करिष्ये।'
    },
    purnima: {
      sa: 'मम सपरिवारस्य आयुः-आरोग्य-ऐश्वर्य-अभिवृद्ध्यर्थं श्रीसत्यनारायणप्रीत्यर्थं च पूर्णिमापूजनम् अहं करिष्ये।'
    },
    gayatri: {
      sa: 'मम मेधा-तेजः-सद्ज्ञान-अभिवृद्ध्यर्थं श्रीगायत्री-महामन्त्रजपानुष्ठानम् अहं करिष्ये।'
    },
    custom: {
      sa: ''
    }
  };

  function cleanGotra(raw) {
    if (!raw) return '';
    return raw.trim().replace(/(गोत्रः|गोत्रा|गोत्र|गोत्रोत्पन्नः|गोत्रोत्पन्ना)$/u, '').trim();
  }

  function cleanName(raw) {
    if (!raw) return '';
    return raw.trim();
  }

  function buildSankalpa(p, options) {
    const D = global.SP.Data;
    const N = D.NAMES;
    const deva = D.toDevaNum;

    const mode = options.mode || 'detailed'; // 'short' | 'detailed'
    const convention = options.convention || 'purnimanta'; // 'purnimanta' | 'amanta'
    const city = options.city;
    const customKshetra = (options.kshetra || '').trim();
    const gotraRaw = cleanGotra(options.gotra);
    const nameRaw = cleanName(options.name);
    const suffix = options.suffix || 'none';
    const purposeKey = options.purpose || 'daily';
    const customPurpose = (options.customPurpose || '').trim();

    const masaIdx = convention === 'amanta' ? p.cal.amantaIdx : p.cal.purnimantaIdx;
    const masaLoc = (p.cal.isAdhika ? 'अधिक' : '') + N.masaLoc[masaIdx];
    const masaShort = (p.cal.isAdhika ? 'अधिक' : '') + N.masa.sa[masaIdx];
    const samvatsaraSa = N.samvatsara.sa[p.cal.samvatsaraIdx] || '';
    const ayanaLoc = N.ayanaLoc[p.cal.ayanaIdx];
    const rituLoc = N.rituLoc[p.cal.rituIdx];
    const pakshaLoc = N.pakshaLoc[p.tithi.paksha];

    // Tithi locative index: 0..14 (Shukla 1..Purnima), 15 = Amavasya
    const tithiLocIdx = p.tithi.idx === 29 ? 15 : (p.tithi.idx === 14 ? 14 : p.tithi.idx % 15);
    const tithiLoc = N.tithiLoc[tithiLocIdx];
    const varaAdj = N.varaSankalpa[p.weekday];
    const nakStem = N.nakshatraStem[p.nakshatra.idx];
    const yogaStem = N.yogaStem[p.yoga.idx];
    const karanaStem = N.karanaStem[p.karana.idx];
    const sunRashi = RASHI_STEM[p.cal.sunRashiIdx];
    const moonRashi = RASHI_STEM[p.moonRashiIdx];

    const kshetraPhrase = customKshetra || (city && city.kshetra ? city.kshetra : 'भारतवर्षे');
    const vsDeva = deva(p.cal.vikramSamvat);
    const shakaDeva = deva(p.cal.shakaSamvat);

    // Optional identity clause with proper gender inflection
    const isFem = suffix === 'devi';
    let identityClause = '';
    const partsId = [];
    if (gotraRaw) {
      partsId.push(`${gotraRaw}गोत्रोत्पन्न${isFem ? 'ा' : 'ः'}`);
    }
    if (nameRaw) {
      let nPhrase = nameRaw;
      if (suffix === 'sharma') nPhrase = `${nameRaw}शर्मा`;
      else if (suffix === 'varma') nPhrase = `${nameRaw}वर्मा`;
      else if (suffix === 'gupta') nPhrase = `${nameRaw}गुप्तः`;
      else if (suffix === 'dasa') nPhrase = `${nameRaw}दासः`;
      else if (suffix === 'devi') nPhrase = `${nameRaw}नाम्नी`;
      else if (suffix === 'namna') nPhrase = `${nameRaw}नाम्ना`;
      partsId.push(nPhrase);
    }
    if (partsId.length > 0) {
      identityClause = `${partsId.join(' ')}, अहं `;
    }

    // Purpose sentence
    let purposeSentence = PURPOSES.daily.sa;
    if (purposeKey === 'custom' && customPurpose) {
      purposeSentence = `श्रीपरमेश्वरप्रीत्यर्थं "${customPurpose}" इति शुभकर्म अहं करिष्ये।`;
    } else if (PURPOSES[purposeKey] && PURPOSES[purposeKey].sa) {
      purposeSentence = PURPOSES[purposeKey].sa;
    }
    if (identityClause) {
      purposeSentence = purposeSentence
        .replace(/म् अहं करिष्ये।$/u, 'ं करिष्ये।')
        .replace(/अहं करिष्ये।$/u, 'करिष्ये।');
    }

    let text = '';
    if (mode === 'short') {
      text =
        `ॐ तत्सत् श्रीमद्भगवतः आज्ञया प्रवर्तमानस्य अद्य\n` +
        `विक्रमसंवत् ${vsDeva}, श्री${samvatsaraSa}-नामसंवत्सरे, ${ayanaLoc}, ${rituLoc},\n` +
        `${masaLoc}, ${pakshaLoc}, ${tithiLoc}, ${varaAdj},\n` +
        `${nakStem}नक्षत्रे, ${kshetraPhrase},\n` +
        `${identityClause}${purposeSentence}\n` +
        `॥ ॐ श्रीकृष्णार्पणमस्तु ॥`;
    } else {
      text =
        `ॐ विष्णुर्विष्णुर्विष्णुः। श्रीमद्भगवतो महापुरुषस्य विष्णोराज्ञया प्रवर्तमानस्य अद्य ब्रह्मणोऽह्नि द्वितीयपरार्धे श्रीश्वेतवाराहकल्पे वैवस्वतमन्वन्तरे अष्टाविंशतितमे कलियुगे कलिप्रथमचरणे जम्बूद्वीपे भरतवर्षे भरतखण्डे\n` +
        `${kshetraPhrase},\n` +
        `अस्मिन् वर्तमाने श्रीमन्नृपतिविक्रमसंवत्सरे ${vsDeva} (शकसंवत् ${shakaDeva}), श्री${samvatsaraSa}-नामसंवत्सरे,\n` +
        `${ayanaLoc}, ${rituLoc}, महामाङ्गल्यप्रद-${masaLoc}, ${pakshaLoc},\n` +
        `शुभ-${tithiLoc}, ${varaAdj},\n` +
        `${nakStem}नक्षत्रे, ${yogaStem}योगे, ${karanaStem}करणे,\n` +
        `${sunRashi}राशिस्थिते सूर्ये, ${moonRashi}राशिस्थिते चन्द्रे, एवं ग्रहगुणविशेषणविशिष्टायां शुभपुण्यतिथौ,\n` +
        `${identityClause}${purposeSentence}\n` +
        `॥ ॐ तत्सत् — श्रीराधाकृष्णार्पणमस्तु ॥`;
    }

    // Word-by-word explanation array (for learning & verification)
    const breakdown = [
      {
        term: `विक्रमसंवत् ${vsDeva} (${samvatsaraSa})`,
        hi: `विक्रम संवत् ${vsDeva}, शक ${shakaDeva}, ${samvatsaraSa} संवत्सर`,
        en: `Vikram Samvat ${p.cal.vikramSamvat}, Shaka ${p.cal.shakaSamvat}, ${N.samvatsara.en[p.cal.samvatsaraIdx]} year`,
        sa: `विक्रमसंवत् ${vsDeva}, शकसंवत् ${shakaDeva}, ${samvatsaraSa}नामकः संवत्सरः`
      },
      {
        term: `${ayanaLoc} • ${rituLoc}`,
        hi: `${N.ayana.hi[p.cal.ayanaIdx]} एवं ${N.ritu.hi[p.cal.rituIdx]}`,
        en: `During ${N.ayana.en[p.cal.ayanaIdx]} and ${N.ritu.en[p.cal.rituIdx]}`,
        sa: `${N.ayana.sa[p.cal.ayanaIdx]} • ${N.ritu.sa[p.cal.rituIdx]}`
      },
      {
        term: `${masaLoc} • ${pakshaLoc}`,
        hi: `${(p.cal.isAdhika ? 'अधिक ' : '') + N.masa.hi[masaIdx]} मास (${convention === 'amanta' ? 'अमान्त' : 'पूर्णिमान्त'}), ${N.paksha.hi[p.tithi.paksha]}`,
        en: `${(p.cal.isAdhika ? 'Adhika ' : '') + N.masa.en[masaIdx]} (${convention}), ${N.paksha.en[p.tithi.paksha]}`,
        sa: `${masaShort} (${convention === 'amanta' ? 'अमान्तः' : 'पूर्णिमान्तः'}), ${N.paksha.sa[p.tithi.paksha]}`
      },
      {
        term: `${tithiLoc} • ${varaAdj}`,
        hi: `${p.tithi.idx === 29 ? N.amavasya.hi : N.tithi15.hi[p.tithi.idx % 15]} तिथि एवं ${N.vara.hi[p.weekday]}`,
        en: `On ${p.tithi.idx === 29 ? N.amavasya.en : N.tithi15.en[p.tithi.idx % 15]} tithi, ${N.vara.en[p.weekday]}`,
        sa: `${tithiLoc} तथा ${N.vara.sa[p.weekday]}`
      },
      {
        term: `${nakStem}नक्षत्रे • ${yogaStem}योगे`,
        hi: `${N.nakshatra.hi[p.nakshatra.idx]} नक्षत्र (पाद ${p.nakshatra.pada}), ${N.yoga.hi[p.yoga.idx]} योग, ${N.karana.hi[p.karana.idx]} करण`,
        en: `${N.nakshatra.en[p.nakshatra.idx]} Nakshatra (Pada ${p.nakshatra.pada}), ${N.yoga.en[p.yoga.idx]} Yoga, ${N.karana.en[p.karana.idx]} Karana`,
        sa: `${N.nakshatra.sa[p.nakshatra.idx]} (पादः ${deva(p.nakshatra.pada)}), ${N.yoga.sa[p.yoga.idx]}, ${N.karana.sa[p.karana.idx]}`
      },
      {
        term: kshetraPhrase,
        hi: `सङ्कल्प स्थान: ${kshetraPhrase}`,
        en: `Sacred place / region of worship`,
        sa: `सङ्कल्पस्थानम्: ${kshetraPhrase}`
      }
    ];

    return { text, breakdown };
  }

  global.SP = global.SP || {};
  global.SP.Sankalpa = { buildSankalpa };
})(window);
