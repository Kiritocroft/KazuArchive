# DESIGN.md: KazuCrive v6 Visual Direction Specification

## 1. Aesthetic Direction & Core Philosophy
- **Product**: **KazuCrive v6** (Personal 13-Game Interactive Showcase & Multi-Plane Character Archive)
- **Visual Anchor**: Locked visually via 22 approved PairDraw master artboards in `KazuCrivePairdraw.fig` (`01..13` bespoke Hero Posters on Page 1; `B1..B8` Gallery, Dossiers, Monograph, Primer, Symmetrical Matrix, Mobile Redesign, and `B9` Theme-Adaptive Minigame Footer on Page 2).
- **Strict Asset Integrity**: **52 verified official transparent PNGs** (`1 character = 1 separate transparent PNG`). Zero AI-generated character art; Sephiroth retired for cohesive FFVII Remake studio lighting (`Cloud + Tifa + Aerith`).
- **Core Signatures**:
  1. **Solaris-III Harmonized Scrolltide Primer Preloader (`B5` + `B7`)**: Re-themed obsidian-and-champagne-gold studio canvas (`#070A0F` / `#0D121B` / `#E8C67A` / `#7EE8FA` + 5-Star Tacet Mark SVG) that melts seamlessly into `01 Wuthering Waves`, preserving the 3 animated pixel-art painters rolling the live 13-World Color-Spectrum Mural, `99% Watching Paint Dry` stellar pixel rain, click-anywhere ASMR paint pops, hold-to-rush `5X` turbo crew, and obsidian-gold 5-strip exit curtain.
  2. **5-Blade Chromatic World-Switch Shutter Transitions & Clickable Gallery Cards**: Clicking anywhere on a 13-World Gallery card body fires the 480ms staggered 5-blade shutter wipe in the incoming world's palette, scrolls to the stage, and updates the live Archive Passport.
  3. **Tactile ASMR Web Audio (Default ON with Persistent Mute Toggle)**: Creamy mechanical switch thocks, pentatonic paint-pop droplets, soft roller ticks, raindrop plinks, harmonic shutter chimes, and Radish pentatonic combo synth notes default to ON (`soundEnabled = true`), unlock automatically on first pointer/key gesture, and can be muted anytime via the persistent header `SFX ON / OFF` button.
  4. **Visual-First Borderless Mobile Hero Poster (`B8`)**: Mobile viewports (`<1024px`) stage the borderless cutout trio FIRST above the fold (`h-[320px] sm:h-[395px]`), followed by monumental typography, horizontal character tap-chips, `OPEN DOSSIER ↗` + `FX` + `MIX`, and a unified bottom dock (`< PREV | 01 / 13 ▾ | NEXT >`) with zero overlapping corner pills.
  5. **13-World Theme-Adaptive Minigame Footer (`B9`), Alive-on-Scroll & Subtle Ambient Soundscape**: Replaces static footers with 6 real 60fps playable arcade engines skinned for all 13 worlds (`Solaris Perfect Parry`, `Cyberpunk Breach Protocol`, `VALORANT Aim Lab`, `Limbus Coin Clash`, `90+2' Penalty Shootout`, `Roblox Canvas Obby`, etc.) with per-game `localStorage` best scores and a reactive companion PNG; pairs with whisper-soft per-world Web Audio ambient soundscapes, reactive per-world cursor particle trails (`CursorParticleTrail`), scroll-scrubbed depth parallax across Hero/Gallery/Dossiers, and visitor-focused UI (dev PNG injector bars removed).
  6. **Symmetrical Hero Triads & Adaptive Portrait Framing (`B5` + `B6`)**: Equidistant triads on `01 WuWa`, `03 Elden Ring`, `09 ZZZ`, and `10 FFVII Remake`; Helio 3D Dossiers feature live GSAP 3D perspective tilt + holographic light trails, generous headroom on HD full art (zero clipped heads), and crisp 1:1 non-zoomed diorama frames on compact sprites (`04 A Space for the Unbound`, `12 FC 26`, `13 Roblox`, `07 Limbus`, `08 MH Rise`).

## 2. Per-World Typography Voice Matrix
- **Global Brand Chrome**: `Syne` (Bold/ExtraBold) + `Space Grotesk` (body) + `JetBrains Mono` (telemetry/tabular coordinates) + `Pixelify Sans` (Primer pixel crew & Unbound retro prompts).
- **Wuthering Waves / Elden Ring / FF7 Remake / Warframe / Honkai: Star Rail**: `Cinzel` + `Cormorant Garamond` Italic + `Shippori Mincho`.
- **Cyberpunk 2077**: `Chakra Petch` Bold + `Saira Condensed` Bold.
- **A Space for the Unbound**: `Fraunces` Bold + `Cormorant Garamond` Bold Italic + `Caveat` + `Pixelify Sans`.
- **VALORANT / EA SPORTS FC 26**: `Saira Condensed` Bold + `Chakra Petch`.
- **Zenless Zone Zero / Roblox**: `Syne` ExtraBold + `JetBrains Mono`.
- **Limbus Company / Monster Hunter Rise**: `Fraunces` / `Cinzel` + `Shippori Mincho`.

## 3. Dynamic Dark & Light Polarity & WCAG AA Contrast
- **9 Dark Worlds**: Wuthering Waves, Cyberpunk 2077, Elden Ring, Honkai: Star Rail, Limbus Company, Zenless Zone Zero, FINAL FANTASY VII REMAKE, Warframe, EA SPORTS FC 26.
- **4 Light Worlds**: A Space for the Unbound, VALORANT, Monster Hunter Rise, Roblox.
- Every world enforces `fgPrimary / bgCanvas >= 10:1`, `fgSecondary / bgCanvas >= 6.0:1`, `fgMuted / bgCanvas >= 4.5:1`, and `accentFg / accent >= 4.5:1`.

## 4. Motion Choreography, Accessibility & Blur Budget
- **60fps Compositor-Only**: Only `transform`, `opacity`, and alpha-contour `filter: drop-shadow` animate. Zero `transition-all`.
- **Accessible Motion**: Persistent `Pause` toggle pauses WebGL shader, CSS motif loops, 3D tilt, shutter transitions, and custom cursor (`html[data-motion-paused="true"]`). `@media (prefers-reduced-motion: reduce)` collapses motion to clean opacity transitions.
- **Touch & Responsive**: `44px` minimum tap targets and `0px` horizontal overflow from `320px` to `1920px`.
- **Blur Budget**: Backdrop blur (`backdrop-filter: blur(...)`) is strictly capped to three functional surface roles: scrolled sticky Header HUD, modal backdrops (`DirectorDialogs`, mobile drawers), and subtle glass chrome. Zero decorative floating blur orbs.
