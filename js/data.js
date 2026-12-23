/*
 * Shriradhakrishnasharnam Informatics — Shri Software Ecosystem
 * Copyright (C) 2026 B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shri Panchangam — Complete Trilingual Data & Classical Sanskrit Lexicon
 * Languages: hi (हिन्दी), en (English), sa (संस्कृतम् — Classical Sanskrit)
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function (global) {
  'use strict';

  const CITIES = [
    { id: 'varanasi', lat: 25.3176, lon: 82.9739, tz: 5.5,
      name: { hi: 'वाराणसी (काशी)', en: 'Varanasi (Kashi)', sa: 'वाराणसी (काशी)' },
      kshetra: 'काशीक्षेत्रे (वाराणस्याम्)' },
    { id: 'ayodhya', lat: 26.7922, lon: 82.1998, tz: 5.5,
      name: { hi: 'अयोध्या धाम', en: 'Ayodhya Dham', sa: 'अयोध्याधाम' },
      kshetra: 'अयोध्याक्षेत्रे' },
    { id: 'mathura', lat: 27.4924, lon: 77.6737, tz: 5.5,
      name: { hi: 'मथुरा–वृन्दावन', en: 'Mathura–Vrindavan', sa: 'मथुरा–वृन्दावनम्' },
      kshetra: 'मथुरामण्डले श्रीवृन्दावनक्षेत्रे' },
    { id: 'prayagraj', lat: 25.4358, lon: 81.8463, tz: 5.5,
      name: { hi: 'प्रयागराज', en: 'Prayagraj', sa: 'प्रयागराजः' },
      kshetra: 'तीर्थराजे प्रयागक्षेत्रे' },
    { id: 'haridwar', lat: 29.9457, lon: 78.1642, tz: 5.5,
      name: { hi: 'हरिद्वार', en: 'Haridwar', sa: 'हरिद्वारम्' },
      kshetra: 'हरिद्वारक्षेत्रे (मायापुर्याम्)' },
    { id: 'rishikesh', lat: 30.0869, lon: 78.2676, tz: 5.5,
      name: { hi: 'ऋषिकेश', en: 'Rishikesh', sa: 'ऋषिकेशः' },
      kshetra: 'ऋषिकेशक्षेत्रे' },
    { id: 'ujjain', lat: 23.1765, lon: 75.7885, tz: 5.5,
      name: { hi: 'उज्जैन (अवन्तिका)', en: 'Ujjain (Avantika)', sa: 'उज्जयिनी (अवन्तिका)' },
      kshetra: 'उज्जयिनीक्षेत्रे (अवन्तिकायाम्)' },
    { id: 'delhi', lat: 28.6139, lon: 77.2090, tz: 5.5,
      name: { hi: 'नई दिल्ली', en: 'New Delhi', sa: 'नवदेहली' },
      kshetra: 'इन्द्रप्रस्थे नवदेहलीनगरे' },
    { id: 'mumbai', lat: 19.0760, lon: 72.8777, tz: 5.5,
      name: { hi: 'मुम्बई', en: 'Mumbai', sa: 'मुम्बईनगरम्' },
      kshetra: 'मुम्बईनगरे' },
    { id: 'kolkata', lat: 22.5726, lon: 88.3639, tz: 5.5,
      name: { hi: 'कोलकाता', en: 'Kolkata', sa: 'कोलकातानगरम्' },
      kshetra: 'कलिकातानगरे' },
    { id: 'bengaluru', lat: 12.9716, lon: 77.5946, tz: 5.5,
      name: { hi: 'बेंगलुरु', en: 'Bengaluru', sa: 'बेङ्गलूरुनगरम्' },
      kshetra: 'बेङ्गलूरुनगरे' },
    { id: 'chennai', lat: 13.0827, lon: 80.2707, tz: 5.5,
      name: { hi: 'चेन्नई', en: 'Chennai', sa: 'चेन्नैनगरम्' },
      kshetra: 'चेन्नैनगरे' },
    { id: 'hyderabad', lat: 17.3850, lon: 78.4867, tz: 5.5,
      name: { hi: 'हैदराबाद', en: 'Hyderabad', sa: 'हैदराबादनगरम्' },
      kshetra: 'भाग्यनगरे (हैदराबादनगरे)' },
    { id: 'jaipur', lat: 26.9124, lon: 75.7873, tz: 5.5,
      name: { hi: 'जयपुर', en: 'Jaipur', sa: 'जयपुरम्' },
      kshetra: 'जयपुरनगरे' },
    { id: 'ahmedabad', lat: 23.0225, lon: 72.5714, tz: 5.5,
      name: { hi: 'अहमदाबाद (कर्णावती)', en: 'Ahmedabad (Karnavati)', sa: 'कर्णावतीनगरम्' },
      kshetra: 'कर्णावतीनगरे' },
    { id: 'pune', lat: 18.5204, lon: 73.8567, tz: 5.5,
      name: { hi: 'पुणे', en: 'Pune', sa: 'पुण्यपत्तनम्' },
      kshetra: 'पुण्यपत्तने' },
    { id: 'patna', lat: 25.5941, lon: 85.1376, tz: 5.5,
      name: { hi: 'पटना (पाटलिपुत्र)', en: 'Patna (Pataliputra)', sa: 'पाटलिपुत्रम्' },
      kshetra: 'पाटलिपुत्रनगरे' },
    { id: 'puri', lat: 19.8135, lon: 85.8312, tz: 5.5,
      name: { hi: 'जगन्नाथ पुरी', en: 'Jagannath Puri', sa: 'श्रीपुरुषोत्तमक्षेत्रम् (पुरी)' },
      kshetra: 'श्रीपुरुषोत्तमक्षेत्रे' },
    { id: 'tirupati', lat: 13.6288, lon: 79.4192, tz: 5.5,
      name: { hi: 'तिरुपति', en: 'Tirupati', sa: 'तिरुपतिक्षेत्रम्' },
      kshetra: 'तिरुपतिवेङ्कटाचलक्षेत्रे' },
    { id: 'guwahati', lat: 26.1445, lon: 91.7362, tz: 5.5,
      name: { hi: 'गुवाहाटी (प्राग्ज्योतिषपुर)', en: 'Guwahati', sa: 'प्राग्ज्योतिषपुरम्' },
      kshetra: 'कामरूपे प्राग्ज्योतिषपुरे' },
    { id: 'badrinath', lat: 30.7433, lon: 79.4938, tz: 5.5,
      name: { hi: 'बद्रीनाथ धाम', en: 'Badrinath Dham', sa: 'बदरीकाश्रमः' },
      kshetra: 'बदरीकाश्रमक्षेत्रे' },
    { id: 'rameshwaram', lat: 9.2876, lon: 79.3129, tz: 5.5,
      name: { hi: 'रामेश्वरम्', en: 'Rameswaram', sa: 'रामेश्वरक्षेत्रम्' },
      kshetra: 'सेतुबन्धरामेश्वरक्षेत्रे' }
  ];

  // Devanagari digits helper
  const DEVA_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  function toDevaNum(val) {
    return String(val).replace(/[0-9]/g, (d) => DEVA_DIGITS[Number(d)]);
  }

  const NAMES = {
    gregMonths: {
      hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      sa: ['जनवरीमासः', 'फ़रवरीमासः', 'मार्चमासः', 'अप्रैलमासः', 'मईमासः', 'जूनमासः', 'जुलाईमासः', 'अगस्तमासः', 'सितम्बरमासः', 'अक्टूबरमासः', 'नवम्बरमासः', 'दिसम्बरमासः']
    },
    gregMonthsShort: {
      hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
      en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      sa: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुला', 'अग', 'सित', 'अक्टू', 'नव', 'दिस']
    },
    vara: {
      hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
      en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      sa: ['रविवासरः', 'सोमवासरः', 'मङ्गलवासरः', 'बुधवासरः', 'गुरुवासरः', 'शुक्रवासरः', 'शनिवासरः']
    },
    varaSankalpa: [
      'भानुवासरान्वितायाम्',
      'सोमवासरान्वितायाम्',
      'भौमवासरान्वितायाम्',
      'बुधवासरान्वितायाम्',
      'गुरुवासरान्वितायाम्',
      'शुक्रवासरान्वितायाम्',
      'शनिवासरान्वितायाम्'
    ],
    varaPradosh: {
      hi: ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
      en: ['Ravi', 'Soma', 'Bhauma', 'Budha', 'Guru', 'Shukra', 'Shani'],
      sa: ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि']
    },
    paksha: {
      hi: ['शुक्ल पक्ष', 'कृष्ण पक्ष'],
      en: ['Shukla Paksha', 'Krishna Paksha'],
      sa: ['शुक्लपक्षः', 'कृष्णपक्षः']
    },
    pakshaLoc: ['शुक्लपक्षे', 'कृष्णपक्षे'],
    tithi15: {
      hi: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा'],
      en: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'],
      sa: ['प्रतिपत्', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा']
    },
    amavasya: { hi: 'अमावस्या', en: 'Amavasya', sa: 'अमावास्या' },
    // Classical Sanskrit locative feminine forms for Sankalpa (0..14 = Shukla 1..Purnima, 15 = Amavasya)
    tithiLoc: [
      'प्रतिपदायां तिथौ',
      'द्वितीयायां तिथौ',
      'तृतीयायां तिथौ',
      'चतुर्थ्यां तिथौ',
      'पञ्चम्यां तिथौ',
      'षष्ठ्यां तिथौ',
      'सप्तम्यां तिथौ',
      'अष्टम्यां तिथौ',
      'नवम्यां तिथौ',
      'दशम्यां तिथौ',
      'एकादश्यां तिथौ',
      'द्वादश्यां तिथौ',
      'त्रयोदश्यां तिथौ',
      'चतुर्दश्यां तिथौ',
      'पूर्णिमायां तिथौ',
      'अमावास्यायां तिथौ'
    ],
    nakshatra: {
      hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्व भाद्रपद', 'उत्तर भाद्रपद', 'रेवती'],
      en: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Moola', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
      sa: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्षम्', 'आर्द्रा', 'पुनर्वसुः', 'पुष्यः', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी', 'हस्तः', 'चित्रा', 'स्वातिः', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूलम्', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवणः', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती']
    },
    nakshatraStem: [
      'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
      'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
      'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती'
    ],
    yoga: {
      hi: ['विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति'],
      en: ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'],
      sa: ['विष्कम्भः', 'प्रीतिः', 'आयुष्मान्', 'सौभाग्यम्', 'शोभनम्', 'अतिगण्डः', 'सुकर्मा', 'धृतिः', 'शूलम्', 'गण्डः', 'वृद्धिः', 'ध्रुवः', 'व्याघातः', 'हर्षणम्', 'वज्रम्', 'सिद्धिः', 'व्यतीपातः', 'वरीयान्', 'परिघः', 'शिवः', 'सिद्धः', 'साध्यः', 'शुभः', 'शुक्लः', 'ब्रह्म', 'ऐन्द्रः', 'वैधृतिः']
    },
    yogaStem: [
      'विष्कम्भ', 'प्रीति', 'आयुष्मत्', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्म', 'धृति', 'शूल',
      'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयः',
      'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति'
    ],
    karana: {
      hi: ['बव', 'बालव', 'कौलव', 'तैतिल', 'गरज', 'वणिज', 'विष्टि (भद्रा)', 'शकुनि', 'चतुष्पाद', 'नाग', 'किंस्तुघ्न'],
      en: ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti (Bhadra)', 'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna'],
      sa: ['बवम्', 'बालवम्', 'कौलवम्', 'तैतिलम्', 'गरजम्', 'वणिजम्', 'विष्टिः (भद्रा)', 'शकुनिः', 'चतुष्पादः', 'नागः', 'किंस्तुघ्नम्']
    },
    karanaStem: [
      'बव', 'बालव', 'कौलव', 'तैतिल', 'गरज', 'वणिज', 'विष्टि', 'शकुनि', 'चतुष्पाद', 'नाग', 'किंस्तुघ्न'
    ],
    masa: {
      hi: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
      en: ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'],
      sa: ['चैत्रमासः', 'वैशाखमासः', 'ज्येष्ठमासः', 'आषाढमासः', 'श्रावणमासः', 'भाद्रपदमासः', 'आश्विनमासः', 'कार्तिकमासः', 'मार्गशीर्षमासः', 'पौषमासः', 'माघमासः', 'फाल्गुनमासः']
    },
    masaLoc: ['चैत्रमासे', 'वैशाखमासे', 'ज्येष्ठमासे', 'आषाढमासे', 'श्रावणमासे', 'भाद्रपदमासे', 'आश्विनमासे', 'कार्तिकमासे', 'मार्गशीर्षमासे', 'पौषमासे', 'माघमासे', 'फाल्गुनमासे'],
    ritu: {
      hi: ['वसन्त ऋतु', 'ग्रीष्म ऋतु', 'वर्षा ऋतु', 'शरद ऋतु', 'हेमन्त ऋतु', 'शिशिर ऋतु'],
      en: ['Vasanta (Spring)', 'Grishma (Summer)', 'Varsha (Monsoon)', 'Sharad (Autumn)', 'Hemanta (Pre-Winter)', 'Shishira (Winter)'],
      sa: ['वसन्तर्तुः', 'ग्रीष्मर्तुः', 'वर्षर्तुः', 'शरदृतुः', 'हेमन्तर्तुः', 'शिशिरर्तुः']
    },
    rituLoc: ['वसन्तर्तौ', 'ग्रीष्मर्तौ', 'वर्षर्तौ', 'शरदृतौ', 'हेमन्तर्तौ', 'शिशिरर्तौ'],
    ayana: {
      hi: ['उत्तरायण', 'दक्षिणायन'],
      en: ['Uttarayana', 'Dakshinayana'],
      sa: ['उत्तरायणम्', 'दक्षिणायनम्']
    },
    ayanaLoc: ['उत्तरायणे', 'दक्षिणायने'],
    rashi: {
      hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'],
      en: ['Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)', 'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'],
      sa: ['मेषः', 'वृषभः', 'मिथुनम्', 'कर्कटः', 'सिंहः', 'कन्या', 'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः']
    },
    choghadiya: {
      hi: ['उद्वेग', 'चल', 'लाभ', 'अमृत', 'काल', 'शुभ', 'रोग'],
      en: ['Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'],
      sa: ['उद्वेगः', 'चलः', 'लाभः', 'अमृतम्', 'कालः', 'शुभः', 'रोगः']
    },
    chogQuality: [
      { code: 'bad', hi: 'अशुभ', en: 'Inauspicious', sa: 'अशुभम्' },     // 0 Udveg
      { code: 'neutral', hi: 'सामान्य', en: 'Neutral', sa: 'सामान्यम्' }, // 1 Chal
      { code: 'good', hi: 'शुभ (लाभ)', en: 'Gainful', sa: 'शुभम्' },      // 2 Labh
      { code: 'best', hi: 'अतिशुभ', en: 'Best', sa: 'अतिशुभम्' },         // 3 Amrit
      { code: 'bad', hi: 'अशुभ', en: 'Inauspicious', sa: 'अशुभम्' },     // 4 Kaal
      { code: 'good', hi: 'शुभ', en: 'Auspicious', sa: 'शुभम्' },         // 5 Shubh
      { code: 'bad', hi: 'अशुभ', en: 'Inauspicious', sa: 'अशुभम्' }      // 6 Rog
    ],
    // 60 Samvatsaras (Prabhava=0 .. Akshaya=59)
    samvatsara: {
      sa: [
        'प्रभव', 'विभव', 'शुक्ल', 'प्रमोदूत', 'प्रजापति', 'आङ्गिरस', 'श्रीमुख', 'भाव', 'युवा', 'धाता',
        'ईश्वर', 'बहुधान्य', 'प्रमाथी', 'विक्रम', 'वृष', 'चित्रभानु', 'स्वभानु', 'तारण', 'पार्थिव', 'व्यय',
        'सर्वजित्', 'सर्वधारी', 'विरोधी', 'विकृति', 'खर', 'नन्दन', 'विजय', 'जय', 'मन्मथ', 'दुर्मुख',
        'हेमलम्बी', 'विलम्बी', 'विकारी', 'शार्वरी', 'प्लव', 'शुभकृत्', 'शोभकृत्', 'क्रोधी', 'विश्वावसु', 'पराभव',
        'प्लवङ्ग', 'कीलक', 'सौम्य', 'साधारण', 'विरोधकृत्', 'परिधावी', 'प्रमादी', 'आनन्द', 'राक्षस', 'नल',
        'पिङ्गल', 'कालयुक्त', 'सिद्धार्थी', 'रौद्र', 'दुर्मति', 'दुन्दुभि', 'रुधिरोद्गारी', 'रक्ताक्षी', 'क्रोधन', 'अक्षय'
      ],
      en: [
        'Prabhava', 'Vibhava', 'Shukla', 'Pramoduta', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhata',
        'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Svabhanu', 'Tarana', 'Parthiva', 'Vyaya',
        'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukha',
        'Hemalambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava',
        'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhakrit', 'Paridhavi', 'Pramadi', 'Ananda', 'Rakshasa', 'Nala',
        'Pingala', 'Kalayukta', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya'
      ]
    },
    // Ekadashi names indexed by [amantaIdx][paksha: 0=Shukla, 1=Krishna]
    ekadashiNames: [
      // 0 Chaitra
      [{ hi: 'कामदा एकादशी', en: 'Kamada Ekadashi', sa: 'कामदैकादशी' }, { hi: 'पापमोचनी एकादशी', en: 'Papamochani Ekadashi', sa: 'पापमोचनी एकादशी' }],
      // 1 Vaishakha
      [{ hi: 'मोहिनी एकादशी', en: 'Mohini Ekadashi', sa: 'मोहिनी एकादशी' }, { hi: 'वरूथिनी एकादशी', en: 'Varuthini Ekadashi', sa: 'वरूथिनी एकादशी' }],
      // 2 Jyeshtha
      [{ hi: 'निर्जला एकादशी', en: 'Nirjala Ekadashi', sa: 'निर्जलैकादशी' }, { hi: 'अपरा एकादशी', en: 'Apara Ekadashi', sa: 'अपरैकादशी' }],
      // 3 Ashadha
      [{ hi: 'देवशयनी एकादशी', en: 'Devshayani Ekadashi', sa: 'देवशयनी एकादशी' }, { hi: 'योगिनी एकादशी', en: 'Yogini Ekadashi', sa: 'योगिनी एकादशी' }],
      // 4 Shravana
      [{ hi: 'श्रावण पुत्रदा एकादशी', en: 'Shravana Putrada Ekadashi', sa: 'श्रावणपुत्रदैकादशी' }, { hi: 'कामिका एकादशी', en: 'Kamika Ekadashi', sa: 'कामिका एकादशी' }],
      // 5 Bhadrapada
      [{ hi: 'परिवर्तिनी (पार्श्व) एकादशी', en: 'Parivartini (Parsva) Ekadashi', sa: 'परिवर्तिनी एकादशी' }, { hi: 'अजा एकादशी', en: 'Aja Ekadashi', sa: 'अजैकादशी' }],
      // 6 Ashwin
      [{ hi: 'पापांकुशा एकादशी', en: 'Papankusha Ekadashi', sa: 'पापाङ्कुशैकादशी' }, { hi: 'इन्दिरा एकादशी', en: 'Indira Ekadashi', sa: 'इन्दिरैकादशी' }],
      // 7 Kartika
      [{ hi: 'देवोत्थान (प्रबोधिनी) एकादशी', en: 'Devutthana (Prabodhini) Ekadashi', sa: 'देवोत्थानैकादशी' }, { hi: 'रमा एकादशी', en: 'Rama Ekadashi', sa: 'रमैकादशी' }],
      // 8 Margashirsha
      [{ hi: 'मोक्षदा एकादशी', en: 'Mokshada Ekadashi', sa: 'मोक्षदैकादशी' }, { hi: 'सफला एकादशी', en: 'Saphala Ekadashi', sa: 'सफलैकादशी' }],
      // 9 Pausha
      [{ hi: 'पौष पुत्रदा एकादशी', en: 'Pausha Putrada Ekadashi', sa: 'पौषपुत्रदैकादशी' }, { hi: 'षटतिला एकादशी', en: 'Shattila Ekadashi', sa: 'षट्तिलैकादशी' }],
      // 10 Magha
      [{ hi: 'जया एकादशी', en: 'Jaya Ekadashi', sa: 'जयैकादशी' }, { hi: 'विजया एकादशी', en: 'Vijaya Ekadashi', sa: 'विजयैकादशी' }],
      // 11 Phalguna
      [{ hi: 'आमलकी एकादशी', en: 'Amalaki Ekadashi', sa: 'आमलकी एकादशी' }, { hi: 'पापमोचनी एकादशी', en: 'Papamochani Ekadashi', sa: 'पापमोचनी एकादशी' }]
    ],
    ekadashiAdhika: [
      { hi: 'पद्मिनी (अधिक) एकादशी', en: 'Padmini (Adhika) Ekadashi', sa: 'पद्मिनी (अधिक) एकादशी' },
      { hi: 'परमा (अधिक) एकादशी', en: 'Parama (Adhika) Ekadashi', sa: 'परमा (अधिक) एकादशी' }
    ]
  };

  // Correct Purnimanta naming alignment for Krishna Ekadashis (Wait: verify Saphala = Pausha Krishna in North India, Shattila = Magha Krishna, Vijaya = Phalguna Krishna, Papamochani = Chaitra Krishna, Varuthini = Vaishakha Krishna!)
  // Notice our ekadashiNames[amantaIdx][1] aligns perfectly by Amanta month:
  // Amanta 8 (Margashirsha) K = Saphala (Purnimanta Pausha Krishna 11)!
  // Amanta 9 (Pausha) K = Shattila (Purnimanta Magha Krishna 11)!
  // Amanta 10 (Magha) K = Vijaya (Purnimanta Phalguna Krishna 11)!
  // Amanta 11 (Phalguna) K = Papamochani (Purnimanta Chaitra Krishna 11)!
  // Amanta 0 (Chaitra) K = Varuthini — wait, let's fix index 0..10 Krishna names so each Amanta Krishna maps accurately:
  NAMES.ekadashiNames[0][1] = { hi: 'वरूथिनी एकादशी', en: 'Varuthini Ekadashi', sa: 'वरूथिनी एकादशी' };      // Chaitra Amanta K = Vaishakha Purnimanta K
  NAMES.ekadashiNames[1][1] = { hi: 'अपरा एकादशी', en: 'Apara Ekadashi', sa: 'अपरैकादशी' };              // Vaishakha Amanta K = Jyeshtha Purnimanta K
  NAMES.ekadashiNames[2][1] = { hi: 'योगिनी एकादशी', en: 'Yogini Ekadashi', sa: 'योगिनी एकादशी' };       // Jyeshtha Amanta K = Ashadha Purnimanta K
  NAMES.ekadashiNames[3][1] = { hi: 'कामिका एकादशी', en: 'Kamika Ekadashi', sa: 'कामिका एकादशी' };       // Ashadha Amanta K = Shravana Purnimanta K
  NAMES.ekadashiNames[4][1] = { hi: 'अजा एकादशी', en: 'Aja Ekadashi', sa: 'अजैकादशी' };                  // Shravana Amanta K = Bhadrapada Purnimanta K
  NAMES.ekadashiNames[5][1] = { hi: 'इन्दिरा एकादशी', en: 'Indira Ekadashi', sa: 'इन्दिरैकादशी' };       // Bhadrapada Amanta K = Ashwin Purnimanta K
  NAMES.ekadashiNames[6][1] = { hi: 'रमा एकादशी', en: 'Rama Ekadashi', sa: 'रमैकादशी' };                 // Ashwin Amanta K = Kartika Purnimanta K
  NAMES.ekadashiNames[7][1] = { hi: 'उत्पन्ना एकादशी', en: 'Utpanna Ekadashi', sa: 'उत्पन्नैकादशी' };     // Kartika Amanta K = Margashirsha Purnimanta K
  NAMES.ekadashiNames[8][1] = { hi: 'सफला एकादशी', en: 'Saphala Ekadashi', sa: 'सफलैकादशी' };            // Margashirsha Amanta K = Pausha Purnimanta K
  NAMES.ekadashiNames[9][1] = { hi: 'षटतिला एकादशी', en: 'Shattila Ekadashi', sa: 'षट्तिलैकादशी' };      // Pausha Amanta K = Magha Purnimanta K
  NAMES.ekadashiNames[10][1] = { hi: 'विजया एकादशी', en: 'Vijaya Ekadashi', sa: 'विजयैकादशी' };          // Magha Amanta K = Phalguna Purnimanta K
  NAMES.ekadashiNames[11][1] = { hi: 'पापमोचनी एकादशी', en: 'Papamochani Ekadashi', sa: 'पापमोचनी एकादशी' }; // Phalguna Amanta K = Chaitra Purnimanta K

  // Fix samvatsara index 39 check: Shaka 1948 => (1948+12)%60 = 40 -> 'पराभव' is at index 39 (0-based)!
  // Shift array index check: 0=Prabhava, ..., 37=Krodhi, 38=Vishvavasu, 39=Parabhava!
  // Let's make sure the getter in sankalpa/app uses ((shaka + 11) % 60 + 60) % 60!
  // Check: Shaka 1946 (2024-25): (1946+11)%60 = 37 (Krodhi)!
  // Check: Shaka 1947 (2025-26): (1947+11)%60 = 38 (Vishvavasu)!
  // Check: Shaka 1948 (2026-27): (1948+11)%60 = 39 (Parabhava)!
  // Check: Shaka 1949 (2027-28): (1949+11)%60 = 40 (Plavanga)!

  // Muhurta & Sanskar classical guide entries
  const MUHURTA_GUIDES = [
    {
      id: 'kshaur',
      featured: true,
      icon: '✂',
      title: { hi: 'क्षौर कर्म (केश–नख कर्तन)', en: 'Kshaur Karma (Hair & Nail Cutting)', sa: 'क्षौरकर्म (केश-नख-कर्तनम्)' },
      summary: {
        hi: 'शास्त्रानुसार बाल, दाढ़ी और नाखून कटवाने के शुभ एवं वर्जित दिवस।',
        en: 'Classical scriptural rules for auspicious and restricted days for hair, beard, and nail cutting.',
        sa: 'शास्त्रानुसारेण केश-श्मश्रु-नखकर्तनस्य शुभाशुभदिवसविवेकः।'
      },
      bestLabel: {
        hi: 'विहित वार: केवल बुधवार एवं शुक्रवार (त्याज्य तिथि, नक्षत्र, संक्रांति, संध्या, रात्रि तथा पूर्व क्षौर से ९वाँ दिन न होने पर)।',
        en: 'Prescribed days: Wednesday & Friday only (when no prohibited tithi, nakshatra, Sankranti, Sandhya, Night, or 9th day applies).',
        sa: 'विहितवासरौ: बुधवारः शुक्रवारश्च (त्याज्यतिथि-नक्षत्र-सङ्क्रान्ति-सन्ध्या-रात्रि-नवमदिवसरहिते)।'
      },
      avoidLabel: {
        hi: 'त्याज्य वार: रवि, सोम, मंगल, गुरु, शनि • त्याज्य तिथि: चतुर्थी, अष्टमी, नवमी, एकादशी, द्वादशी, चतुर्दशी, पूर्णिमा, अमावस्या, सूर्य संक्रांति • त्याज्य नक्षत्र: कृत्तिका, रोहिणी, मघा, उत्तरा फाल्गुनी, अनुराधा • संध्या काल, रात्रि तथा पूर्व क्षौर से ९वाँ दिन।',
        en: 'Prohibited: Sun, Mon, Tue, Thu, Sat • Tithis 4, 8, 9, 11, 12, 14, Purnima, Amavasya, Surya Sankranti • Nakshatras Krittika, Rohini, Magha, Uttara Phalguni, Anuradha • Sandhya Kala, Night, and 9th day from previous Kshaur.',
        sa: 'त्याज्याः: रवि-सोम-भौम-गुरु-शनिवासराः • तिथयः ४, ८, ९, ११, १२, १४, पूर्णिमा, अमावास्या, सूर्यसङ्क्रान्तिः • नक्षत्राणि कृत्तिका, रोहिणी, मघा, उत्तरफाल्गुनी, अनुराधा • सन्ध्या, रात्रिः, पूर्वक्षौरात् नवमदिवसश्च।'
      },
      keywords: 'kshaur hair nail haircut shave cutting क्षौर कर्म केश नख बाल नाखून दाढ़ी क्षौरकर्म'
    },
    {
      id: 'vidyarambh',
      featured: true,
      icon: 'ॐ',
      title: { hi: 'विद्यारम्भ / अक्षराभ्यास', en: 'Vidyarambh (Initiation to Learning)', sa: 'विद्यारम्भः / अक्षराभ्यासः' },
      summary: {
        hi: 'बच्चों की शिक्षा, अक्षराभ्यास या नये अध्ययन के शुभारम्भ हेतु शुभ मुहूर्त नियम।',
        en: 'Guidelines for auspicious days to begin a child’s formal education, writing, or new sacred study.',
        sa: 'बालानाम् अक्षराभ्यासस्य नूतनविद्याध्ययनारम्भस्य च शुभमुहूर्तनियमाः।'
      },
      bestLabel: {
        hi: 'बुधवार, गुरुवार, शुक्रवार, सोमवार • द्वितीया, तृतीया, पञ्चमी, षष्ठी, सप्तमी, दशमी, एकादशी, द्वादशी • अश्विनी, रोहिणी, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती।',
        en: 'Wed, Thu, Fri, Mon • Tithis 2, 3, 5, 6, 7, 10, 11, 12 • Ashwini, Rohini, Punarvasu, Pushya, Hasta, Chitra, Swati, Anuradha, Shravana, Dhanishta, Revati.',
        sa: 'बुध-गुरु-शुक्र-सोमवासराः • द्वितीया-तृतीया-पञ्चमी-षष्ठी-सप्तमी-दशमी-एकादशी-द्वादशीतिथयः • अश्विनी, रोहिणी, पुनर्वसु, पुष्य, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती।'
      },
      avoidLabel: {
        hi: 'अनध्याय दिवस (प्रतिपदा, अष्टमी, चतुर्दशी, पूर्णिमा, अमावस्या), मंगलवार, शनिवार एवं भद्रा काल।',
        en: 'Anadhyaya days (Pratipada, Ashtami, Chaturdashi, Purnima, Amavasya), Tuesday, Saturday, and Bhadra period.',
        sa: 'अनध्यायदिवसाः (प्रतिपत्, अष्टमी, चतुर्दशी, पूर्णिमा, अमावास्या), भौमवासरः, शनिवासरः, भद्राकालश्च।'
      },
      keywords: 'vidyarambh study learning education school aksharabhyasam विद्यारम्भ विद्या शिक्षा अक्षराभ्यास अध्ययन'
    },
    {
      id: 'vivah',
      featured: true,
      icon: '❀',
      title: { hi: 'विवाह मुहूर्त (प्रारम्भिक विवेचन)', en: 'Vivah Muhurta (Marriage Screening)', sa: 'विवाहमुहूर्तः (प्रारम्भिकविवेकः)' },
      summary: {
        hi: 'विवाह हेतु मास, नक्षत्र, तिथि एवं चातुर्मास/खरमास का सामान्य शास्त्रीय परीक्षण। लग्न व कुण्डली मिलान हेतु आचार्य परामर्श आवश्यक है।',
        en: 'General classical screening of month, nakshatra, tithi, and Kharmas/Chaturmas. Final lagna and kundali matching require a qualified Acharya.',
        sa: 'विवाहार्थं मास-नक्षत्र-तिथि-चातुर्मास-खरमासानां सामान्यं परीक्षणम्। शुद्धलग्न-वरवधूमेलनार्थम् आचार्यपरामर्शः अनिवार्यः।'
      },
      bestLabel: {
        hi: 'रोहिणी, मृगशिरा, मघा, उत्तरा फाल्गुनी, हस्त, स्वाति, अनुराधा, मूल, उत्तराषाढा, उत्तर भाद्रपद, रेवती • द्वितीया, तृतीया, पञ्चमी, सप्तमी, दशमी, एकादशी, द्वादशी, त्रयोदशी।',
        en: 'Rohini, Mrigashira, Magha, Uttara Phalguni, Hasta, Swati, Anuradha, Moola, Uttara Ashadha, Uttara Bhadrapada, Revati • Tithis 2, 3, 5, 7, 10–13.',
        sa: 'रोहिणी, मृगशीर्ष, मघा, उत्तरफाल्गुनी, हस्त, स्वाति, अनुराधा, मूल, उत्तराषाढा, उत्तरभाद्रपदा, रेवती • २, ३, ५, ७, १०, ११, १२, १३ तिथयः।'
      },
      avoidLabel: {
        hi: 'खरमास (धनु/मीन सूर्य), चातुर्मास (आषाढ़ शुक्ल ११ से कार्तिक शुक्ल १०), अधिकमास, गुरु–शुक्र अस्त, रिक्ता तिथि, अमावस्या तथा भद्रा काल।',
        en: 'Kharmas (Sun in Dhanu/Meena), Chaturmas, Adhika Masa, Guru/Shukra combustion (Asta), Rikta Tithis, Amavasya, and Bhadra.',
        sa: 'खरमासः (धनुर्मीनस्थः सूर्यः), चातुर्मास्यम्, अधिकमासः, गुरुशुक्रास्तकालः, रिक्तातिथयः, अमावास्या, भद्राकालश्च।'
      },
      keywords: 'vivah marriage wedding shadi lagna kundali विवाह शादी लग्न मुहूर्त'
    },
    {
      id: 'grihapravesh',
      featured: false,
      icon: '⌂',
      title: { hi: 'गृहप्रवेश एवं भूमिपूजन', en: 'Griha Pravesh & Bhumi Pujan', sa: 'गृहप्रवेशः भूमिपूजनं च' },
      summary: {
        hi: 'नवीन गृहप्रवेश हेतु स्थिर व शुभ नक्षत्रों एवं उत्तरायण/अच्युत मासों का सामान्य विचार।',
        en: 'General guidance for housewarming using steady/auspicious nakshatras outside Kharmas and Chaturmas.',
        sa: 'नूतनगृहप्रवेशार्थं स्थिर-शुभनक्षत्राणां खरमासचतुर्मासरहितकालानां च सामान्यविचारः।'
      },
      bestLabel: {
        hi: 'रोहिणी, मृगशिरा, उत्तरा फाल्गुनी, अनुराधा, उत्तराषाढा, श्रवण, धनिष्ठा, शतभिषा, उत्तर भाद्रपद, रेवती।',
        en: 'Rohini, Mrigashira, Uttara Phalguni, Anuradha, Uttara Ashadha, Shravana, Dhanishta, Shatabhisha, Uttara Bhadrapada, Revati.',
        sa: 'रोहिणी, मृगशीर्ष, उत्तरफाल्गुनी, अनुराधा, उत्तराषाढा, श्रवण, धनिष्ठा, शतभिषा, उत्तरभाद्रपदा, रेवती।'
      },
      avoidLabel: {
        hi: 'खरमास, चातुर्मास, अधिकमास, रविवार, मंगलवार, रिक्ता तिथियाँ एवं अमावस्या।',
        en: 'Kharmas, Chaturmas, Adhika Masa, Sunday, Tuesday, Rikta Tithis, and Amavasya.',
        sa: 'खरमासः, चातुर्मास्यम्, अधिकमासः, रवि-भौमवासराः, रिक्तातिथयः, अमावास्या च।'
      },
      keywords: 'griha pravesh housewarming home bhumi pujan गृहप्रवेश भूमिपूजन घर वास्तु'
    },
    {
      id: 'yatra',
      featured: false,
      icon: '➤',
      title: { hi: 'यात्रा विचार एवं दिशाशूल', en: 'Yatra (Travel) & Dishashool', sa: 'यात्राविचारः दिशाशूलं च' },
      summary: {
        hi: 'प्रमुख दिशाओं में यात्रा से पूर्व वारानुसार दिशाशूल एवं शुभ नक्षत्र का संक्षिप्त संकेत।',
        en: 'Quick weekday Dishashool reference and favorable nakshatra check before beginning a journey.',
        sa: 'प्रमुखदिशासु यात्रात् पूर्वं वारानुसारं दिशाशूल-शुभनक्षत्र-विवेकः।'
      },
      bestLabel: {
        hi: 'अश्विनी, मृगशिरा, पुनर्वसु, पुष्य, हस्त, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती।',
        en: 'Ashwini, Mrigashira, Punarvasu, Pushya, Hasta, Swati, Anuradha, Shravana, Dhanishta, Revati.',
        sa: 'अश्विनी, मृगशीर्ष, पुनर्वसु, पुष्य, हस्त, स्वाति, अनुराधा, श्रवण, धनिष्ठा, रेवती।'
      },
      avoidLabel: {
        hi: 'दिशाशूल: सोम/शनि — पूर्व | मंगल/बुध — उत्तर | गुरु — दक्षिण | रवि/शुक्र — पश्चिम। रिक्ता तिथि व भद्रा में यात्रा टालें।',
        en: 'Dishashool: Mon/Sat — East | Tue/Wed — North | Thu — South | Sun/Fri — West. Avoid Rikta Tithis and Bhadra.',
        sa: 'दिशाशूलम्: सोम-शन्योः पूर्वम् | भौम-बुधयोः उत्तरम् | गुरोः दक्षिणम् | रवि-शुक्रयोः पश्चिमम्। रिक्ता-भद्राश्च वर्ज्याः।'
      },
      keywords: 'yatra travel journey dishashool direction यात्रा दिशाशूल प्रवास'
    },
    {
      id: 'kraya',
      featured: false,
      icon: '◈',
      title: { hi: 'क्रय–विक्रय एवं वाहन खरीद', en: 'Purchase, Property & Vehicle', sa: 'क्रय-विक्रयः वाहनक्रयणं च' },
      summary: {
        hi: 'वाहन, स्वर्ण, उपकरण या महत्वपूर्ण वस्तु क्रय करने हेतु शुभ योग व नक्षत्र।',
        en: 'Favorable days and nakshatras for purchasing a vehicle, gold, instruments, or valuable items.',
        sa: 'वाहन-सुवर्ण-यन्त्र-मुख्यवस्तूनां क्रयणार्थं शुभदिवस-नक्षत्रविचारः।'
      },
      bestLabel: {
        hi: 'पुष्य, अश्विनी, रोहिणी, पुनर्वसु, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, शतभिषा, रेवती।',
        en: 'Pushya, Ashwini, Rohini, Punarvasu, Hasta, Chitra, Swati, Anuradha, Shravana, Dhanishta, Shatabhisha, Revati.',
        sa: 'पुष्य, अश्विनी, रोहिणी, पुनर्वसु, हस्त, चित्रा, स्वाति, अनुराधा, श्रवण, धनिष्ठा, शतभिषा, रेवती।'
      },
      avoidLabel: {
        hi: 'रिक्ता तिथियाँ (४, ९, १४), अमावस्या तथा भद्रा (विष्टि करण)।',
        en: 'Rikta Tithis (4, 9, 14), Amavasya, and Bhadra (Vishti Karana).',
        sa: 'रिक्तातिथयः (४, ९, १४), अमावास्या, विष्टिकरणं (भद्रा) च।'
      },
      keywords: 'kraya vehicle car bike gold purchase buy shopping वाहन खरीद सोना क्रय'
    }
  ];

  // Reason codes emitted by Astronomy.evaluateMuhurtas
  const REASON_TEXT = {
    varaGood:       { hi: 'शुभ वार', en: 'Auspicious weekday', sa: 'शुभवासरः' },
    varaAvoid:      { hi: 'वर्जित वार', en: 'Restricted weekday', sa: 'वर्जितवासरः' },
    varaMixed:      { hi: 'मध्यम वार', en: 'Moderate weekday', sa: 'मध्यमवासरः' },
    tithiGood:      { hi: 'शुभ तिथि', en: 'Auspicious tithi', sa: 'शुभतिथिः' },
    tithiMixed:     { hi: 'सामान्य तिथि', en: 'Moderate tithi', sa: 'सामान्यतिथिः' },
    nakGood:        { hi: 'शुभ नक्षत्र', en: 'Auspicious nakshatra', sa: 'शुभनक्षत्रम्' },
    nakMixed:       { hi: 'मध्यम नक्षत्र', en: 'Moderate nakshatra', sa: 'मध्यमनक्षत्रम्' },
    riktaAvoid:     { hi: 'रिक्ता तिथि (४/९/१४)', en: 'Rikta Tithi (4/9/14)', sa: 'रिक्ता तिथिः (४/९/१४)' },
    ekadashiAvoid:  { hi: 'एकादशी व्रत दिवस', en: 'Ekadashi fast day', sa: 'एकादशीव्रतदिवसः' },
    purnimaAvoid:   { hi: 'पूर्णिमा पर्व', en: 'Purnima festival', sa: 'पूर्णिमापर्व' },
    amavasyaAvoid:  { hi: 'अमावस्या पर्व', en: 'Amavasya day', sa: 'अमावास्यादिवसः' },
    parvaTithiAvoid:{ hi: 'पर्व तिथि (१/६/८)', en: 'Parva Tithi (1/6/8)', sa: 'पर्वतिथिः (१/६/८)' },
    anadhyayaAvoid: { hi: 'अनध्याय तिथि', en: 'Anadhyaya Tithi', sa: 'अनध्यायतिथिः' },
    bhadraAvoid:    { hi: 'भद्रा (विष्टि करण)', en: 'Bhadra (Vishti Karana)', sa: 'भद्रा (विष्टिकरणम्)' },
    kharmasAvoid:   { hi: 'खरमास (धनु/मीन सूर्य)', en: 'Kharmas period', sa: 'खरमासः' },
    chaturmasAvoid: { hi: 'चातुर्मास काल', en: 'Chaturmas period', sa: 'चातुर्मास्यकालः' },
    adhikaAvoid:    { hi: 'अधिक मास', en: 'Adhika Masa (intercalary)', sa: 'अधिकमासः' },
    sunMixed:       { hi: 'रविवार — मिश्रित मत', en: 'Sunday — mixed tradition', sa: 'रविवासरः — मिश्रितमतम्' }
  };

  // Exact Branding Strings (per global rules)
  const BRANDING = {
    hi: 'श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स का एक उपक्रम',
    en: 'A Shriradhakrishnasharnam Informatics Initiative',
    sa: 'श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स इत्यस्य उपक्रमः'
  };

  // Complete Trilingual UI Dictionary
  const I18N = {
    hi: {
      appTitle: 'श्री पञ्चाङ्गम्',
      appSubtitle: 'शुद्धं • सुलभम् • अन्तर्जालरहितम्',
      docTitle: 'श्री पञ्चाङ्गम् | Shri Panchangam',
      tabDashboard: 'पञ्चाङ्गम्',
      tabMuhurta: 'मुहूर्त व व्रत',
      tabSankalpa: 'सङ्कल्प',
      tabShare: 'शेयर कार्ड',
      tabNotes: 'नोट्स व डेटा',
      cityLabel: 'स्थान चुनें',
      themeToggle: 'लाइट / डार्क मोड बदलें',
      aboutBtn: 'परिचय',
      prevDay: 'पिछला दिन',
      today: 'आज',
      nextDay: 'अगला दिन',
      pickDate: 'तिथि चुनें',
      nextDayShort: 'अगले दिन',
      until: 'तक',
      then: 'फिर',
      pada: 'पाद',
      vikramSamvat: 'विक्रम संवत्',
      shakaSamvat: 'शक संवत्',
      samvatsara: 'संवत्सर',
      ayana: 'अयन',
      ritu: 'ऋतु',
      masaPurnimanta: 'मास (पूर्णिमान्त)',
      masaAmanta: 'मास (अमान्त)',
      adhikaPrefix: 'अधिक',
      sunRashi: 'सूर्य राशि',
      moonRashi: 'चन्द्र राशि',
      ayanamsa: 'लाहिरी अयनांश',
      sectionCorePanchang: 'पञ्चाङ्ग के मुख्य अङ्ग',
      vara: 'वार',
      tithi: 'तिथि',
      nakshatra: 'नक्षत्र',
      yoga: 'योग',
      karana: 'करण',
      sectionSunMuhurta: 'सूर्योदय, सूर्यास्त एवं शुभ–अशुभ काल',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      dayLength: 'दिनमान',
      solarNoon: 'मध्याह्न',
      rahuKaal: 'राहु काल',
      yamaganda: 'यमगण्ड',
      gulikaKaal: 'गुलिक काल',
      abhijitMuhurta: 'अभिजित् मुहूर्त',
      abhijitWedNote: 'बुधवार को अभिजित् मुहूर्त सामान्यतः वर्जित माना जाता है',
      brahmaMuhurta: 'ब्रह्म मुहूर्त',
      bhadraAlert: 'आज भद्रा (विष्टि करण) प्रभावी है — शुभ कार्यों में सावधानी रखें।',
      avoidTag: 'अशुभ',
      auspiciousTag: 'शुभ',
      cautionTag: 'सावधानी',
      sectionChoghadiya: 'चौघड़िया मुहूर्त',
      dayChoghadiya: 'दिन का चौघड़िया',
      nightChoghadiya: 'रात्रि का चौघड़िया',
      nowBadge: 'अभी',
      lahiriNote: 'गणना सूचना: सभी पञ्चाङ्ग समय आपके डिवाइस पर बिना इंटरनेट के मीउस (Meeus) खगोल सूत्रों एवं लाहिरी (चित्रपक्ष) अयनांश द्वारा गणित हैं। क्षेत्रीय सिद्धान्त व अक्षांश के अनुसार स्थानीय पञ्चाङ्ग से कुछ मिनटों का अन्तर सम्भव है। प्रमुख संस्कारों हेतु स्थानीय आचार्य से परामर्श अवश्य लें।',
      quickNoteBtn: 'इस दिन का नोट जोड़ें',
      quickShareBtn: 'शेयर कार्ड बनाएँ',
      // Muhurta & Radar
      muhurtaTitle: 'मुहूर्त एवं संस्कार मार्गदर्शिका',
      muhurtaDesc: 'चयनित दिन की शास्त्रीय उपयुक्तता एवं प्रमुख संस्कारों के नियम (१००% ऑफ़लाइन)।',
      searchPlaceholder: 'खोजें: क्षौर, विद्यारम्भ, विवाह, यात्रा, गृहप्रवेश…',
      noGuideMatches: 'आपकी खोज से मेल खाने वाली कोई मार्गदर्शिका नहीं मिली।',
      statusGood: 'शुभ / अनुकूल',
      statusNeutral: 'मध्यम / विचारणीय',
      statusAvoid: 'आज वर्जित / टालें',
      bestLabel: 'शुभ मानदण्ड:',
      avoidLabel: 'वर्जित / सावधानी:',
      todayVerdict: 'आज का विचार:',
      radarTitle: 'आगामी ६०-दिवसीय व्रत रडार',
      radarDesc: 'एकादशी, प्रदोष, पूर्णिमा एवं अमावस्या तिथियाँ (गणना स्थान:',
      filterAll: 'सभी',
      filterEkadashi: 'एकादशी',
      filterPradosh: 'प्रदोष',
      filterPurnima: 'पूर्णिमा',
      filterAmavasya: 'अमावस्या',
      daysAway: 'दिन बाद',
      todayLabel: 'आज',
      tomorrowLabel: 'कल',
      viewDayBtn: 'पञ्चाङ्ग देखें',
      addVratNoteBtn: 'नोट जोड़ें',
      pradoshSuffix: 'प्रदोष व्रत',
      purnimaLabel: 'पूर्णिमा',
      amavasyaLabel: 'अमावस्या',
      endsAt: 'समाप्ति:',
      // Sankalpa
      sankalpaTitle: '१-टैप संस्कृत सङ्कल्प निर्माणम्',
      sankalpaDesc: 'आज के संवत्, अयन, ऋतु, मास, पक्ष, तिथि, वार एवं नक्षत्र से स्वतः निर्मित व्याकरण-शुद्ध शास्त्रीय संस्कृत सङ्कल्प।',
      sankFormatLabel: 'सङ्कल्प स्वरूप',
      modeShort: 'संक्षिप्त सङ्कल्प',
      modeDetailed: 'सविस्तर सङ्कल्प',
      calConvention: 'मास पद्धति',
      purnimanta: 'पूर्णिमान्त (उत्तर भारत)',
      amanta: 'अमान्त (दक्षिण/पश्चिम)',
      fieldPurpose: 'पूजन / व्रत उद्देश्य',
      fieldKshetra: 'क्षेत्र / नगर (वैकल्पिक)',
      fieldGotra: 'गोत्र (वैकल्पिक)',
      fieldName: 'नाम (वैकल्पिक)',
      fieldSuffix: 'नाम-प्रत्यय',
      fieldCustomPurpose: 'अपना उद्देश्य (संस्कृत/हिन्दी में)',
      localPrivacyHint: 'आपका नाम, गोत्र व नगर केवल इसी डिवाइस में सुरक्षित रहते हैं — कहीं भेजे नहीं जाते।',
      copySankalpa: 'सङ्कल्प कॉपी करें',
      saveSankalpaNote: 'नोट्स में सहेजें',
      shareSankalpaText: 'साझा करें',
      copiedToast: 'सङ्कल्प क्लिपबोर्ड पर कॉपी हो गया!',
      sankalpaMeaningTitle: 'पद–परिचय एवं अर्थ',
      purposeDaily: 'नित्य भगवद्–पूजनम्',
      purposeEkadashi: 'एकादशी व्रतम्',
      purposePradosh: 'प्रदोष व्रतम्',
      purposePurnima: 'पूर्णिमा पूजनम् / सत्यनारायण कथा',
      purposeGayatri: 'गायत्री / नाम जप अनुष्ठानम्',
      purposeCustom: 'अन्य / स्वयं लिखें',
      suffixNone: 'केवल नाम',
      suffixSharma: 'शर्मा (ब्राह्मण)',
      suffixVarma: 'वर्मा (क्षत्रिय)',
      suffixGupta: 'गुप्तः (वैश्य)',
      suffixDasa: 'दासः / शरणः',
      suffixDevi: 'नाम्नी (स्त्रीलिङ्ग)',
      suffixNamna: 'नाम्ना (सामान्य)',
      // Share Card
      shareTitle: '१-टैप व्हाट्सएप शेयर कार्ड',
      shareDesc: 'अपने डिवाइस पर आज के पञ्चाङ्ग का उच्च-गुणवत्ता वाला PNG कार्ड बनाएँ और परिवार या समूह में साझा करें।',
      cardStyleLabel: 'कार्ड शैली',
      styleParchment: 'स्वर्णिम पत्र',
      styleNight: 'गहन रात्रि',
      cardFormatLabel: 'आकार',
      formatPortrait: 'पोर्ट्रेट (4:5 स्टेटस)',
      formatSquare: 'वर्ग (1:1 चैट)',
      downloadPng: 'PNG डाउनलोड करें',
      copyImage: 'छवि कॉपी करें',
      shareNative: 'व्हाट्सएप / शेयर',
      pngDownloaded: 'पञ्चाङ्ग कार्ड PNG डाउनलोड हो गया!',
      imageCopied: 'कार्ड छवि क्लिपबोर्ड पर कॉपी हो गई!',
      copyImgUnsupported: 'यह ब्राउज़र छवि कॉपी का समर्थन नहीं करता — कृपया PNG डाउनलोड करें।',
      // Notes & Backup
      notesTitle: 'व्यक्तिगत व्रत व सङ्कल्प नोट्स',
      notesDesc: 'IndexedDB (SRK_Panchangam_DB) में पूर्णतः स्थानीय एवं सुरक्षित संग्रह।',
      noteDate: 'दिनांक',
      noteTag: 'श्रेणी',
      noteTitlePlaceholder: 'शीर्षक (जैसे: सफला एकादशी व्रत नियम)',
      noteBodyPlaceholder: 'अपना व्रत नियम, सङ्कल्प, पारण समय या पारिवारिक स्मरण लिखें…',
      tagVrat: 'व्रत',
      tagSankalpa: 'सङ्कल्प',
      tagReminder: 'स्मरण',
      tagGeneral: 'सामान्य',
      saveNoteBtn: 'नोट सहेजें',
      updateNoteBtn: 'नोट अपडेट करें',
      cancelEditBtn: 'रद्द करें',
      deleteNoteBtn: 'हटाएँ',
      editNoteBtn: 'संपादित करें',
      noNotesMsg: 'अभी कोई व्यक्तिगत नोट नहीं है। ऊपर से अपना पहला व्रत या सङ्कल्प नोट जोड़ें।',
      noteSavedToast: 'नोट सुरक्षित रूप से सहेजा गया।',
      noteDeletedToast: 'नोट हटा दिया गया।',
      confirmDeleteNote: 'क्या आप इस नोट को हटाना चाहते हैं?',
      backupTitle: 'बैकअप, ऑफ़लाइन स्थिति एवं डेटा सुरक्षा',
      exportJson: 'JSON बैकअप निर्यात करें',
      importJson: 'JSON बैकअप आयात करें',
      clearAllNotes: 'सभी नोट्स हटाएँ',
      confirmClearAll: 'क्या आप सभी स्थानीय नोट्स हटाना चाहते हैं? पहले बैकअप लेना उचित है।',
      exportSuccess: 'JSON बैकअप डाउनलोड हो गया।',
      importSuccess: 'बैकअप सफलतापूर्वक आयात हुआ! जोड़े गए नोट्स:',
      importError: 'अमान्य बैकअप फ़ाइल। कृपया सही Shri Panchangam JSON फ़ाइल चुनें।',
      swStatusLabel: 'ऑफ़लाइन PWA स्थिति:',
      swReady: 'सक्रिय — पूर्णतः ऑफ़लाइन उपलब्ध',
      swPending: 'कैश तैयार हो रहा है…',
      swUnsupported: 'ब्राउज़र सर्विस वर्कर समर्थित नहीं',
      installAppBtn: 'ऐप इंस्टॉल करें',
      storageCountLabel: 'सहेजे गए नोट्स:',
      // City Modal
      cityModalTitle: 'स्थान एवं निर्देशांक चुनें',
      presetCitiesTab: 'प्रमुख भारतीय नगर',
      customCoordsTab: 'कस्टम अक्षांश / देशान्तर',
      citySearchPlaceholder: 'नगर खोजें (जैसे: काशी, दिल्ली, जयपुर)…',
      customCityName: 'स्थान का नाम',
      customLat: 'अक्षांश (Latitude °N)',
      customLon: 'देशान्तर (Longitude °E)',
      customTz: 'समय क्षेत्र (UTC ऑफ़सेट घंटे)',
      applyCustomBtn: 'लागू करें',
      invalidCoords: 'कृपया मान्य अक्षांश (-66.5 से 66.5) एवं देशान्तर (-180 से 180) दर्ज करें।',
      cityUpdated: 'स्थान अपडेट किया गया:',
      // About Modal
      aboutTitle: 'श्री पञ्चाङ्गम् के विषय में',
      aboutBody: 'श्री पञ्चाङ्गम् एक निःशुल्क, विज्ञापन-रहित, ट्रैकर-रहित एवं १००% ऑफ़लाइन-प्रथम वेब ऐप है। सभी खगोलीय गणनाएँ, सङ्कल्प निर्माण और व्यक्तिगत नोट्स केवल आपके डिवाइस पर निष्पादित व सुरक्षित होते हैं। किसी भी लॉगिन या खाते की आवश्यकता नहीं है।',
      closeBtn: 'बन्द करें',
      liveUrlLabel: 'लाइव वेबसाइट:',
      privacyBadge: 'शून्य विज्ञापन • शून्य ट्रैकर • १००% निजी',
      footerOfflineNote: 'संपूर्ण गणना ऑफ़लाइन एवं निजी',
      footerSourceLink: 'स्रोत कोड (GNU AGPLv3)',
      licenseLinkLabel: 'GNU AGPLv3 लाइसेंस (LICENSE)',
      noticeLinkLabel: 'ट्रेडमार्क व कानूनी सूचना (NOTICE.md)'
    },
    en: {
      appTitle: 'Shri Panchangam',
      appSubtitle: 'Pure • Accessible • Offline-First',
      docTitle: 'Shri Panchangam | श्री पञ्चाङ्गम्',
      tabDashboard: 'Panchang',
      tabMuhurta: 'Muhurta & Vrat',
      tabSankalpa: 'Sankalpa',
      tabShare: 'Share Card',
      tabNotes: 'Notes & Data',
      cityLabel: 'Select City',
      themeToggle: 'Toggle Light / Dark theme',
      aboutBtn: 'About',
      prevDay: 'Previous Day',
      today: 'Today',
      nextDay: 'Next Day',
      pickDate: 'Pick date',
      nextDayShort: 'next day',
      until: 'until',
      then: 'then',
      pada: 'Pada',
      vikramSamvat: 'Vikram Samvat',
      shakaSamvat: 'Shaka Samvat',
      samvatsara: 'Samvatsara',
      ayana: 'Ayana',
      ritu: 'Ritu',
      masaPurnimanta: 'Masa (Purnimanta)',
      masaAmanta: 'Masa (Amanta)',
      adhikaPrefix: 'Adhika',
      sunRashi: 'Sun Rashi',
      moonRashi: 'Moon Rashi',
      ayanamsa: 'Lahiri Ayanamsa',
      sectionCorePanchang: 'Five Limbs of the Panchangam',
      vara: 'Vara (Weekday)',
      tithi: 'Tithi',
      nakshatra: 'Nakshatra',
      yoga: 'Yoga',
      karana: 'Karana',
      sectionSunMuhurta: 'Sunrise, Sunset & Muhurta Windows',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      dayLength: 'Day Length',
      solarNoon: 'Solar Noon',
      rahuKaal: 'Rahu Kaal',
      yamaganda: 'Yamaganda',
      gulikaKaal: 'Gulika Kaal',
      abhijitMuhurta: 'Abhijit Muhurta',
      abhijitWedNote: 'On Wednesdays, Abhijit Muhurta is traditionally avoided',
      brahmaMuhurta: 'Brahma Muhurta',
      bhadraAlert: 'Bhadra (Vishti Karana) is active today — exercise caution for auspicious beginnings.',
      avoidTag: 'Inauspicious',
      auspiciousTag: 'Auspicious',
      cautionTag: 'Caution',
      sectionChoghadiya: 'Choghadiya Timings',
      dayChoghadiya: 'Day Choghadiya',
      nightChoghadiya: 'Night Choghadiya',
      nowBadge: 'NOW',
      lahiriNote: 'Calculation Note: All Panchang timings are computed offline on your device using Jean Meeus astronomical algorithms with Lahiri (Chitra Paksha) Ayanamsa. Minor differences of a few minutes may occur versus printed regional Panchangs. For major Sanskaras, consult a qualified local Acharya.',
      quickNoteBtn: 'Add Note for This Day',
      quickShareBtn: 'Create Share Card',
      // Muhurta & Radar
      muhurtaTitle: 'Muhurta & Sanskar Guide',
      muhurtaDesc: 'Live classical suitability check and searchable reference rules (100% offline).',
      searchPlaceholder: 'Search: Kshaur, Vidyarambh, Vivah, Yatra, Griha Pravesh…',
      noGuideMatches: 'No guide entries match your search.',
      statusGood: 'Auspicious / Favorable',
      statusNeutral: 'Moderate / Consider',
      statusAvoid: 'Avoid Today',
      bestLabel: 'Favorable criteria:',
      avoidLabel: 'Restricted / Caution:',
      todayVerdict: 'Today’s verdict:',
      radarTitle: 'Upcoming 60-Day Vrat Radar',
      radarDesc: 'Ekadashi, Pradosh, Purnima & Amavasya dates calculated for',
      filterAll: 'All',
      filterEkadashi: 'Ekadashi',
      filterPradosh: 'Pradosh',
      filterPurnima: 'Purnima',
      filterAmavasya: 'Amavasya',
      daysAway: 'days away',
      todayLabel: 'Today',
      tomorrowLabel: 'Tomorrow',
      viewDayBtn: 'View Panchang',
      addVratNoteBtn: 'Add Note',
      pradoshSuffix: 'Pradosh Vrat',
      purnimaLabel: 'Purnima',
      amavasyaLabel: 'Amavasya',
      endsAt: 'Ends:',
      // Sankalpa
      sankalpaTitle: '1-Tap Sanskrit Sankalpa Generator',
      sankalpaDesc: 'Auto-filled with today’s Samvat, Ayana, Ritu, Masa, Paksha, Tithi, Vara, and Nakshatra in grammatically accurate Classical Sanskrit.',
      sankFormatLabel: 'Sankalpa Format',
      modeShort: 'Short Sankalpa',
      modeDetailed: 'Detailed Sankalpa',
      calConvention: 'Lunar Month System',
      purnimanta: 'Purnimanta (North India)',
      amanta: 'Amanta (South / West India)',
      fieldPurpose: 'Puja / Vrat Purpose',
      fieldKshetra: 'Kshetra / City (Optional)',
      fieldGotra: 'Gotra (Optional)',
      fieldName: 'Name (Optional)',
      fieldSuffix: 'Name Suffix',
      fieldCustomPurpose: 'Custom Purpose (Sanskrit/Hindi)',
      localPrivacyHint: 'Your name, gotra, and city stay strictly on your device in localStorage — never transmitted anywhere.',
      copySankalpa: 'Copy Sankalpa',
      saveSankalpaNote: 'Save to Notes',
      shareSankalpaText: 'Share Text',
      copiedToast: 'Sankalpa copied to clipboard!',
      sankalpaMeaningTitle: 'Word-by-Word Breakdown',
      purposeDaily: 'Daily Puja (Nitya Pujanam)',
      purposeEkadashi: 'Ekadashi Vrat',
      purposePradosh: 'Pradosh Vrat',
      purposePurnima: 'Purnima Puja / Satyanarayana Katha',
      purposeGayatri: 'Gayatri / Naam Japa Anushthanam',
      purposeCustom: 'Custom Purpose',
      suffixNone: 'Name only',
      suffixSharma: 'Sharma',
      suffixVarma: 'Varma',
      suffixGupta: 'Gupta',
      suffixDasa: 'Dasa / Sharana',
      suffixDevi: 'Namni (Feminine)',
      suffixNamna: 'Namna (General)',
      // Share Card
      shareTitle: '1-Tap WhatsApp Share Card',
      shareDesc: 'Generate a crisp, high-resolution PNG card of today’s Panchang locally on your device for WhatsApp, Telegram, or family groups.',
      cardStyleLabel: 'Card Theme',
      styleParchment: 'Golden Parchment',
      styleNight: 'Deep Night',
      cardFormatLabel: 'Format',
      formatPortrait: 'Portrait (4:5 Status)',
      formatSquare: 'Square (1:1 Chat)',
      downloadPng: 'Download PNG',
      copyImage: 'Copy Image',
      shareNative: 'WhatsApp / Share',
      pngDownloaded: 'Panchang card PNG downloaded!',
      imageCopied: 'Card image copied to clipboard!',
      copyImgUnsupported: 'Image clipboard copy is unsupported here — please use Download PNG.',
      // Notes & Backup
      notesTitle: 'Personal Vrat & Sankalpa Notes',
      notesDesc: 'Stored strictly on your device using IndexedDB (SRK_Panchangam_DB).',
      noteDate: 'Date',
      noteTag: 'Category',
      noteTitlePlaceholder: 'Title (e.g., Saphala Ekadashi Vrat plan)',
      noteBodyPlaceholder: 'Write your Vrat observance, Sankalpa, Parana time, or family reminder…',
      tagVrat: 'Vrat',
      tagSankalpa: 'Sankalpa',
      tagReminder: 'Reminder',
      tagGeneral: 'General',
      saveNoteBtn: 'Save Note',
      updateNoteBtn: 'Update Note',
      cancelEditBtn: 'Cancel',
      deleteNoteBtn: 'Delete',
      editNoteBtn: 'Edit',
      noNotesMsg: 'No personal notes saved yet. Add your first Vrat or Sankalpa note above.',
      noteSavedToast: 'Note saved locally.',
      noteDeletedToast: 'Note deleted.',
      confirmDeleteNote: 'Delete this note permanently?',
      backupTitle: 'Backup, Offline Status & Privacy',
      exportJson: 'Export JSON Backup',
      importJson: 'Import JSON Backup',
      clearAllNotes: 'Clear All Notes',
      confirmClearAll: 'Delete all locally stored notes? Exporting a JSON backup first is recommended.',
      exportSuccess: 'JSON backup downloaded.',
      importSuccess: 'Backup imported successfully! Notes added:',
      importError: 'Invalid backup file. Please choose a valid Shri Panchangam JSON file.',
      swStatusLabel: 'Offline PWA Status:',
      swReady: 'Active — Ready 100% Offline',
      swPending: 'Preparing offline cache…',
      swUnsupported: 'Service Worker not supported',
      installAppBtn: 'Install App',
      storageCountLabel: 'Saved notes:',
      // City Modal
      cityModalTitle: 'Select City or Custom Coordinates',
      presetCitiesTab: 'Major Indian Cities',
      customCoordsTab: 'Custom Lat / Lon',
      citySearchPlaceholder: 'Search city (e.g., Varanasi, Delhi, Jaipur)…',
      customCityName: 'Location Name',
      customLat: 'Latitude (°N, negative for S)',
      customLon: 'Longitude (°E, negative for W)',
      customTz: 'Time Zone (UTC offset hours)',
      applyCustomBtn: 'Apply Location',
      invalidCoords: 'Please enter valid Latitude (-66.5 to 66.5) and Longitude (-180 to 180).',
      cityUpdated: 'Location updated:',
      // About Modal
      aboutTitle: 'About Shri Panchangam',
      aboutBody: 'Shri Panchangam is a free, zero-ad, zero-tracker, 100% offline-first Progressive Web App. All astronomical calculations, Sankalpa generation, and personal notes run strictly on your own device without logins or external servers.',
      closeBtn: 'Close',
      liveUrlLabel: 'Live App URL:',
      privacyBadge: 'Zero Ads • Zero Trackers • 100% Local',
      footerOfflineNote: 'Computed offline & privately',
      footerSourceLink: 'Source Code (GNU AGPLv3)',
      licenseLinkLabel: 'GNU AGPLv3 License (LICENSE)',
      noticeLinkLabel: 'Legal & Trademark Notice (NOTICE.md)'
    },
    sa: {
      appTitle: 'श्रीपञ्चाङ्गम्',
      appSubtitle: 'शुद्धं • सुलभम् • अन्तर्जालरहितम्',
      docTitle: 'श्रीपञ्चाङ्गम् | Shri Panchangam',
      tabDashboard: 'पञ्चाङ्गम्',
      tabMuhurta: 'मुहूर्तं व्रतं च',
      tabSankalpa: 'सङ्कल्पः',
      tabShare: 'चित्रपत्रम्',
      tabNotes: 'टिप्पण्यानि',
      cityLabel: 'स्थानचयनम्',
      themeToggle: 'प्रकाश–अन्धकारशैलीपरिवर्तनम्',
      aboutBtn: 'परिचयः',
      prevDay: 'पूर्वदिनम्',
      today: 'अद्य',
      nextDay: 'अग्रिमदिनम्',
      pickDate: 'दिनाङ्कचयनम्',
      nextDayShort: 'परदिने',
      until: 'पर्यन्तम्',
      then: 'ततः',
      pada: 'पादः',
      vikramSamvat: 'विक्रमसंवत्',
      shakaSamvat: 'शकसंवत्',
      samvatsara: 'संवत्सरः',
      ayana: 'अयनम्',
      ritu: 'ऋतुः',
      masaPurnimanta: 'मासः (पूर्णिमान्तः)',
      masaAmanta: 'मासः (अमान्तः)',
      adhikaPrefix: 'अधिकः',
      sunRashi: 'सूर्यराशिः',
      moonRashi: 'चन्द्रराशिः',
      ayanamsa: 'लाहिरी-अयनांशः',
      sectionCorePanchang: 'पञ्चाङ्गस्य प्रमुखाङ्गानि',
      vara: 'वासरः',
      tithi: 'तिथिः',
      nakshatra: 'नक्षत्रम्',
      yoga: 'योगः',
      karana: 'करणम्',
      sectionSunMuhurta: 'सूर्योदयः, सूर्यास्तः, शुभाशुभकालाश्च',
      sunrise: 'सूर्योदयः',
      sunset: 'सूर्यास्तः',
      dayLength: 'दिनमानम्',
      solarNoon: 'मध्याह्नः',
      rahuKaal: 'राहुकालः',
      yamaganda: 'यमगण्डकालः',
      gulikaKaal: 'गुलिककालः',
      abhijitMuhurta: 'अभिजिन्मुहूर्तः',
      abhijitWedNote: 'बुधवासरे अभिजिन्मुहूर्तः प्रायः वर्ज्यः मन्यते',
      brahmaMuhurta: 'ब्राह्ममुहूर्तः',
      bhadraAlert: 'अद्य भद्रा (विष्टिकरणम्) प्रवर्तते — शुभकार्येषु सावधानता अपेक्षिता।',
      avoidTag: 'अशुभम्',
      auspiciousTag: 'शुभम्',
      cautionTag: 'सावधानता',
      sectionChoghadiya: 'चतुर्घटिकामुहूर्ताः (चौघड़िया)',
      dayChoghadiya: 'दिवसस्य चतुर्घटिकाः',
      nightChoghadiya: 'रात्रेः चतुर्घटिकाः',
      nowBadge: 'सम्प्रति',
      lahiriNote: 'गणनासूचना: सर्वे पञ्चाङ्गसमयाः भवतः उपकरणे अन्तर्जालं विना मीउस-खगोलसूत्रैः लाहिरी (चित्रपक्ष) अयनांशेन च गणिताः सन्ति। स्थानीयसिद्धान्तभेदात् कतिपयनिमेषाणाम् अन्तरं सम्भवति। प्रमुखसंस्कारेषु स्थानीयमाचार्यं पृच्छेत्।',
      quickNoteBtn: 'अद्यतनं टिप्पणीं लिखत',
      quickShareBtn: 'चित्रपत्रं निर्मीयताम्',
      // Muhurta & Radar
      muhurtaTitle: 'मुहूर्त–संस्कार–मार्गदर्शिका',
      muhurtaDesc: 'चयनितदिवसस्य शास्त्रीयौपयिकता प्रमुखसंस्कारनियमाश्च (अन्तर्जालरहितम्)।',
      searchPlaceholder: 'अन्विष्यताम्: क्षौरम्, विद्यारम्भः, विवाहः, यात्रा, गृहप्रवेशः…',
      noGuideMatches: 'भवतः अन्वेषणानुरूपः कोऽपि विषयः न लब्धः।',
      statusGood: 'शुभम् / अनुकूलम्',
      statusNeutral: 'मध्यमम् / विचार्यम्',
      statusAvoid: 'अद्य वर्ज्यम्',
      bestLabel: 'शुभमानदण्डाः:',
      avoidLabel: 'वर्ज्यम् / सावधानता:',
      todayVerdict: 'अद्यतनः निर्णयः:',
      radarTitle: 'आगामि-षष्टिदिवसीय-व्रतसूची',
      radarDesc: 'एकादशी-प्रदोष-पूर्णिमा-अमावास्यातिथयः (स्थानम्:',
      filterAll: 'सर्वे',
      filterEkadashi: 'एकादशी',
      filterPradosh: 'प्रदोषः',
      filterPurnima: 'पूर्णिमा',
      filterAmavasya: 'अमावास्या',
      daysAway: 'दिनेभ्यः परम्',
      todayLabel: 'अद्य',
      tomorrowLabel: 'श्वः',
      viewDayBtn: 'पञ्चाङ्गं पश्यत',
      addVratNoteBtn: 'टिप्पणीं योजयत',
      pradoshSuffix: 'प्रदोषव्रतम्',
      purnimaLabel: 'पूर्णिमा',
      amavasyaLabel: 'अमावास्या',
      endsAt: 'समाप्तिः:',
      // Sankalpa
      sankalpaTitle: 'एकस्पर्श-संस्कृत-सङ्कल्प-निर्माणम्',
      sankalpaDesc: 'अद्यतनेन संवत्-अयन-ऋतु-मास-पक्ष-तिथि-वासर-नक्षत्रेण स्वतः निर्मितः व्याकरणशुद्धः शास्त्रीयः सङ्कल्पः।',
      sankFormatLabel: 'सङ्कल्पस्वरूपम्',
      modeShort: 'संक्षिप्तः सङ्कल्पः',
      modeDetailed: 'सविस्तरः सङ्कल्पः',
      calConvention: 'मासपद्धतिः',
      purnimanta: 'पूर्णिमान्तः (उत्तरभारतम्)',
      amanta: 'अमान्तः (दक्षिण–पश्चिमभारतम्)',
      fieldPurpose: 'पूजन / व्रत–उद्देश्यम्',
      fieldKshetra: 'क्षेत्रं / नगरम् (ऐच्छिकम्)',
      fieldGotra: 'गोत्रम् (ऐच्छिकम्)',
      fieldName: 'नाम (ऐच्छिकम्)',
      fieldSuffix: 'नामप्रत्ययः',
      fieldCustomPurpose: 'स्वकीयं उद्देश्यम्',
      localPrivacyHint: 'भवतः नाम, गोत्रं नगरं च अस्मिन् एव उपकरणे सुरक्षितानि भवन्ति।',
      copySankalpa: 'सङ्कल्पं प्रतिलिप्यताम्',
      saveSankalpaNote: 'टिप्पणीषु रक्ष्यताम्',
      shareSankalpaText: 'सम्प्रेष्यताम्',
      copiedToast: 'सङ्कल्पः प्रतिलिपितः!',
      sankalpaMeaningTitle: 'पदपरिचयः अर्थश्च',
      purposeDaily: 'नित्यभगवत्पूजनम्',
      purposeEkadashi: 'एकादशीव्रतम्',
      purposePradosh: 'प्रदोषव्रतम्',
      purposePurnima: 'पूर्णिमापूजनं / सत्यनारायणकथा',
      purposeGayatri: 'गायत्री / नामजपानुष्ठानम्',
      purposeCustom: 'अन्यत् उद्देश्यम्',
      suffixNone: 'केवलं नाम',
      suffixSharma: 'शर्मा',
      suffixVarma: 'वर्मा',
      suffixGupta: 'गुप्तः',
      suffixDasa: 'दासः / शरणः',
      suffixDevi: 'नाम्नी (स्त्रीलिङ्गम्)',
      suffixNamna: 'नाम्ना (सामान्यम्)',
      // Share Card
      shareTitle: 'एकस्पर्श-सम्प्रेषण-चित्रपत्रम्',
      shareDesc: 'अद्यतनपञ्चाङ्गस्य उच्चगुणवत्तायुक्तं PNG चित्रपत्रं स्थानीयतः निर्माय परिवारजनेभ्यः प्रेष्यताम्।',
      cardStyleLabel: 'चित्रपत्रशैली',
      styleParchment: 'स्वर्णपत्रम्',
      styleNight: 'गहनरात्रिः',
      cardFormatLabel: 'आकारः',
      formatPortrait: 'ऊर्ध्वाधरम् (4:5)',
      formatSquare: 'चतुरस्रम् (1:1)',
      downloadPng: 'PNG अवतार्यताम्',
      copyImage: 'चित्रं प्रतिलिप्यताम्',
      shareNative: 'सम्प्रेष्यताम्',
      pngDownloaded: 'चित्रपत्रं PNG रूपेण अवतारितम्!',
      imageCopied: 'चित्रपत्रं प्रतिलिपितम्!',
      copyImgUnsupported: 'अस्मिन् ब्राउजरे चित्रप्रतिलिपिः न समर्थिता — PNG अवतार्यताम्।',
      // Notes & Backup
      notesTitle: 'व्यक्तिगत–व्रत–सङ्कल्प–टिप्पण्यानि',
      notesDesc: 'IndexedDB (SRK_Panchangam_DB) मध्ये स्थानीयतया सुरक्षितः सङ्ग्रहः।',
      noteDate: 'दिनाङ्कः',
      noteTag: 'वर्गः',
      noteTitlePlaceholder: 'शीर्षकम् (यथा: सफलैकादशीव्रतम्)',
      noteBodyPlaceholder: 'व्रतनियमः, सङ्कल्पः, पारणसमयः वा स्मरणं लिख्यताम्…',
      tagVrat: 'व्रतम्',
      tagSankalpa: 'सङ्कल्पः',
      tagReminder: 'स्मरणम्',
      tagGeneral: 'सामान्यम्',
      saveNoteBtn: 'टिप्पणी रक्ष्यताम्',
      updateNoteBtn: 'अद्यतनीक्रियताम्',
      cancelEditBtn: 'निरस्यताम्',
      deleteNoteBtn: 'निष्कास्यताम्',
      editNoteBtn: 'सम्पाद्यताम्',
      noNotesMsg: 'सम्प्रति किमपि टिप्पणीं न विद्यते। उपरि प्रथमं टिप्पणीं लिख्यताम्।',
      noteSavedToast: 'टिप्पणी स्थानीयतया सुरक्षिता।',
      noteDeletedToast: 'टिप्पणी निष्कासिता।',
      confirmDeleteNote: 'किम् इदं टिप्पणीं निष्कासयितुम् इच्छति?',
      backupTitle: 'रक्षणप्रतिलिपिः, अन्तर्जालस्थितिः, गोपनीयता च',
      exportJson: 'JSON प्रतिलिपिः निर्यास्यताम्',
      importJson: 'JSON प्रतिलिपिः आयास्यताम्',
      clearAllNotes: 'सर्वाणि टिप्पण्यानि निष्कास्यन्ताम्',
      confirmClearAll: 'किं सर्वाणि टिप्पण्यानि निष्कासयितुम् इच्छति? पूर्वं प्रतिलिपिं रक्षेत्।',
      exportSuccess: 'JSON प्रतिलिपिः अवतारिता।',
      importSuccess: 'प्रतिलिपिः सफलतापूर्वकम् आयाता! योजितानि टिप्पण्यानि:',
      importError: 'अमान्या सञ्चिका। कृपया शुद्धा Shri Panchangam JSON सञ्चिका चीयताम्।',
      swStatusLabel: 'अन्तर्जालरहिता स्थितिः:',
      swReady: 'सक्रिया — पूर्णतः अन्तर्जालरहिता',
      swPending: 'सज्जीक्रियते…',
      swUnsupported: 'सेवाकार्यकर्ता न समर्थितः',
      installAppBtn: 'अनुप्रयोगः स्थाप्यताम्',
      storageCountLabel: 'सुरक्षितानि टिप्पण्यानि:',
      // City Modal
      cityModalTitle: 'स्थानं निर्देशाङ्कौ वा चीयताम्',
      presetCitiesTab: 'प्रमुखभारतीयनगराणि',
      customCoordsTab: 'स्वनिर्धारित–अक्षांश–देशान्तरौ',
      citySearchPlaceholder: 'नगरम् अन्विष्यताम् (यथा: काशी, देहली, जयपुरम्)…',
      customCityName: 'स्थानस्य नाम',
      customLat: 'अक्षांशः (Latitude °N)',
      customLon: 'देशान्तरः (Longitude °E)',
      customTz: 'समयक्षेत्रम् (UTC घण्टाः)',
      applyCustomBtn: 'प्रयुज्यताम्',
      invalidCoords: 'कृपया शुद्धः अक्षांशः (-66.5–66.5) देशान्तरश्च (-180–180) प्रविश्यताम्।',
      cityUpdated: 'स्थानं परिवर्तितम्:',
      // About Modal
      aboutTitle: 'श्रीपञ्चाङ्गस्य परिचयः',
      aboutBody: 'श्रीपञ्चाङ्गम् एकः निःशुल्कः, विज्ञापनरहितः, अनुसरणरहितः, पूर्णतः अन्तर्जालरहितश्च वेब-अनुप्रयोगः अस्ति। सर्वाः खगोलगणनाः, सङ्कल्पनिर्माणं, व्यक्तिगतटिप्पण्यानि च भवतः उपकरणे एव सुरक्षितानि भवन्ति।',
      closeBtn: 'पिधीयताम्',
      liveUrlLabel: 'जालपुटम्:',
      privacyBadge: 'विज्ञापनरहितम् • अनुसरणरहितम् • पूर्णतः निजी',
      footerOfflineNote: 'सर्वा गणना अन्तर्जालरहिता निजा च',
      footerSourceLink: 'मूलसङ्केतः (GNU AGPLv3)',
      licenseLinkLabel: 'GNU AGPLv3 अनुज्ञापत्रम् (LICENSE)',
      noticeLinkLabel: 'व्यापारचिह्न–विधिकसूचना (NOTICE.md)'
    }
  };

  global.SP = global.SP || {};
  global.SP.Data = {
    CITIES,
    NAMES,
    MUHURTA_GUIDES,
    REASON_TEXT,
    BRANDING,
    I18N,
    toDevaNum
  };
})(window);
