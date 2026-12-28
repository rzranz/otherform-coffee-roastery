# Product Requirements Document (PRD): Other Form Coffee Roastery — Remotion Video Content Engine

## 1. Objective
Build a data-driven Remotion video generation pipeline for **Other Form Coffee Roastery** (`@otherformcoffee`) that turns the live roastery catalogue (`remotion/otherform-content.json` or Supabase `public.beans`) into high-craft, warm-woody vertical and widescreen social videos (Instagram Reels, TikTok, Stories, and website hero loops) without manual video editing.

## 2. Brand Direction & Visual System
- **Brand Name:** Other Form Coffee Roastery
- **Instagram:** `@otherformcoffee`
- **WhatsApp Order Desk:** `+62 877-7791-3577`
- **Roastery Address:** Jl. Neglawarna No.20 Komplek Neglasari 1, Pasanggrahan, Ujung Berung
- **Aesthetic Direction:** Warm Woody Editorial Luxury (Walnut, Aged Teak, Burnished Brass, Linen Paper)
- **Color Tokens:**
  - Deep Walnut (Premium Reserve canvas): `#1C1510`
  - Walnut Elevated Surface: `#261D17`
  - Warm Timber Linen (Everyday / Origin canvas): `#F6EFE6`
  - Espresso Ink: `#231A14`
  - Warm Ivory: `#F3EAE0`
  - Burnished Brass Accent: `#D4A36A` / `#B8864B`
- **Typography:**
  - Display Serif: `Cormorant Garamond` (Regular 400, Italic 400, SemiBold 600)
  - UI & Metadata Sans: `Plus Jakarta Sans` (Regular 400, SemiBold 600)
- **Logo Asset:** `/images/otherform-logo.jpg` (auto-constrained to square/circular emblem or `max-height: 72px` at 1080p)

## 3. Target Formats & Technical Specifications
| Format | Composition Suffix | Resolution | FPS | Duration | Primary Channel |
| --- | --- | --- | --- | --- | --- |
| Vertical Reel | `9x16` | `1080 x 1920` | `30` | `12s - 18s` (360-540 frames) | Instagram Reels, TikTok, WA Status |
| Feed Portrait | `4x5` | `1080 x 1350` | `30` | `12s - 15s` (360-450 frames) | Instagram Feed |
| Widescreen | `16x9` | `1920 x 1080` | `30` | `15s` (450 frames) | Website Hero, YouTube Shorts/Teaser |

## 4. Core Remotion Compositions

### Composition A: `WeeklyDropReel` (12s / 360 frames @ 30fps)
**Purpose:** Announce the 4 upcoming **"Ready Minggu Depan"** releases so followers pre-order via WhatsApp.
- **Featured Lots:**
  1. `Halu Specialty` (`RSV-01`)
  2. `Papandayan Honey` (`HNY-02`)
  3. `Choco Berry Tiramisu` (`RSV-03`, Trial Lot, Pangalengan)
  4. `Markisa Pangalengan` (`INF-01`)
- **Scene Breakdown:**
  - **Scene 1 (Frames 0-75 / 2.5s): Hook & Brand Intro** — Dark walnut canvas `#1C1510`, subtle grain parallax, logo reveal, serif headline `"Ready Next Week. Small-Batch Drop."`
  - **Scene 2 (Frames 75-285 / 7.0s): 4-Lot Rapid Editorial Showcase** — 52 frames (~1.75s) per bean: full-bleed photo zoom (`scale 1.0 -> 1.06`), brass hairline wipe, Lot Code, Bean Name, Process & Tasting Notes chips, Trial/Specialty tag.
  - **Scene 3 (Frames 285-360 / 2.5s): Pre-Order CTA** — Logo lockup, `"Pre-order via WhatsApp +62 877-7791-3577"`, website URL `otherform-coffee-roastery.vercel.app`, and `@otherformcoffee`.

### Composition B: `ReserveSpotlight` (15s / 450 frames @ 30fps)
**Purpose:** Luxury single-product spotlight for any **Premium Reserve** or **Co-Ferment / Infused** lot (*Halu Specialty*, *Papandayan Natural Anaerob*, *Choco Berry Tiramisu*, *Berry Whiskey*).
- **Scene Breakdown:**
  - **Scene 1 (Frames 0-90 / 3.0s): Atmospheric Opening** — Slow chiaroscuro zoom on `/images/premium-reserve.jpg` or `/images/infused-botanical.jpg`, lot code + origin fade-in.
  - **Scene 2 (Frames 90-240 / 5.0s): Provenance & Story Card** — Region, Altitude, Process, Varietal ledger sliding in along brass hairlines.
  - **Scene 3 (Frames 240-360 / 4.0s): Sensory Architecture Animation** — 4 animated brass bars (Acidity, Sweetness, Body, Aroma) + 4 tasting notes revealed sequentially.
  - **Scene 4 (Frames 360-450 / 3.0s): Allocation & CTA** — Edition size (`100g / 200g`), price in IDR, WhatsApp order CTA.

### Composition C: `OriginCatalogueCarousel` (18s / 540 frames @ 30fps)
**Purpose:** Brand storytelling reel introducing Other Form's complete 6-process menu (Specialty, Natural, Natural Anaerob, Honey, Fullwash, Co-Ferment/Infused) across West Java & Sumatra.
- **Scene Breakdown:**
  - **Scene 1 (Frames 0-75):** Manifesto `"Coffee, reshaped by heat, wood, and time."`
  - **Scene 2 (Frames 75-435):** 6 Process Chapters (60 frames / 2.0s each) listing the origins under each process (e.g., *Natural: Halu, Pangalengan, Manglayang, Puntang*).
  - **Scene 3 (Frames 435-540):** Full Roastery Address (Ujung Berung), Website & WhatsApp CTA.

## 5. Motion Choreography & Quality Guardrails
- **Easing:** Use Remotion `spring({ fps, frame, config: { damping: 200, stiffness: 120, mass: 0.8 } })` for calm, weighted editorial motion. Avoid bouncy/cartoonish springs (`damping < 12`).
- **Typography Safe Area:** Keep all text within `108px` horizontal margins and `240px` top/bottom safe zones on `9:16` so Instagram/TikTok UI overlays never clip copy.
- **Audio / SFX Cues:** Warm acoustic lo-fi / vinyl crackle bed (-16 LUFS) + subtle roast-drum / pour-over foley transition at scene cuts.
- **Data Binding:** Remotion compositions accept `remotion/otherform-content.json` directly as `defaultProps` / `--props=remotion/otherform-content.json`, and can optionally fetch live data from `GET https://otherform-coffee-roastery.vercel.app/api/beans`.

## 6. Success Metrics & Deliverables
- Single JSON source of truth: `remotion/otherform-content.json`
- Render command target:
  ```bash
  npx remotion render WeeklyDropReel out/weekly-drop.mp4 --props=./remotion/otherform-content.json
  npx remotion render ReserveSpotlight out/reserve-halu.mp4 --props=./remotion/otherform-content.json
  ```
- Output: Ready-to-post `.mp4` (H.264, `yuv420p`, 30fps) for `@otherformcoffee` Instagram Reels & WhatsApp broadcast.
