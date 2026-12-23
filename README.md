# श्री पञ्चाङ्गम् | Shri Panchangam

**शुद्धं, सुलभं, अन्तर्जालरहितम् — Offline-First Hindu Panchangam, Muhurta & Sanskrit Sankalpa PWA**

[![Live App](https://img.shields.io/badge/Live_App-GitHub_Pages-D84315?style=for-the-badge)](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)
[![License: MIT](https://img.shields.io/badge/License-MIT-FFB300?style=for-the-badge)](./LICENSE)
[![Offline First](https://img.shields.io/badge/PWA-100%25_Offline-2E7D32?style=for-the-badge)](#privacy--offline-architecture)
[![Languages](https://img.shields.io/badge/UI-हिन्दी_%7C_English_%7C_संस्कृतम्-6A1B9A?style=for-the-badge)](#trilingual-support)

**Shri Panchangam** is a fast, ad-free, privacy-respecting Progressive Web App (PWA) for daily Hindu Panchang calculations, traditional Muhurta guidance, Ekadashi/Vrat tracking, and 1-tap Classical Sanskrit Sankalpa generation. Built to run smoothly on everyday smartphones and tablets without requiring an internet connection or account sign-in.

👉 **Launch Live App:** [https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/](https://shriradhakrishnasharnam-informatics.github.io/shri-panchangam/)

---

## Key Features

* **Daily Panchangam Dashboard (आज का पञ्चाङ्गम्):**
  * Offline astronomical calculation (Meeus solar/lunar algorithms with Lahiri Ayanamsa) for **Vara, Tithi (Paksha + end time), Nakshatra, Yoga, and Karana**.
  * Local **Sunrise / Sunset**, **Rahu Kaal**, **Abhijit Muhurta**, and **Day/Night Choghadiya**.
  * Default location set to **Varanasi (काशी)** with quick presets for major Indian cities and custom latitude/longitude support.
* **Muhurta & Sanskar Guide (मुहूर्त एवं संस्कार):**
  * Daily suitability checker and classical rules for **Kshaur Karma (क्षौर कर्म)**, **Vidyarambh (विद्यारम्भ)**, and **Vivah Muhurta (विवाह मुहूर्त)**.
  * **60-Day Vrat Radar** highlighting upcoming **Ekadashi, Pradosh, Purnima, and Amavasya** dates.
* **1-Tap Sanskrit Sankalpa Generator (सङ्कल्प-निर्माणम्):**
  * Automatically fills today's *Samvat, Ayana, Ritu, Masa, Paksha, Tithi, Vara,* and *Nakshatra* into a grammatically structured Classical Sanskrit Sankalpa.
  * Optional local-only fields for *Kshetra (City)*, *Gotra*, and *Name* with 1-tap Copy.
* **1-Tap WhatsApp Share Card:**
  * Generates a clean, high-resolution PNG card of today's Panchang directly on your device for sharing on WhatsApp, Telegram, or family groups.
* **Accessible Reading Experience:**
  * Clean Unicode Devanagari rendering (`Noto Serif Devanagari` & `Noto Sans Devanagari`), **Light & Dark modes**, and high-contrast legibility even in **Grayscale** reading mode.

---

## Trilingual Support

Every label, heading, button, weekday, and month switches instantaneously via the top-bar selector (persisted locally):

* **हिन्दी (Hindi)**
* **English**
* **संस्कृतम् (Classical Sanskrit)**

---

## Privacy & Offline Architecture

* **Zero Ads & Zero Trackers:** No analytics scripts, no third-party ad networks, and no forced login walls.
* **100% Local Storage:** Your personal Vrat notes, Sankalpa preferences, and city settings stay strictly on your device using **IndexedDB (`SRK_Panchangam_DB`)** and `localStorage`.
* **Data Ownership:** Includes 1-tap **Export JSON Backup** and **Import JSON Backup**.
* **Installable PWA:** Open the live link in Chrome, Edge, or Firefox and tap **Install App / Add to Home Screen** for full offline use.

---

## Astronomical Calculation Note

All Panchang timings are computed offline using standard astronomical approximations with **Lahiri (Chitra Paksha) Ayanamsa**. Minor variations of a few minutes may occur compared to regional printed Panchangs depending on local *Siddhanta* conventions, elevation, or horizon refraction. For major *Sanskaras*, always consult a qualified local *Acharya* or *Jyotishi*.

---

## Running Locally

No build step or backend server is required:

```bash
git clone [https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam.git](https://github.com/Shriradhakrishnasharnam-Informatics/shri-panchangam.git)
cd shri-panchangam
# Serve with any static server (e.g., Python)
python3 -m http.server 8000
