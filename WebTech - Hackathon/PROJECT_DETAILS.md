# NIGEHBAN (نگہبان) — Project Details & Features

NIGEHBAN (Urdu: *Guardian / Protector*) is a premium, community-driven civic platform tailored for Karachi. Built to replace cluttered, complex government forms, NIGEHBAN is a streamlined, mobile-first utility featuring visual hierarchy, interactive data visualizations, and citizen engagement features.

---

## 🌟 Project Overview

Karachi faces unique infrastructure challenges regarding water distribution, seasonal urban flooding, and municipal services. NIGEHBAN empowers citizens to transition from passive observers to active protectors of their local grid.

### Technology Stack
- **Frontend Core:** React 19, TypeScript, and Vite.
- **Styling Framework:** Tailwind CSS (configured for a dark theme with standard PostCSS compilation).
- **Icons & Graphics:** `lucide-react` icons and custom responsive HTML5 Canvas rendering for live map overlays.
- **Database & Sync:** Custom React Context API persisted via client-side `localStorage`.

### Visual Identity & Theme
- **Background Palette:** Premium Deep Navy (`#07111F`, `#0d1e30`, `#112236`) providing maximum contrast.
- **Accent Palette:** Vibrant Cyan (`#00D4FF`) representing water/resolution.
- **Glow Alert Indicators:** 
  - 🔴 **Critical:** Red (`#EF4444`) for sewer overflows or high-hazard zones.
  - 🟠 **High:** Orange (`#F59E0B`) for heavy rain vulnerabilities.
  - 🟢 **Moderate:** Green (`#22C55E`) for confirmed/ongoing fixes.
- **Typography:** Display Headings styled in `Syne` and body copy in `DM Sans`.

---

## 🚀 Key Features & Functionality

### 1. Bilingual Translation Engine (English & Urdu)
- Direct top-bar toggle adjusts the interface from English to native Urdu translations.
- Adapts texts, placeholders, wizard prompts, and badges seamlessly.

### 2. Animated Connection Simulator & Offline Queuing
- Integrates a real-time connection toggle (`Online` / `Offline`) to simulate poor connectivity.
- **Offline Mode:** When disconnected, citizens can still submit reports. The platform caches attachments, geolocations, and descriptions locally, indicating that reports are safely *Queued Offline*.
- **Automatic Sync:** Re-establishing connection triggers a background synchronization that pushes cached items to the central database, prompting a success banner notification.

### 3. Low-Bandwidth Mode
- Designed for low-connectivity neighborhoods or older mobile devices.
- Toggling **Low-Bandwidth Mode** strips away heavy HTML5 canvases and resource-heavy UI cards.
- It swaps interactive layouts with clean, minimal vector summaries and structured text tables.

### 4. Interactive Canvas Heatmaps
- Replaces heavy Leaflet map dependencies with lightweight `<canvas>` graphics rendering glowing nodes, path lines, and dynamic hotspot rings:
  - **Live Heatmap:** Visualizes reported issues across town sectors (Gulshan, DHA, Lyari, Korangi). Features category filtering (Water, Flood, Sewer, Roads, Light, Garbage) and clicking hotspots opens report files.
  - **Flood Prediction Map:** Shows predictive flood risk percentages overlaying monsoon forecasts.
  - **Authority Dispatch Pins:** Highlights deployed maintenance crew locations.

### 5. 5-Step Reporting Wizard
Guarantees a hassle-free filing process completed in under 20 seconds:
- **Step 1 (Category):** Large visual selection tiles representing municipal categories.
- **Step 2 (Photo):** Drag-and-drop attachment uploads with realistic placeholder compression.
- **Step 3 (Location):** Automatic coordinates check mapping the reporting grid.
- **Step 4 (Speech Transcription):** Input textarea with a simulated voice recorder button that dictates and transcribes descriptions.
- **Step 5 (Review):** Summary confirmation list to verify all facts before dispatch.

### 6. Airbnb-style Details Page & Trust Verification
- Shows repair timelines tracking issues from `Reported` ➔ `Verified` ➔ `Assigned` ➔ `Resolved`.
- **Trust Mechanics:** Neighbors confirm or deny issues (`✓ Confirm` / `✕ Deny`). Confirming adds the user's initial to the avatar pile, increases validation stats, and updates citizen XP.
- **Community Dialogue:** Threaded comments system for local updates.

### 7. Gamified Citizen Reputation Profiles
- Rewards civic engagement with XP progression.
- Tiers adapt based on community verifications:
  - **Observer** (0 - 100 XP) — Initial discovery phase.
  - **Contributor** (101 - 300 XP) — Active reporting.
  - **Community Guardian** (301 - 600 XP) — High verification ratings.
  - **City Champion** (601+ XP) — Civic leadership status.

### 8. Authority Operations Center
- Operational dashboard for city administrators:
  - Live priority queue tracking unresolved issues.
  - Interactive "Assign" options that dispatch response crews.
  - Status updates that instantly transition reports from "Assigned" to "Resolved" across the site.
  - Metrics cards monitoring average response SLA hours, active cases, and verified scores.
