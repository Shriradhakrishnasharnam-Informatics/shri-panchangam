# श्री पञ्चाङ्गम् | Shri Panchangam

**शुद्धं, सुलभं, अन्तर्जालरहितम् — 100% Offline-First Hindu Panchangam, Muhurta & Classical Sanskrit Sankalpa PWA**

[![Live App](https://img.shields.io/badge/Live_App-GitHub_Pages-D84315?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)
[![License: GNU AGPLv3](https://img.shields.io/badge/License-GNU_AGPLv3-1E3A8A?style=for-the-badge)](./LICENSE)
[![Offline First](https://img.shields.io/badge/PWA-100%25_Offline-2E7D32?style=for-the-badge)](#privacy--offline-architecture)
[![Languages](https://img.shields.io/badge/UI-हिन्दी_%7C_English_%7C_संस्कृतम्-6A1B9A?style=for-the-badge)](#trilingual-support)

**Shri Panchangam** is a fast, ad-free, privacy-respecting Progressive Web App (PWA) for daily Hindu Panchang calculations, traditional Muhurta guidance, Ekadashi/Vrat tracking, and 1-tap Classical Sanskrit Sankalpa generation. Built to run smoothly on smartphones and 12-inch tablets without requiring an internet connection or account sign-in.

👉 **Launch Live App:** [https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)

---

## Key Features

* **Daily Panchangam Dashboard (पञ्चाङ्गम्):**
  * Offline astronomical calculations (**Jean Meeus** solar/lunar algorithms with **Lahiri / Chitra Paksha Ayanamsa**) for **Vara, Tithi (Paksha + end time + progress), Nakshatra (Pada + end time), Yoga, and Karana**.
  * Local **Sunrise / Sunset**, **Day Length**, **Solar Noon**, **Brahma Muhurta**, **Rahu Kaal**, **Yamaganda**, **Gulika Kaal**, **Abhijit Muhurta**, and **Day/Night Choghadiya** with a live active-slot indicator.
  * Defaults to **Varanasi (25.3176° N, 82.9739° E)** with 22 major Indian city presets plus custom latitude, longitude, and UTC timezone offset support.
* **Muhurta & Sanskar Guide + 60-Day Vrat Radar (मुहूर्त व व्रत):**
  * Searchable offline guide with dynamic daily suitability badges for **Kshaur Karma (क्षौर कर्म)**, **Vidyarambh (विद्यारम्भ)**, **Vivah Muhurta (विवाह मुहूर्त)**, plus *Griha Pravesh*, *Yatra / Dishashool*, and *Purchase / Vehicle*.
  * **60-Day Vrat Radar** listing upcoming **Ekadashi, Pradosh, Purnima, and Amavasya** dates with filter chips and 1-tap jump-to-date or add-note actions.
* **1-Tap Sanskrit Sankalpa Generator (सङ्कल्प):**
  * Auto-fills today's *Vikram Samvat, Shaka Samvat, Samvatsara, Ayana, Ritu, Masa (Purnimanta/Amanta), Paksha, Tithi, Vara, Nakshatra, Yoga, Karana,* and *Sun/Moon Rashi* into a grammatically accurate Classical Sanskrit Sankalpa (Short or Detailed mode).
  * Optional local-only fields for *Kshetra (City)*, *Gotra*, *Name*, suffix/gender agreement, and Puja/Vrat purpose, with a word-by-word breakdown, 1-tap Copy, Share, and Save to Notes.
* **1-Tap WhatsApp Share Card (शेयर कार्ड):**
  * High-resolution HTML5 `<canvas>` PNG generator (`1080×1350` Portrait 4:5 or `1080×1080` Square 1:1) with Golden Parchment and Deep Night themes, Download PNG, Copy Image, and Web Share API support.
* **Personal Vrat & Sankalpa Notes + JSON Backup (नोट्स व डेटा):**
  * Full CRUD stored strictly on-device in **IndexedDB (`SRK_Panchangam_DB`)**.
  * 1-tap **Export JSON Backup** and **Import JSON Backup** with schema validation and safe merge.

---

## Trilingual Support

Every visible label, heading, button, tab, tooltip, toast, date, month, weekday, and Panchang term switches instantly via the top-bar selector (persisted in `localStorage`):

* **हिन्दी (Hindi)**
* **English**
* **संस्कृतम् (Classical Sanskrit)**

---

## Privacy & Offline Architecture

* **Zero Ads & Zero Trackers:** No analytics scripts, no third-party ad networks, and no login walls.
* **100% Local Storage:** All preferences, city settings, Sankalpa fields, and personal notes stay strictly inside your browser (`localStorage` + `IndexedDB: SRK_Panchangam_DB`).
* **Offline-First PWA:** Relative `./` asset paths for clean GitHub Pages subpath hosting, `manifest.json`, crisp SVG icon (`favicon.svg`), and a versioned Service Worker (`sw.js`).
* **High Contrast & Accessibility:** Uses `Noto Serif Devanagari` and `Noto Sans Devanagari` with system Devanagari fallbacks, Light/Dark modes, and icon + text + border indicators legible even in **Grayscale** mode.

---

## Astronomical Calculation Note

All Panchang timings are computed offline on your device using Jean Meeus solar and lunar algorithms (Ch. 25 & Ch. 47) with **Lahiri (Chitra Paksha) Ayanamsa**. Minor differences of a few minutes may occur compared to printed regional Panchangs depending on local *Siddhanta* conventions, elevation, or horizon refraction. For major *Sanskaras* (such as *Vivah* lagna matching), always consult a qualified local *Acharya* or *Jyotishi*.

---

## Running Locally

No build step or backend server is required:

```bash
git clone https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam.git
cd shri-panchangam
# Serve with any static server (e.g., Python)
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## License & Dual-Licensing

This project is licensed under the **GNU Affero General Public License v3.0 or later (GNU AGPLv3)** — see [LICENSE](./LICENSE) for the full verbatim license text and [NOTICE.md](./NOTICE.md) (also available as plain-text [NOTICE](./NOTICE)) for the complete 5-part legal, trademark, dual-licensing, and CLA notice.

Under the GNU AGPLv3, you are free to use, study, share, and modify this software, provided that derivative works and modified versions made available over a network are also distributed under the same GNU AGPLv3 license with full Corresponding Source.

**Commercial Dual-Licensing:** Organizations or individuals wishing to use, embed, or distribute this software in closed-source, proprietary, or commercially monetized products without complying with GNU AGPLv3 copyleft obligations must obtain a separate written commercial license from **Shriradhakrishnasharnam Informatics**.

## Trademark Notice (AGPLv3 Section 7(e))

Pursuant to **Section 7(e)** of the GNU Affero General Public License v3.0, **Shriradhakrishnasharnam Informatics**, **Shri Panchangam** (**श्री पञ्चाङ्गम्**), all other **Shri** ecosystem product names (including *Shri Pratispardha*, *Shri Karyalaya*, *Shri Vittam*, *Shri Aarogyam*, *Shri Anveshaka*, and *Shri Sarvam*), and the **श्री** favicon/emblem badge ([`favicon.svg`](./favicon.svg)) remain the exclusive trademarks and brand identifiers of **B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics**.

While the source code is licensed under GNU AGPLv3, that license does **not** grant permission to use these names or visual brand assets to endorse, rebrand, or imply official affiliation with forked, modified, or derivative versions without prior written permission. See [NOTICE.md](./NOTICE.md) for details.

## Contributing & CLA

Contributions (bug fixes, astronomical refinements, documentation, and Hindi / English / Classical Sanskrit localizations) are welcome. By submitting a Pull Request or any other contribution to this repository, you agree to the organization's **[Contributor License Agreement (`CLA.md`)](https://github.com/Shriradhakrishnasharnam-Informatics/.github/blob/main/CLA.md)** in the [Shriradhakrishnasharnam-Informatics/.github](https://github.com/Shriradhakrishnasharnam-Informatics/.github) repository.

---

* **English:** A Shriradhakrishnasharnam Informatics Initiative
* **हिन्दी:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स का एक उपक्रम
* **संस्कृतम्:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स इत्यस्य उपक्रमः
* **Source Code:** [Source Code (GNU AGPLv3)](https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam)
