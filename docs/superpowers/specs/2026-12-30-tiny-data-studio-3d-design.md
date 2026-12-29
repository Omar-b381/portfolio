# Omar's Tiny Data Studio — 3D Interactive Portfolio Design

**Date:** 2026-12-30  
**Target Repo:** `https://github.com/Omar-b381/portfolio` (`omarbuilds.tech`)  
**Inspiration:** `iNATS/tiny-office` (living 3D isometric office with working characters) + `img2threejs/img2threejs` (lightweight, code-only procedural Three.js models with zero heavy `.glb`/`.obj` downloads).

## Intent & Goals
- Give visitors an unforgettable, interactive 3D studio experience that visually demonstrates Omar Badr's work across **Power BI & Dashboards**, **AI & n8n Automation**, and **Data Analysis & Machine Learning**.
- Preserve 100% of existing bilingual (EN/AR) content, SEO metadata, Google Analytics, and all existing project/blog pages (`projects/*.html`, `ar/projects/*.html`, `en/blog/`, `ar/blog/`).
- Stay 100% static and build-free so it deploys directly on GitHub Pages with fast first paint.

## Approaches Considered
1. **Dual-Mode 3D Studio + Classic Report Fallback (Chosen):** Homepage opens directly into the interactive 3D studio with a 1-click header toggle to switch to the existing Power BI Classic Report view (and automatic fallback if WebGL is unavailable).
2. **Pure 3D Only (Rejected):** Sacrifices SEO, quick mobile skimming, and accessibility for visitors in a hurry.
3. **3D Hero Box Only (Rejected):** Feels decorative rather than a cohesive new website concept.

## Architecture
- `studio/studio-data.js`: Bilingual (EN/AR) station metadata, projects, services, experience, proof, blog links, and contact links, with automatic relative asset/link prefixing for root (`/`) and Arabic (`/ar/`).
- `studio/studio-scene.js`: Procedural Three.js isometric office featuring 5 interactive stations (`powerbi`, `automation`, `ml`, `omar`, `proof`), 3 animated procedural characters (Omar, BI Bot, Auto Bot) with desk/coffee-break waypoints, real project screenshots mapped onto 3D monitors, smooth camera focus transitions, Day/Night lighting synced with `data-theme`, and 3D-to-2D projected HTML station pins for crisp Arabic/English typography.
- `studio/studio-ui.js`: Manages the Studio HUD, bottom station switcher, RTL-aware slide-over detail drawer, keyboard navigation (`Esc`, `1-5`), and 1-click toggle between `3D Studio` and `Classic Report`.
- `studio/studio.css`: Scoped styles built on existing brand tokens (`--ink: #0C3B3C`, `--amber: #E8A33D`, `--teal: #2E7D74`, light/dark modes) using CSS logical properties for RTL/LTR parity.

## Constraints
- Static HTML/CSS/JS only (no build step required for GitHub Pages).
- Zero external binary 3D models; all geometry is procedural Three.js code.
- Never push to remote without explicit user review and approval.
