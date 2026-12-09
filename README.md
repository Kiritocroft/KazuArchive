# KazuCrive

Interactive 13-world personal game archive built with React, TypeScript, GSAP, Lenis, and Three.js. Each save slot (`01` through `13`) switches the live palette, typography, GLSL atmosphere shader, OST audio, character stage composition, collector dossiers, and footer minigame.

## Showcase

<!-- =========================================================================
  UPLOAD VIDEO SHOWCASE DI SINI:
  1. Buka README.md ini di GitHub -> klik Edit (ikon pensil).
  2. Drag & drop file video (mis. kazucrive-remotion.mp4) langsung ke area
     di bawah komentar ini; GitHub akan otomatis menghasilkan link
     https://github.com/user-attachments/assets/... yang langsung jadi player.
  3. Hapus baris placeholder jika sudah terpasang.
========================================================================= -->

<!-- PASTE / DRAG-AND-DROP SHOWCASE VIDEO URL BELOW THIS LINE -->

<!-- END SHOWCASE VIDEO -->

## 13 Game Worlds

| Slot | World | Theme Polarity |
| --- | --- | --- |
| 01 | Wuthering Waves | Dark |
| 02 | Cyberpunk 2077 | Dark |
| 03 | Elden Ring | Dark |
| 04 | A Space for the Unbound | Light |
| 05 | Honkai: Star Rail | Dark |
| 06 | VALORANT | Light |
| 07 | Limbus Company | Dark |
| 08 | Monster Hunter Rise | Light |
| 09 | Zenless Zone Zero | Dark |
| 10 | Final Fantasy VII Remake | Dark |
| 11 | Warframe | Dark |
| 12 | EA Sports FC 26 | Dark |
| 13 | Roblox | Light |

## Core Features

- **13-World Save Slot Stage**: Full-bleed multi-plane character stage with 52 transparent WebP character cutouts, alpha-pixel exact hover hit testing, crossover squad mixer, and a 5-blade chromatic shutter transition (`WorldTransitionOverlay`).
- **Live GLSL Atmosphere & Per-World Motifs**: Three.js shader backdrop (`AtmosphereCanvas`) that morphs palette and mood per world and automatically pauses when scrolled off-screen or when the browser tab is hidden.
- **Games Gallery & Helio 3D Dossiers**: 13-card world gallery with pop-out cutouts, polarities filter (`ALL 13`, `DARK`, `LIGHT`), and 3D flip collector dossier cards (`HelioDossierDeck`).
- **Theme-Adaptive Minigame Footer**: Interactive arcade minigame (`RadishCounterFooter`) whose mechanics and visuals adapt to the active world.
- **60fps Pipeline**: All 52 character cutouts are served as WebP (`5.71 MB` total) with background `img.decode()` preloading for adjacent slots and hovered cards, compositor-only transforms, and reduced-motion support.

## Tech Stack

- **Framework**: React 19, TypeScript 5.8, React Router 7
- **Build & Styling**: Vite 6, Tailwind CSS 4
- **Motion & 3D**: GSAP 3 (`@gsap/react`, `ScrollTrigger`), Lenis smooth scroll, Three.js (`WebGLRenderer` + custom GLSL fragment shader)
- **Icons**: Lucide React

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Project Structure

```text
public/
  characters/        # 52 transparent WebP character cutouts grouped by world slug
src/
  components/        # HeroWorldStage, AtmosphereCanvas, WorldGallery, HelioDossierDeck, RadishCounterFooter, etc.
  context/           # ArchiveContext (world state, transitions, crossover, audio, preloader)
  data/              # games.ts (13 worlds & 52 characters), worldTracks.ts
  hooks/             # useLenisGsap, useReducedMotion
  pages/             # HomePage, WorldDetailPage
  shaders/           # worldAtmosphere.glsl.ts
  styles/            # global.css, tokens.css
  utils/             # alphaHitTest, imagePreloader, portraitFraming, soundEngine
```

## License

Licensed under the **MIT-Style Non-Commercial Attribution License (MIT-NC)**. See [LICENSE](./LICENSE) for full terms and attribution requirements.
