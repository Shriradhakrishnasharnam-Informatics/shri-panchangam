# श्री पञ्चाङ्गम् | Shri Panchangam

**शुद्धं, सुलभं, अन्तर्जालरहितम् — 100% Offline-First Hindu Almanac, Shri Sadhana & Environmental Awareness PWA**

[![Live App](https://img.shields.io/badge/Live_App-GitHub_Pages-D84315?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)
[![License: GNU AGPLv3](https://img.shields.io/badge/License-GNU_AGPLv3-1E3A8A?style=for-the-badge)](./LICENSE)
[![Offline First](https://img.shields.io/badge/PWA-100%25_Offline-2E7D32?style=for-the-badge)](#privacy--offline-architecture)
[![Languages](https://img.shields.io/badge/UI-हिन्दी_%7C_English_%7C_संस्कृतम्-6A1B9A?style=for-the-badge)](#trilingual-support)

**Shri Panchangam** is a fast, ad-free, privacy-respecting Progressive Web App (PWA) for daily Hindu Panchang calculations, **Shri Sadhana** practice, Shastric Muhurta guidance, eclipse tracking, Vrat reminders, Classical Sanskrit Sankalpa generation, and opt-in weather & earthquake awareness. Built to run smoothly on Smartphone, Tablet, Chromebook, Googlebook, Laptop, Desktop & Cloud without requiring an account sign-in.

👉 **Launch Live App:** [https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)

---

## Key Features

### 1. Daily Panchangam Dashboard (`#dashboard`)
* **Exact Start & End Timings (12h / 24h Toggle):** Offline **Jean Meeus** (Ch. 25 & Ch. 47) + **Lahiri (Chitra Paksha) Ayanamsa** calculations showing exact **Start Date & Time** and **End Date & Time** for **Tithi, Nakshatra, Yoga, and Karana**.
* **Kshaya & Vriddhi Tithi + Surya Sankranti:** Automatically highlights **Kshaya Tithi**, **Vriddhi Tithi**, and **Surya Sankranti** ingress timestamps, plus a live progress bar for the currently running Tithi.
* **Sun, Muhurta & Choghadiya:** Sunrise/Sunset, Day Length, Solar Noon, Brahma Muhurta, Rahu Kaal, Yamaganda, Gulika Kaal, Abhijit Muhurta, and Day/Night Choghadiya with live `NOW` highlighting.
* **Location Presets:** Defaults to **Varanasi (25.3176° N, 82.9739° E)** with 22 major Indian city presets and custom latitude/longitude/UTC offset support.

### 2. Kshaur Karma (क्षौर कर्म) Shastric Engine (`#kshaur`)
* Exact classical rule evaluation:
  * **Prescribed Days (विहित):** Wednesday & Friday.
  * **Prohibited Days (त्याज्य):** Sunday, Monday, Tuesday, Thursday, Saturday.
  * **Prohibited Tithis:** Chaturthi (4), Ashtami (8), Navami (9), Ekadashi (11), Dwadashi (12), Chaturdashi (14), Purnima, Amavasya, and **Surya Sankranti**.
  * **Prohibited Nakshatras:** Krittika, Rohini, Magha, Uttara Phalguni, Anuradha.
  * **Additional Prohibitions:** **Sandhya Kala** (dawn/dusk ±36 min), **Night** (sunset to sunrise), and the exact **9th day** from the previous logged Kshaur Karma.
* Includes 1-tap **"Log Kshaur Completed Today"** tracking and a **30-day Next Auspicious Kshaur Days** preview.

### 3. Surya Grahan & Chandra Grahan Tracker (`#grahan`)
* Verified 100% offline **NASA GSFC (2025–2035)** ephemeris for Solar and Lunar eclipses.
* Displays type (*Total / Annular / Partial / Penumbral / Hybrid*), **India / local visibility**, **Sparsha / Madhya / Moksha** timestamps, automatic **Sutak Kala** (12 hrs prior for Solar, 9 hrs prior for Lunar — noting Upachhaya/Penumbral nuance), and a 7-day Dashboard alert banner.

### 4. Customizable Vrat & Parva Reminders (`#reminders`)
* Individual ON/OFF toggles for *Ekadashi, Purnima, Amavasya, Pradosh/Trayodashi, Ashtami, Chaturdashi (Masik Shivaratri), Sankashti & Vinayaka Chaturthi, Surya Sankranti, Grahan,* **Saptaha-Vrat** (7 weekly weekday fasts), and **Custom User Vrats**.
* Configurable lead time (*evening before*, *same morning*, or *both*).
* **Triple-Reliability Delivery:**
  1. Browser / PWA **Notifications API** (with permission & test button).
  2. Prominent **In-App Upcoming Vrat Banner** for today and tomorrow.
  3. **1-Tap `.ics` Calendar Export** (6 or 12 months) with RFC 5545 `VALARM` triggers so native device calendars ring even when the browser is closed.

### 5. Opt-In Weather, Rain, Storm & Earthquake Alerts (`#weather`)
* **Privacy-First Opt-In (`OFF` by default):** Powered by free, zero-API-key open feeds:
  * **Open-Meteo** (`api.open-meteo.com/v1/forecast`): Current weather, humidity, rain, wind/gusts, 24-hour rain & storm timeline, and high-contrast Thunderstorm / Heavy Rain / High-Wind alerts.
  * **USGS GeoJSON Feed** (`earthquake.usgs.gov/fdsnws/event/1/query`): Last 7 days of M2.5+ tremors within a selectable radius (500–2000 km) with M4.5+ nearby warning badges.
* **Offline-First Caching:** Cached locally with *Last updated* timestamp and graceful offline fallback (zero uncaught errors).

### 6. Shri Sadhana (श्री साधना) Workspace (`#sadhana`)
All 6 modules integrated directly inside Shri Panchangam:
1. **Custom Ishta Devata & Multi-Mantra Manager:** 9 universal starter presets (*Shri Radha Krishna Sharanam, Shri Radha, Om Namo Bhagavate Vasudevaya, Om Namah Shivaya, Shri Ram Jai Ram, Ganesha, Hanuman, Durga, Gayatri*) plus unlimited custom profiles (`27`, `54`, `108`, or custom beads).
2. **Tactile Digital 108-Bead Mala & Likhit Naam Jaap:** Interactive SVG 108-bead ring (*Tulsi, Rudraksha, Sandalwood, Grayscale*), Sumeru completion chime, **Likhit Naam Jaap** writing mode syncing the exact same count, offline **Web Audio API** sound, haptics, **Spacebar / Volume-key** counting, **Screen Wake Lock**, Undo (`-1`), and Accidental-Reset Lock.
3. **Sankalpa Tracker & Analytics:** Long-term vows with daily pace calculator, live Panchang synergy header, current/longest streak, monthly/lifetime totals, **90-day streak heatmap**, per-Ishta breakdown, and print-friendly summary.
4. **Stotra, Path & Mantra Sangrah:** Authentic starter Devanagari stotras, font size & line spacing sliders, auto-scroll play/pause, Custom Stotra Creator, and **Deduplicating Devanagari JSON Importer/Exporter**.
5. **Dhyana & Guided Pranayama Timer:** Offline Web Audio API start/interval/end bells with guided breathing cadences (*Anulom-Vilom, 4-4-4-4 Sama Vritti, 4-7-8 Calm, Custom*) legible in Grayscale mode.
6. **Unified Backup & Shri Sarvam Sync:** Dedicated **`SRK_Sadhana_DB`** (leaving `SRK_Panchangam_DB` untouched), 1-tap **Export / Merge Full Panchang & Sadhana Backup (`.json`)**, and `postMessage` theme/language sync from parent **Shri Sarvam**.

### 7. Additional Core Features
* **1-Tap Classical Sanskrit Sankalpa Generator (`#sankalpa`)** with Purnimanta/Amanta toggle, gender-inflected Gotra/Name suffixes, word-by-word breakdown, and 1-tap Copy.
* **1-Tap WhatsApp Share Card (`#share`)** HTML5 `<canvas>` PNG generator (`1080×1350` & `1080×1080`).
* **Personal Vrat & Sankalpa Notes (`#notes`)** stored in `SRK_Panchangam_DB` with JSON Export/Import backup.

---

## Trilingual Support

Every visible label, rule, badge, button, tab, date, month, weekday, and toast switches instantly across **हिन्दी (Hindi)**, **English**, and **संस्कृतम् (Classical Sanskrit)** via the top-bar selector (persisted in `localStorage`).

---

## Privacy & Offline Architecture

* **Zero Ads & Zero Trackers:** No analytics scripts, no ad networks, and no login walls.
* **100% Local Data:** Stored in `localStorage`, `SRK_Panchangam_DB`, and `SRK_Sadhana_DB` (IndexedDB). External network calls occur **only** if the user explicitly opts into Live Weather & Earthquake Alerts.
* **Offline-First PWA:** Relative `./` asset paths, `manifest.json`, crisp saffron-vermilion **श्री** `favicon.svg`, and versioned Service Worker (`sw.js` `v2.0.0`) using Cache-First for app shell assets and Network-First with cache fallback for live weather/earthquake endpoints.
* **Accessible Design:** `Noto Serif Devanagari` and `Noto Sans Devanagari` fonts, Light/Dark modes, and strict icon + text + border high-contrast legibility even in **Grayscale** mode across Smartphone, Tablet, Chromebook, Googlebook, Laptop, Desktop & Cloud.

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

Pursuant to **Section 7(e)** of the GNU Affero General Public License v3.0, **Shriradhakrishnasharnam Informatics**, **Shri Panchangam** (**श्री पञ्चाङ्गम्**), **Shri Sadhana** (**श्री साधना**), all other **Shri** ecosystem product names (including *Shri Pratispardha*, *Shri Karyalaya*, *Shri Vittam*, *Shri Aarogyam*, *Shri Anveshaka*, and *Shri Sarvam*), and the **श्री** favicon/emblem badge ([`favicon.svg`](./favicon.svg)) remain the exclusive trademarks and brand identifiers of **B. R. Shriradhakrishnasharnam / Shriradhakrishnasharnam Informatics**.

While the source code is licensed under GNU AGPLv3, that license does **not** grant permission to use these names or visual brand assets to endorse, rebrand, or imply official affiliation with forked, modified, or derivative versions without prior written permission. See [NOTICE.md](./NOTICE.md) for details.

## Contributing & CLA

Contributions (bug fixes, astronomical refinements, documentation, stotra collections, and Hindi / English / Classical Sanskrit localizations) are welcome. By submitting a Pull Request or any other contribution to this repository, you agree to the organization's **[Contributor License Agreement (`CLA.md`)](https://github.com/Shriradhakrishnasharnam-Informatics/.github/blob/main/CLA.md)** in the [Shriradhakrishnasharnam-Informatics/.github](https://github.com/Shriradhakrishnasharnam-Informatics/.github) repository.

---

* **English:** A Shriradhakrishnasharnam Informatics Initiative
* **हिन्दी:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स का एक उपक्रम
* **संस्कृतम्:** श्रीराधाकृष्णशरणम् इन्फॉर्मेटिक्स इत्यस्य उपक्रमः
* **Source Code:** [Source Code (GNU AGPLv3)](https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam)
