# DESIGN.md: KazuCrive v7 Visual Direction Specification

## 1. Aesthetic Direction & Core Philosophy
- **Product**: **KazuCrive v7** (Personal 13-Game Interactive Showcase & Multi-Plane Character Archive)
- **Visual Anchor**: Locked visually via 23 approved PairDraw master artboards in `KazuCrivePairdraw.fig` (`01..13` bespoke Hero Posters on Page 1; `B1..B10` Gallery, Dossiers, Monograph, Primer, Symmetrical Matrix, Mobile Redesign, `B9` Theme-Adaptive Minigame Footer, and `B10` Varied Cast Rhythm & Aesthetic Key-Art Pyramids on Page 2).
- **Strict Asset Integrity**: **52 verified official transparent PNGs** (`1 character = 1 separate transparent PNG`). Zero AI-generated character art; Sephiroth retired for cohesive FFVII Remake studio lighting (`Cloud + Tifa + Aerith`).
- **Core Signatures**:
  1. **Solaris-III Harmonized Scrolltide Primer Preloader (`B5` + `B7`)**: Re-themed obsidian-and-champagne-gold studio canvas (`#070A0F` / `#0D121B` / `#E8C67A` / `#7EE8FA` + 5-Star Tacet Mark SVG) that melts seamlessly into `01 Wuthering Waves`, preserving the 3 animated pixel-art painters rolling the live 13-World Color-Spectrum Mural, `99% Watching Paint Dry` stellar pixel rain, click-anywhere ASMR paint pops, hold-to-rush `5X` turbo crew, and obsidian-gold 5-strip exit curtain.
  2. **5-Blade Chromatic World-Switch Shutter Transitions & Clickable Gallery Cards**: Clicking anywhere on a 13-World Gallery card body fires the 480ms staggered 5-blade shutter wipe in the incoming world's palette, scrolls to the stage, and updates the live Archive Passport.
  3. **Tactile ASMR Web Audio & Per-Game Iconic OST Tracks**: Real per-world game OST audio previews (e.g., Cyberpunk 2077 "I Really Want to Stay at Your House") paired with creamy mechanical switch thocks, pentatonic paint-pop droplets, soft roller ticks, and harmonic shutter chimes. Defaults to ON (`soundEnabled = true`), unlocks on first gesture, and toggles via the persistent header `SFX ON / OFF` button.
  4. **Visual-First Borderless Mobile Hero Poster (`B8`)**: Mobile viewports (`<1024px`) stage the borderless cutout group FIRST above the fold (`h-[320px] sm:h-[395px]`), followed by monumental typography, horizontal character tap-chips, `OPEN DOSSIER ↗` + `FX` + `MIX`, and a unified bottom dock (`< PREV | 01 / 13 ▾ | NEXT >`) with zero overlapping corner pills.
  5. **13-World Theme-Adaptive Minigame Footer (`B9`), Alive-on-Scroll & Visitor-Focused UI**: Replaces static footers with 6 real 60fps playable arcade engines skinned for all 13 worlds (`Solaris Perfect Parry`, `Cyberpunk Breach Protocol`, `VALORANT Aim Lab`, `Limbus Coin Clash`, `90+2' Penalty Shootout`, `Roblox Canvas Obby`, etc.) with per-game `localStorage` best scores and a reactive companion PNG; pairs with reactive per-world cursor particle trails (`CursorParticleTrail`) and scroll-scrubbed depth parallax across Hero/Gallery/Dossiers.
  6. **Varied Cast Rhythm & Optical Key-Art Pyramids (`B5` + `B6` + `B10`)**: Slots `07..13` intentionally alternate between 2, 3, and 4 onstage characters (`4 - 2 - 4 - 3 - 2 - 4 - 2`) with zero consecutive cast-count repeats across `05..13`. `09 Zenless Zone Zero` stages a 4-Agent key-art formation (`Anby`, `Miyabi` apex, `Ellen Joe`, `Jane Doe` optically scaled to match head-lines); `10 FFVII Remake` centers `Cloud Strife` as pyramid apex flanked by `Tifa Lockhart` and `Aerith Gainsborough`. Helio 3D Dossiers feature live GSAP 3D perspective tilt + holographic light trails with crisp non-zoomed framing for compact sprites.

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
