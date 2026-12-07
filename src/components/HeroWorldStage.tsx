import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Rows3,
  Shuffle,
  Sun,
  Zap,
} from 'lucide-react';
import { GAMES, type CharacterSlot } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { WorldMotifLayer, WorldHudLayer } from './WorldMotifLayer';
import { StageFxBurst } from './StageFxBurst';
import { CharacterFigure } from './CharacterFigure';
import { soundEngine } from '../utils/soundEngine';
import { isOpaqueCharacterPixel } from '../utils/alphaHitTest';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface HeroWorldStageProps {
  isDetailPage?: boolean;
}

const VALORANT_ABILITIES = [
  { key: 'C', name: 'CLOUDBURST', note: '2 CHARGES', highlight: 'default' as const },
  { key: 'Q', name: 'UPDRAFT', note: '1 CHARGE', highlight: 'default' as const },
  { key: 'E · SIG', name: 'TAILWIND', note: 'DASH READY', highlight: 'sig' as const },
  { key: 'X · ULT', name: 'BLADE STORM', note: '5 KUNAI', highlight: 'ult' as const },
];

const LIMBUS_SKILLS = [
  { tag: 'SKILL 1 · WRATH', title: 'LANCE CHARGE', bg: '#381214', border: '#C92A2A', tagColor: '#FF8787' },
  { tag: 'SKILL 2 · LUST', title: 'GALLOP ON', bg: '#331E0E', border: '#E8590C', tagColor: '#FFA94D' },
  { tag: 'E.G.O · PRIDE', title: 'LA SANGRE', bg: '#102136', border: '#228BE6', tagColor: '#74C0FC' },
];

export function HeroWorldStage({ isDetailPage = false }: HeroWorldStageProps) {
  const {
    activeGame,
    stepActiveGame,
    formation,
    toggleFormation,
    assemblyNonce,
    crossoverActive,
    toggleCrossoverActive,
    stageCharacters,
    focusedCharacterId,
    setFocusedCharacterId,
    motionPaused,
    setDirectorDialog,
    preloaderDone,
    customPngMap,
    triggerStageFx,
    setWorldSelectorOpen,
  } = useArchive();
  const reducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLElement | null>(null);
  const motifWrapRef = useRef<HTMLDivElement | null>(null);
  const charWrapRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const charImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const titleLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [hoveredCharId, setHoveredCharId] = useState<string | null>(null);
  const lastHoveredIdRef = useRef<string | null>(null);

  const activeFocusId = hoveredCharId ?? focusedCharacterId;
  const activeCharacter: CharacterSlot | null = useMemo(() => {
    if (!activeFocusId) return stageCharacters[0] ?? null;
    return stageCharacters.find((c) => c.id === activeFocusId) ?? stageCharacters[0] ?? null;
  }, [activeFocusId, stageCharacters]);

  const currentIdx = GAMES.findIndex((g) => g.slug === activeGame.slug);
  const prevGame = GAMES[(currentIdx - 1 + GAMES.length) % GAMES.length];
  const nextGame = GAMES[(currentIdx + 1) % GAMES.length];
  const vaultExtraCount = Math.max(0, activeGame.characters.length - stageCharacters.length);

  // Clear hover state whenever world or crossover lineup shifts
  useEffect(() => {
    setHoveredCharId(null);
    lastHoveredIdRef.current = null;
    charImgRefs.current = [];
  }, [activeGame.slug, crossoverActive]);

  // Keyboard left/right switching when viewing stage
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowLeft' && !isDetailPage) {
        stepActiveGame(-1);
      } else if (e.key === 'ArrowRight' && !isDetailPage) {
        stepActiveGame(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDetailPage, stepActiveGame]);

  // Alpha-pixel exact hit testing across all desktop staged PNGs (top z-index first)
  const pickOpaqueCharacterAt = useCallback(
    (clientX: number, clientY: number): { char: CharacterSlot; idx: number } | null => {
      const candidates = stageCharacters
        .map((char, idx) => ({
          char,
          idx,
          z: activeFocusId === char.id ? 42 : char.heroPose.zIndex,
        }))
        .sort((a, b) => b.z - a.z);

      for (const item of candidates) {
        const imgEl = charImgRefs.current[item.idx];
        const src = customPngMap[item.char.id] ?? item.char.pngPath;
        if (isOpaqueCharacterPixel(imgEl, src, clientX, clientY)) {
          return { char: item.char, idx: item.idx };
        }
      }
      return null;
    },
    [stageCharacters, activeFocusId, customPngMap]
  );

  // Directional velocity-matched GSAP entrance choreography
  useGSAP(
    () => {
      if (!stageRef.current || !preloaderDone) return;
      const lines = titleLineRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
      const chars = charWrapRefs.current.filter((el): el is HTMLButtonElement => Boolean(el));
      const drawPaths = stageRef.current.querySelectorAll<SVGGeometryElement>('[data-draw-path="true"]');

      if (reducedMotion || motionPaused) {
        gsap.set(lines, { yPercent: 0, opacity: 1 });
        gsap.set(chars, { x: 0, y: 0, scale: 1, opacity: 1 });
        return;
      }

      const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });

      drawPaths.forEach((path) => {
        try {
          const len = path.getTotalLength();
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(path, { strokeDashoffset: 0, duration: 0.95, ease: 'power3.out' }, 0.05);
        } catch {
          // Non-measurable SVG element
        }
      });

      if (lines.length > 0) {
        tl.fromTo(
          lines,
          { yPercent: 112, skewY: 2.5, opacity: 0 },
          { yPercent: 0, skewY: 0, opacity: 1, duration: 0.78, stagger: 0.085, ease: 'power4.out' },
          0.04
        );
      }

      const hudBlocks = stageRef.current.querySelectorAll<HTMLElement>('[data-stage-ui="true"]');
      if (hudBlocks.length > 0) {
        tl.fromTo(
          hudBlocks,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.56, stagger: 0.06, ease: 'power3.out' },
          0.16
        );
      }

      chars.forEach((el, idx) => {
        const char = stageCharacters[idx];
        const fromX = char?.heroPose.enterX ?? (idx - 1) * 44;
        const fromY = char?.heroPose.enterY ?? 52;
        tl.fromTo(
          el,
          { x: fromX, y: fromY, scale: 0.88, opacity: 0 },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.92, ease: 'back.out(1.08)' },
          0.1 + idx * 0.09
        );
      });

      // Continuous scroll-scrubbed depth parallax as visitor leaves the Hero Stage
      const charPlane = stageRef.current.querySelector<HTMLElement>('[data-hero-parallax="characters"]');
      const editPlane = stageRef.current.querySelector<HTMLElement>('[data-hero-parallax="editorial"]');
      if (charPlane && window.innerWidth >= 1024) {
        gsap.to(charPlane, {
          y: -52,
          ease: 'none',
          scrollTrigger: {
            trigger: stageRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      }
      if (editPlane && window.innerWidth >= 1024) {
        gsap.to(editPlane, {
          y: -28,
          opacity: 0.65,
          ease: 'none',
          scrollTrigger: {
            trigger: stageRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      }
    },
    {
      scope: stageRef,
      dependencies: [activeGame.slug, assemblyNonce, preloaderDone, crossoverActive, reducedMotion, motionPaused],
    }
  );

  // Silky 60fps multi-plane parallax + alpha-pixel exact character hover delegation
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    const motifX =
      finePointer && !reducedMotion && !motionPaused && motifWrapRef.current
        ? gsap.quickTo(motifWrapRef.current, 'x', { duration: 0.75, ease: 'power3.out' })
        : null;
    const motifY =
      finePointer && !reducedMotion && !motionPaused && motifWrapRef.current
        ? gsap.quickTo(motifWrapRef.current, 'y', { duration: 0.75, ease: 'power3.out' })
        : null;

    const charQuickers =
      finePointer && !reducedMotion && !motionPaused
        ? stageCharacters.map((char, idx) => {
            const node = charWrapRefs.current[idx];
            if (!node) return null;
            return {
              parallax: char.heroPose.parallax,
              xTo: gsap.quickTo(node, '--px', { duration: 0.55, ease: 'power3.out' }),
              yTo: gsap.quickTo(node, '--py', { duration: 0.55, ease: 'power3.out' }),
            };
          })
        : [];

    let stageRect = stageEl.getBoundingClientRect();
    let hoverRafId = 0;
    let pendingPointer: { x: number; y: number; target: HTMLElement | null } | null = null;

    const refreshStageRect = () => {
      stageRect = stageEl.getBoundingClientRect();
    };

    const runHoverHitTest = () => {
      hoverRafId = 0;
      const ev = pendingPointer;
      if (!ev) return;

      // Only hit-test stage cutout pixels when cursor is not over left UI controls/buttons
      const overUiControl = Boolean(ev.target?.closest('a, button, input, select, [data-stage-ui="true"]'));
      if (overUiControl) {
        if (lastHoveredIdRef.current !== null && !ev.target?.closest('[data-roster-row="true"]')) {
          lastHoveredIdRef.current = null;
          setHoveredCharId(null);
        }
        return;
      }

      if (window.innerWidth >= 1024) {
        const hit = pickOpaqueCharacterAt(ev.x, ev.y);
        const nextId = hit?.char.id ?? null;
        if (nextId !== lastHoveredIdRef.current) {
          lastHoveredIdRef.current = nextId;
          setHoveredCharId(nextId);
          if (hit) {
            soundEngine.playHover(activeGame.soundProfile.baseFreq * (1 + hit.idx * 0.08));
          }
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (stageRect.width <= 0 || stageRect.height <= 0) {
        refreshStageRect();
      }
      const nx = ((e.clientX - stageRect.left) / Math.max(stageRect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - stageRect.top) / Math.max(stageRect.height, 1) - 0.5) * 2;

      motifX?.(-nx * 14);
      motifY?.(-ny * 8);

      charQuickers.forEach((q) => {
        if (!q) return;
        q.xTo(nx * 18 * q.parallax);
        q.yTo(ny * 8 * q.parallax);
      });

      pendingPointer = { x: e.clientX, y: e.clientY, target: e.target as HTMLElement | null };
      if (!hoverRafId) {
        hoverRafId = window.requestAnimationFrame(runHoverHitTest);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (window.innerWidth < 1024) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, select, [data-stage-ui="true"]')) return;
      const hit = pickOpaqueCharacterAt(e.clientX, e.clientY);
      if (hit) {
        const next = focusedCharacterId === hit.char.id ? null : hit.char.id;
        setFocusedCharacterId(next);
        soundEngine.playHover(activeGame.soundProfile.baseFreq * (1 + hit.idx * 0.08));
      }
    };

    const onLeave = () => {
      if (hoverRafId) {
        window.cancelAnimationFrame(hoverRafId);
        hoverRafId = 0;
      }
      pendingPointer = null;
      motifX?.(0);
      motifY?.(0);
      charQuickers.forEach((q) => {
        if (!q) return;
        q.xTo(0);
        q.yTo(0);
      });
      if (lastHoveredIdRef.current !== null) {
        lastHoveredIdRef.current = null;
        setHoveredCharId(null);
      }
    };

    stageEl.addEventListener('pointerenter', refreshStageRect, { passive: true });
    stageEl.addEventListener('pointermove', onMove, { passive: true });
    stageEl.addEventListener('click', onClick);
    stageEl.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', refreshStageRect, { passive: true });
    return () => {
      if (hoverRafId) window.cancelAnimationFrame(hoverRafId);
      stageEl.removeEventListener('pointerenter', refreshStageRect);
      stageEl.removeEventListener('pointermove', onMove);
      stageEl.removeEventListener('click', onClick);
      stageEl.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', refreshStageRect);
    };
  }, [
    stageCharacters,
    reducedMotion,
    motionPaused,
    activeGame.slug,
    activeGame.soundProfile.baseFreq,
    pickOpaqueCharacterAt,
    focusedCharacterId,
    setFocusedCharacterId,
  ]);

  const handleSelectChar = (char: CharacterSlot) => {
    const next = focusedCharacterId === char.id ? null : char.id;
    setFocusedCharacterId(next);
    soundEngine.playHover(activeGame.soundProfile.baseFreq * (1 + char.stageOrder * 0.08));
  };

  const getPoseStyle = (char: CharacterSlot, idx: number, total: number) => {
    const isFocused = activeFocusId === char.id;
    const hasSomeFocus = Boolean(activeFocusId);
    const focusedIndex = stageCharacters.findIndex((c) => c.id === activeFocusId);

    let partOffset = 0;
    if (hasSomeFocus && !isFocused && focusedIndex >= 0) {
      partOffset = idx < focusedIndex ? -16 : 16;
    }

    if (formation === 'lineup') {
      const start = total === 4 ? 48 : total === 2 ? 58 : 52;
      const span = total === 4 ? 34 : total === 2 ? 22 : 30;
      const step = total > 1 ? span / (total - 1) : 0;
      const leftPct = start + idx * step;
      return {
        left: `${leftPct}%`,
        bottom: '6%',
        height: '74%',
        width: 'clamp(220px, 24vw, 390px)',
        zIndex: isFocused ? 40 : 20 + idx,
        opacity: hasSomeFocus && !isFocused ? 0.62 : 1,
        innerTransform: `translate3d(calc(var(--px, 0px) + ${partOffset}px), calc(var(--py, 0px) + ${isFocused ? -12 : 0}px), 0) scale(${isFocused ? 1.06 : hasSomeFocus ? 0.96 : 1})`,
      };
    }

    const pose = char.heroPose;
    const crossoverX =
      total === 4 ? [49, 60, 71, 82][idx] ?? 64 : total === 2 ? [58, 78][idx] ?? 68 : [52, 68, 82][idx] ?? 66;
    const crossoverH = total === 4 ? [74, 80, 72, 74][idx] ?? 74 : [74, 82, 74][idx] ?? 76;
    const baseRot = crossoverActive ? 0 : pose.rotation ?? 0;

    return {
      left: `${crossoverActive ? crossoverX : pose.xPct}%`,
      bottom: `${crossoverActive ? 5 : pose.bottomPct}%`,
      height: `${crossoverActive ? crossoverH : pose.heightPct}%`,
      width: crossoverActive ? 'clamp(230px, 25vw, 400px)' : pose.widthCss ?? 'clamp(230px, 26vw, 420px)',
      zIndex: isFocused ? 42 : pose.zIndex,
      opacity: hasSomeFocus && !isFocused ? 0.66 : 1,
      innerTransform: `translate3d(calc(var(--px, 0px) + ${partOffset}px), calc(var(--py, 0px) + ${isFocused ? -12 : 0}px), 0) rotate(${isFocused ? baseRot * 0.35 : baseRot}deg) scale(${isFocused ? 1.06 : hasSomeFocus ? 0.96 : 1})`,
    };
  };

  const isCyberpunk = activeGame.slug === 'cyberpunk-2077';
  const isUnbound = activeGame.slug === 'a-space-for-the-unbound';
  const isWuwa = activeGame.slug === 'wuthering-waves';
  const isZzz = activeGame.slug === 'zenless-zone-zero';
  const isValorant = activeGame.heroCardStyle === 'valorant';
  const isLimbus = activeGame.heroCardStyle === 'limbus';
  const isKamura = activeGame.heroCardStyle === 'kamura';
  const isMidgar = activeGame.heroCardStyle === 'midgar';

  const visibleTitleLines = activeGame.titleLines.filter((l) => l.trim().length > 0);

  return (
    <section
      id="stage"
      ref={stageRef}
      data-cursor={hoveredCharId ? 'inspect' : undefined}
      aria-label={`${activeGame.title} interactive full-bleed character stage`}
      className="relative min-h-[100svh] w-full overflow-hidden border-b surface-transition flex flex-col justify-between pt-20 pb-24 lg:pb-6"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      {/* Layer 0: Living Three.js GLSL Atmosphere */}
      <AtmosphereCanvas world={activeGame} paused={motionPaused || reducedMotion} />

      {/* Layer 1: Bespoke In-Game Animated Background Vector Motifs */}
      <div ref={motifWrapRef} className="pointer-events-none absolute inset-0 z-[2] will-change-transform">
        <WorldMotifLayer world={activeGame} activeCharacter={activeCharacter} />
      </div>

      {/* Layer 2B: Foreground Game HUD Telemetry (Strictly ABOVE characters so wings/heads never block HUDs) */}
      <WorldHudLayer world={activeGame} />

      {/* Layer 2C: Playable Per-World Signature Stage FX Burst Toy */}
      <StageFxBurst />

      {/* Layer 2: Sculptural Full-Bleed Desktop Multi-Plane 1-Char-1-PNG Stage (Alpha-Pixel Exact Hover!) */}
      <div
        data-hero-parallax="characters"
        aria-label="Multi-plane transparent character stage"
        className="hidden lg:block pointer-events-none absolute inset-0 z-[12] will-change-transform"
      >
        {stageCharacters.map((char, idx) => {
          const isFocused = activeFocusId === char.id;
          const poseStyle = getPoseStyle(char, idx, stageCharacters.length);

          return (
            <div
              key={`${activeGame.slug}-${char.id}-${crossoverActive ? 'x' : 's'}`}
              className="pointer-events-none absolute -translate-x-1/2 transition-[left,bottom,height,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                left: poseStyle.left,
                bottom: poseStyle.bottom,
                height: poseStyle.height,
                width: poseStyle.width,
                zIndex: poseStyle.zIndex,
                opacity: poseStyle.opacity,
              }}
            >
              <button
                ref={(el) => {
                  charWrapRefs.current[idx] = el;
                }}
                type="button"
                aria-label={`Spotlight ${char.name} (${char.role})`}
                aria-pressed={focusedCharacterId === char.id}
                onFocus={() => setHoveredCharId(char.id)}
                onBlur={() => setHoveredCharId(null)}
                onClick={() => handleSelectChar(char)}
                className="pointer-events-none group relative flex h-full w-full items-end justify-center border-0 bg-transparent p-0 focus-visible:outline-none will-change-transform"
                style={{ transformOrigin: '50% 92%' }}
              >
                <div
                  className="relative h-full w-full flex items-end justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transform: poseStyle.innerTransform,
                  }}
                >
                  {/* Compositor-only radial rim spotlight aura (zero per-frame drop-shadow repaint) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[8%_4%_4%_4%] rounded-full transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      opacity: isFocused ? 0.82 : 0,
                      background: `radial-gradient(ellipse 68% 60% at 50% 48%, ${char.heroPose.rimColor}55 0%, ${char.heroPose.rimColor}18 48%, transparent 74%)`,
                    }}
                  />
                  <CharacterFigure
                    character={char}
                    priority={idx === 0}
                    className="relative z-10 h-full w-full"
                    imgRef={(el) => {
                      charImgRefs.current[idx] = el;
                    }}
                  />
                </div>

                {/* Floating spotlight nameplate when pixel-hovered or focused */}
                <span
                  className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border px-2.5 py-1 font-mono-tech text-[10px] font-bold tracking-[0.12em] uppercase transition-[opacity,transform] duration-200 ${
                    isFocused ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                  }`}
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--accent)',
                    borderColor: 'var(--accent)',
                  }}
                >
                  {char.name} · {char.heroPose.attributeTag}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom edge soft vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[14] h-36"
        style={{
          background:
            activeGame.polarity === 'dark'
              ? `linear-gradient(to top, ${activeGame.theme.bgCanvas} 8%, transparent 100%)`
              : `linear-gradient(to top, ${activeGame.theme.bgCanvas}E6 12%, transparent 100%)`,
        }}
      />

      {/* Layer 3A (MOBILE < lg): PairDraw B8 Borderless Visual-First Mobile Hero Poster! */}
      <div className="lg:hidden relative z-20 mx-auto flex w-full max-w-[36rem] flex-1 flex-col justify-between px-4 pt-1 pb-4">
        {/* Full-Bleed Borderless Cutout Trio Above the Fold (ZERO cramped rounded box!) */}
        <div className="relative -mx-4 flex h-[320px] sm:h-[395px] items-end justify-center px-2 pt-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 75% 65% at 50% 42%, ${activeGame.theme.accentSoft}, transparent 74%)`,
            }}
          />
          {stageCharacters.map((char, idx) => {
            const isFocused = activeFocusId === char.id;
            const total = stageCharacters.length;
            const isCenter = total === 3 ? idx === 1 : idx === 0;
            const baseHeight = isCenter ? '96%' : '82%';
            return (
              <button
                key={`mob-${activeGame.slug}-${char.id}`}
                type="button"
                aria-label={`Spotlight ${char.name} (${char.role})`}
                onClick={() => handleSelectChar(char)}
                className="relative flex flex-1 flex-col items-center justify-end border-0 bg-transparent p-0 transition-transform duration-300"
                style={{
                  height: baseHeight,
                  marginLeft: idx > 0 ? '-18px' : '0px',
                  zIndex: isFocused ? 25 : isCenter ? 15 : 10,
                  transform: isFocused ? 'scale(1.06) translateY(-6px)' : 'scale(1)',
                  filter: isFocused
                    ? `drop-shadow(0 0 18px ${char.heroPose.rimColor})`
                    : 'drop-shadow(0 12px 16px var(--shadow-ground))',
                }}
              >
                <CharacterFigure character={char} noShadow priority={idx === 0} className="h-full w-full" />
              </button>
            );
          })}
        </div>

        {/* Monumental Title + Compact Horizontal Character Chips + Actions */}
        <div className="relative z-20 -mt-5 space-y-3.5">
          <div className="space-y-1">
            <p
              className="font-mono-tech text-[10px] font-bold tracking-[0.16em] uppercase"
              style={{ color: 'var(--accent-secondary)' }}
            >
              {activeGame.eyebrowLabel}
            </p>
            <div
              role="heading"
              aria-level={1}
              className="font-bold leading-[0.95] tracking-[0.02em]"
              style={{
                fontFamily: activeGame.typography.display,
                fontSize: 'clamp(1.85rem, 8.8vw, 2.75rem)',
                color: 'var(--fg-primary)',
              }}
            >
              {visibleTitleLines[0]}{' '}
              {visibleTitleLines[1] && (
                <span
                  style={{
                    fontFamily: activeGame.typography.accent,
                    fontStyle: activeGame.typography.accentItalic ? 'italic' : 'normal',
                    color: 'var(--accent)',
                  }}
                >
                  {visibleTitleLines[1]}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm leading-snug line-clamp-2" style={{ color: 'var(--fg-secondary)' }}>
              {activeGame.tagline}
            </p>
          </div>

          {/* Sleek Horizontal Character Tap-Chips (Replaces tall bulky roster wall on mobile!) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {stageCharacters.map((char, idx) => {
              const isFocused = activeFocusId === char.id;
              return (
                <button
                  key={`chip-${char.id}`}
                  type="button"
                  onClick={() => handleSelectChar(char)}
                  className="inline-flex min-h-[44px] flex-1 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 font-mono-tech text-[10px] font-bold tracking-[0.06em] uppercase transition-colors"
                  style={{
                    backgroundColor: isFocused ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: isFocused ? 'var(--accent)' : 'var(--border-hairline)',
                    color: isFocused ? 'var(--accent)' : 'var(--fg-primary)',
                  }}
                >
                  <span className="opacity-70">0{idx + 1}</span>
                  <span className="truncate">{char.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          {/* Primary Action Row: Dossier + Playable Stage FX Toy + Crossover */}
          <div className="flex items-center gap-2">
            {isDetailPage ? (
              <a
                href="#dossiers"
                className="tactile-btn tactile-btn--accent flex-1 font-brand text-xs tracking-[0.08em] uppercase no-underline"
              >
                <span>DOSSIERS</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={`/world/${activeGame.slug}`}
                className="tactile-btn tactile-btn--accent flex-1 font-brand text-xs tracking-[0.08em] uppercase no-underline"
              >
                <span className="truncate">{activeGame.ctaLabel}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => triggerStageFx()}
              aria-label={`Trigger ${activeGame.title} signature stage effect`}
              className="tactile-btn shrink-0 px-3 font-mono-tech text-[10px] font-bold uppercase"
              style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Zap size={14} aria-hidden="true" />
              <span>FX</span>
            </button>
            <button
              type="button"
              onClick={() =>
                crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
              }
              aria-label="Open Crossover Squad Mixer"
              className="tactile-btn shrink-0 px-3 font-mono-tech text-[10px] font-bold uppercase"
            >
              <Shuffle size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Layer 3B (DESKTOP >= lg): Foreground Editorial Left Column (Bespoke Per-Game PairDraw v2/v3 UI!) */}
      <div
        data-hero-parallax="editorial"
        className="hidden lg:flex pointer-events-none relative z-20 mx-auto w-full max-w-[90rem] flex-1 flex-col justify-center px-5 sm:px-10 lg:px-16 lg:pr-24 py-5 will-change-transform"
      >
        <div data-stage-ui="true" className="pointer-events-auto w-full max-w-[34rem] space-y-4">
          {/* Eyebrow Row */}
          <div className="flex flex-wrap items-center gap-3">
            {isWuwa && (
              <svg width="34" height="14" viewBox="0 0 36 14" fill="none" aria-hidden="true">
                <path d="M0 7 L10 7 L14 2 L18 12 L22 2 L26 7 L36 7" stroke="#E8C67A" strokeWidth="1.6" />
              </svg>
            )}
            {(isValorant || isLimbus) && (
              <span className="h-[3px] w-5 shrink-0" style={{ backgroundColor: 'var(--accent)' }} aria-hidden="true" />
            )}
            <p
              className="font-world-eyebrow text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: isCyberpunk ? '#FF2A4B' : isLimbus ? '#E0A63E' : 'var(--accent)' }}
            >
              {crossoverActive
                ? `CROSSOVER MIX // ${stageCharacters.length} WORLDS ON STAGE`
                : activeGame.eyebrowLabel}
            </p>
            {isCyberpunk && !crossoverActive && (
              <div className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <span
                    key={i}
                    className="h-3 w-2"
                    style={{
                      backgroundColor: i < 5 ? '#F3E600' : i === 5 ? '#FF2A4B' : 'transparent',
                      border: i >= 6 ? '1px solid rgba(243,230,0,0.45)' : 'none',
                    }}
                  />
                ))}
                <span className="ml-1.5 font-mono-tech text-[10px] text-[#00F0FF] tracking-[0.12em]">RAM 18/24</span>
              </div>
            )}
          </div>

          {/* Monumental World-Native Display Headline */}
          <div className="flex items-start gap-3">
            {/* Red Hanko Seal Stamp for MH Rise Kamura */}
            {isKamura && (
              <span
                aria-hidden="true"
                className="mt-2 hidden sm:flex h-20 w-9 shrink-0 flex-col items-center justify-center rounded-xs border-[1.8px] border-[#B83626] bg-[#FAF5EA] font-cjk text-lg font-bold leading-tight text-[#B83626]"
              >
                <span>狩</span>
                <span>猟</span>
              </span>
            )}

            <h1 className="relative select-none" aria-label={activeGame.title}>
              {isMidgar ? (
                <>
                  <span className="block overflow-y-clip">
                    <span
                      ref={(el) => {
                        titleLineRefs.current[0] = el;
                      }}
                      className="inline-block font-bold tracking-[0.14em] leading-[1.04] text-[#F4FBFA]"
                      style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(1.6rem, 2.8vw, 2.5rem)' }}
                    >
                      FINAL FANTASY
                    </span>
                  </span>
                  <span className="mt-1 flex items-baseline gap-4 overflow-y-clip">
                    <span
                      ref={(el) => {
                        titleLineRefs.current[1] = el;
                      }}
                      className="inline-block font-bold leading-[0.9] text-[#3CF4BC]"
                      style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(3.6rem, 7vw, 6.8rem)' }}
                    >
                      VII
                    </span>
                    <span className="flex flex-col gap-1">
                      <span
                        className="font-semibold tracking-[0.22em] text-[#E8F6F5]"
                        style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(1.25rem, 2.2vw, 1.9rem)' }}
                      >
                        REMAKE
                      </span>
                      <span className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#7FD8FF]">
                        <span className="h-[2px] w-9 bg-[#38BDF8]" />
                        INTERGRADE
                      </span>
                    </span>
                  </span>
                </>
              ) : (
                visibleTitleLines.map((line, lineIdx) => {
                  const isSecond = lineIdx === 1;
                  const fontFamily = isSecond ? activeGame.typography.accent : activeGame.typography.display;
                  const isItalic = isSecond && Boolean(activeGame.typography.accentItalic);

                  return (
                    <span key={`${activeGame.slug}-${line}`} className="block overflow-y-clip pr-3">
                      <span
                        ref={(el) => {
                          titleLineRefs.current[lineIdx] = el;
                        }}
                        className={`relative inline-block font-bold leading-[0.94] will-change-transform ${
                          isZzz ? 'sm:whitespace-nowrap' : ''
                        }`}
                        style={{
                          fontFamily,
                          fontStyle: isItalic ? 'italic' : 'normal',
                          fontSize: isValorant
                            ? 'clamp(3.5rem, 8.2vw, 7.6rem)'
                            : isZzz
                              ? isSecond
                                ? 'clamp(2.1rem, 4.1vw, 3.85rem)'
                                : 'clamp(2.1rem, 4.3vw, 4.1rem)'
                              : isSecond
                                ? isKamura
                                  ? 'clamp(2.1rem, 4vw, 3.5rem)'
                                  : isUnbound
                                    ? 'clamp(2.55rem, 6.2vw, 6.2rem)'
                                    : 'clamp(2.4rem, 5.8vw, 5.8rem)'
                                : 'clamp(2rem, 4.7vw, 4.9rem)',
                          letterSpacing: isValorant ? '0.03em' : isUnbound ? '-0.02em' : '0.03em',
                          color: isCyberpunk
                            ? '#F3E600'
                            : isSecond
                              ? 'var(--accent)'
                              : 'var(--fg-primary)',
                        }}
                      >
                        {isCyberpunk && (
                          <>
                            <span
                              aria-hidden="true"
                              className="motif-glitch-cyan pointer-events-none absolute left-[4px] -top-[2px] text-[#00F0FF] select-none"
                            >
                              {line}
                            </span>
                            <span
                              aria-hidden="true"
                              className="motif-glitch-red pointer-events-none absolute -left-[4px] top-[2px] text-[#FF2A4B] select-none"
                            >
                              {line}
                            </span>
                          </>
                        )}
                        <span className="relative z-10">{line}</span>
                      </span>
                    </span>
                  );
                })
              )}
            </h1>
          </div>

          {/* VALORANT Crimson Accent Bar + Ultimate Readiness Pips */}
          {isValorant && !crossoverActive && (
            <div className="space-y-3">
              <div className="h-[3px] w-full max-w-[30rem] bg-[#FF4655]" />
              <div className="flex max-w-[30rem] items-center justify-between gap-2 font-mono-tech text-[10px] font-bold">
                <span className="flex items-center gap-2 tracking-[0.16em] text-[#0F1923]">
                  <span className="h-2.5 w-2.5 rotate-45 bg-[#0F1923]" />
                  DUELIST // {(activeCharacter?.name ?? 'JETT').toUpperCase()}
                </span>
                <span className="flex items-center gap-1.5 text-[#D62839]">
                  <span>ULT READY</span>
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 rotate-45 bg-[#FF4655]" />
                  ))}
                </span>
              </div>
            </div>
          )}

          {/* Subtitle / Quote / Hazard bar for other worlds */}
          {!isValorant && !isMidgar && !isLimbus && !isKamura && (
            activeGame.handwrittenQuote ? (
              <p className="font-handwritten text-2xl sm:text-[28px] font-bold leading-snug text-[#684738]">
                {activeGame.handwrittenQuote}
              </p>
            ) : isCyberpunk ? (
              <div className="flex items-center gap-2 pt-0.5">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-4 -skew-x-[28deg]"
                    style={{ backgroundColor: i === 2 ? '#FF2A4B' : '#F3E600' }}
                  />
                ))}
                <span className="ml-2 font-mono-tech text-[11px] font-bold tracking-[0.16em] text-[#F3E600]">
                  {activeGame.subBadge}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-3 pt-1">
                <span className="h-[2px] w-14 shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
                <span
                  className="font-mono-tech text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  {activeGame.subBadge}
                </span>
              </div>
            )
          )}

          {/* Editorial Description Paragraph for bespoke deck worlds */}
          {(isValorant || isLimbus || isKamura || isMidgar) && (
            <p className="max-w-[46ch] text-sm leading-[1.55]" style={{ color: 'var(--fg-secondary)' }}>
              {activeGame.tagline}
            </p>
          )}

          {/* ===== BESPOKE IN-GAME LEFT PANELS MATCHING APPROVED PAIRDRAW ARTBOARDS ===== */}
          {isValorant ? (
            <div className="max-w-[30rem] space-y-3">
              {/* 4-Ability Kit Strip [C] [Q] [E] [X] (Interactive: fires live ability FX!) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {VALORANT_ABILITIES.map((ab) => (
                  <button
                    key={ab.key}
                    type="button"
                    data-cursor="hop"
                    onClick={() =>
                      triggerStageFx({
                        label: ab.name,
                        sub: `VALORANT · ${ab.key} · ${ab.note}`,
                      })
                    }
                    className="flex min-h-[44px] flex-col gap-1 rounded-xs border p-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-95"
                    style={{
                      backgroundColor:
                        ab.highlight === 'ult'
                          ? '#0F1923'
                          : ab.highlight === 'sig'
                            ? '#FFF5F5'
                            : '#FFFFFF',
                      borderColor:
                        ab.highlight === 'sig'
                          ? '#FF4655'
                          : ab.highlight === 'ult'
                            ? '#0F1923'
                            : '#D1C9BE',
                    }}
                  >
                    <span
                      className="w-fit rounded-[2px] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                      style={{
                        backgroundColor: ab.highlight === 'default' ? '#0F1923' : '#FF4655',
                        color: '#FFFFFF',
                      }}
                    >
                      {ab.key}
                    </span>
                    <span
                      className="font-display text-sm font-bold leading-tight"
                      style={{
                        color:
                          ab.highlight === 'ult'
                            ? '#FFFFFF'
                            : ab.highlight === 'sig'
                              ? '#D62839'
                              : '#0F1923',
                      }}
                    >
                      {ab.name}
                    </span>
                    <span
                      className="font-mono-tech text-[9px]"
                      style={{
                        color:
                          ab.highlight === 'ult'
                            ? '#3CE8C5'
                            : ab.highlight === 'sig'
                              ? '#B82A36'
                              : '#586378',
                      }}
                    >
                      {ab.note}
                    </span>
                  </button>
                ))}
              </div>

              {/* Dark Navy Agent Select Lock-In Box */}
              <div className="rounded-xs bg-[#0F1923] p-4 space-y-3 text-white shadow-lg">
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span className="font-bold tracking-[0.18em] text-[#FF4655]">
                    {crossoverActive ? 'CROSSOVER AGENTS' : activeGame.teamHudTitle}
                  </span>
                  <span className="text-[#9AA5B2]">0{vaultExtraCount} VAULT · CYPHER</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {stageCharacters.map((char, idx) => {
                    const isFocused = activeFocusId === char.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        data-roster-row="true"
                        data-cursor="inspect"
                        onMouseEnter={() => setHoveredCharId(char.id)}
                        onMouseLeave={() => setHoveredCharId(null)}
                        onClick={() => handleSelectChar(char)}
                        className="rounded-xs border px-2.5 py-2 text-left transition-colors"
                        style={{
                          backgroundColor: isFocused ? '#1E2C3A' : '#16212C',
                          borderColor: isFocused ? '#FF4655' : '#2D3C4D',
                        }}
                      >
                        <span className="block font-display text-base font-bold tracking-[0.06em] text-white truncate">
                          0{idx + 1} · {char.name.toUpperCase()}
                        </span>
                        <span
                          className="block font-mono-tech text-[9px] truncate"
                          style={{ color: isFocused ? '#3CE8C5' : '#9AA5B2' }}
                        >
                          {char.heroPose.attributeTag}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  {isDetailPage ? (
                    <a
                      href="#dossiers"
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#FF4655] px-4 font-display text-sm font-bold tracking-[0.16em] text-white uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>INSPECT AGENT DOSSIERS</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/world/${activeGame.slug}`}
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#FF4655] px-4 font-display text-sm font-bold tracking-[0.16em] text-white uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>{activeGame.ctaLabel}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    data-cursor="switch"
                    onClick={() =>
                      crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xs border border-[#47596B] bg-[#182430] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#ECE8E1] uppercase transition-colors hover:border-[#FF4655]"
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    <span>{crossoverActive ? 'EXIT' : 'CROSSOVER'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : isLimbus ? (
            /* Authentic Project Moon Sinner Identity Deck (PairDraw 07 v3) */
            <div className="max-w-[29rem] overflow-hidden rounded-xs border border-[#6E302F] bg-[#140B0D]/95 shadow-xl">
              <div className="flex items-center justify-between bg-[#241013] px-4 py-2.5">
                <span className="flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] text-[#F5D793]">
                  <span className="h-3.5 w-1 bg-[#E0A63E]" />
                  {crossoverActive ? 'CROSSOVER SINNERS' : activeGame.teamHudTitle}
                </span>
                <span className="font-mono-tech text-[9px] font-bold tracking-[0.14em] text-[#F5B82E]">
                  SKILL POWER 14 + 4
                </span>
              </div>

              <div className="space-y-3 p-3.5">
                <div className="grid grid-cols-3 gap-2">
                  {LIMBUS_SKILLS.map((sk) => (
                    <button
                      key={sk.title}
                      type="button"
                      data-cursor="hop"
                      onClick={() =>
                        triggerStageFx({
                          label: sk.title,
                          sub: `${sk.tag} · HEADS +24`,
                        })
                      }
                      className="min-h-[44px] rounded-xs border px-2.5 py-2 text-left transition-transform hover:-translate-y-0.5 active:scale-95"
                      style={{ backgroundColor: sk.bg, borderColor: sk.border }}
                    >
                      <span className="block font-mono-tech text-[8px] font-bold tracking-[0.1em]" style={{ color: sk.tagColor }}>
                        {sk.tag}
                      </span>
                      <span className="block font-display text-[11px] font-bold text-[#FAF3EC] truncate">
                        {sk.title}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  {stageCharacters.map((char, idx) => {
                    const isFocused = activeFocusId === char.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        data-roster-row="true"
                        data-cursor="inspect"
                        onMouseEnter={() => setHoveredCharId(char.id)}
                        onMouseLeave={() => setHoveredCharId(null)}
                        onClick={() => handleSelectChar(char)}
                        className="flex w-full items-center justify-between rounded-xs border px-3 py-2 text-left transition-colors"
                        style={{
                          backgroundColor: isFocused ? '#2B1216' : '#1B0E10',
                          borderColor: isFocused ? '#D6323A' : 'transparent',
                        }}
                      >
                        <span className="font-display text-xs font-bold tracking-[0.1em] text-[#FAF3EC]">
                          0{idx + 1}. {char.name.toUpperCase()}
                        </span>
                        <span
                          className="font-mono-tech text-[9px] font-bold tracking-[0.1em]"
                          style={{ color: isFocused ? '#E0A63E' : '#A68C84' }}
                        >
                          {char.heroPose.attributeTag}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {isDetailPage ? (
                    <a
                      href="#dossiers"
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#C8282E] px-4 font-mono-tech text-[11px] font-bold tracking-[0.16em] text-[#FAF3EC] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>INSPECT SINNERS</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/world/${activeGame.slug}`}
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#C8282E] px-4 font-mono-tech text-[11px] font-bold tracking-[0.16em] text-[#FAF3EC] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>{activeGame.ctaLabel}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    data-cursor="switch"
                    onClick={() =>
                      crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xs border border-[#E0A63E] bg-[#1F1013] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#F5D793] uppercase"
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    <span>{crossoverActive ? 'EXIT' : 'CROSSOVER'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : isKamura ? (
            /* Authentic Kamura ★7 Hub Quest Scroll Card for Hinoa & Minoto (PairDraw 08 v2) */
            <div className="max-w-[29rem] overflow-hidden rounded-md border-[1.5px] border-[#B68B4C] bg-[#FBF7EE]/96 shadow-lg">
              <div className="flex items-center justify-between bg-[#2B211B] px-4 py-2.5">
                <span className="flex items-center gap-2">
                  <span className="font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#F3C969]">★7 HUB QUEST</span>
                  <span className="font-cjk text-xs font-bold tracking-[0.12em] text-[#FAF5EA]">KAMURA TWIN MAIDENS</span>
                </span>
                <span className="font-mono-tech text-[9px] text-[#D8C29D]">0{stageCharacters.length} STAGE · +{vaultExtraCount} VAULT</span>
              </div>

              <div className="space-y-2.5 p-4">
                {stageCharacters.map((char, idx) => {
                  const isFocused = activeFocusId === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-roster-row="true"
                      data-cursor="inspect"
                      onMouseEnter={() => setHoveredCharId(char.id)}
                      onMouseLeave={() => setHoveredCharId(null)}
                      onClick={() => handleSelectChar(char)}
                      className="flex w-full items-center justify-between gap-3 rounded-xs border px-3.5 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: isFocused ? '#FDF2EE' : '#F4ECDC',
                        borderColor: isFocused ? '#B83626' : '#D5C4A6',
                      }}
                    >
                      <span className="min-w-0">
                        <span className="block font-cjk text-base font-bold text-[#1C1917]">
                          0{idx + 1}. {char.name.toUpperCase()}
                        </span>
                        <span className="block text-[11px] text-[#6E5A4B] truncate">{char.role}</span>
                      </span>
                      <span
                        className="shrink-0 rounded-xs px-2 py-1 font-mono-tech text-[9px] font-bold tracking-[0.1em]"
                        style={{
                          backgroundColor: isFocused ? '#B83626' : '#E6DAC3',
                          color: isFocused ? '#FAF5EA' : '#4A4239',
                        }}
                      >
                        {char.heroPose.attributeTag}
                      </span>
                    </button>
                  );
                })}

                <div className="flex items-center justify-between pt-1 font-mono-tech text-[9px]">
                  <span className="text-[#786A5B]">LOCALE: SHRINE RUINS</span>
                  <button
                    type="button"
                    data-cursor="hop"
                    onClick={() =>
                      triggerStageFx({
                        label: 'WIREBUG SILKBIND',
                        sub: 'KAMURA SHRINE · AERIAL LATCH',
                      })
                    }
                    className="min-h-[44px] border-0 bg-transparent px-1 font-bold text-[#188A8E] hover:underline"
                  >
                    WIREBUG SILKBIND READY ↗
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {isDetailPage ? (
                    <a
                      href="#dossiers"
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#B83626] px-4 font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#FAF5EA] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>INSPECT KAMURA SCROLL</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/world/${activeGame.slug}`}
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs bg-[#B83626] px-4 font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#FAF5EA] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>{activeGame.ctaLabel}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    data-cursor="switch"
                    onClick={() =>
                      crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xs border border-[#B68B4C] bg-[#F4ECDC] px-4 font-mono-tech text-[10px] font-bold tracking-[0.12em] text-[#2B211B] uppercase"
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    <span>{crossoverActive ? 'EXIT' : 'CROSSOVER'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : isMidgar ? (
            /* Authentic FFVII Remake Midgar Tactical Blue Command Window (PairDraw 10 v2) */
            <div className="max-w-[28rem] overflow-hidden rounded-xs border border-[#2D78B8] bg-[#081C38]/95 shadow-2xl">
              <div className="flex items-center justify-between bg-[#0E2E59] px-4 py-2.5">
                <span className="flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.18em] text-[#F0FAFF]">
                  <span className="h-3.5 w-1 bg-[#3CF4BC]" />
                  {crossoverActive ? 'CROSSOVER COMMANDS' : activeGame.teamHudTitle}
                </span>
                <span className="font-mono-tech text-[10px] text-[#7FD8FF]">ATB READY · 0{stageCharacters.length} PARTY</span>
              </div>

              <div className="space-y-2 p-3.5">
                {stageCharacters.map((char, idx) => {
                  const isFocused = activeFocusId === char.id;
                  const orbColors =
                    idx === 0 ? ['#2EE8B6', '#38BDF8'] : idx === 1 ? ['#C084FC', '#F59E0B'] : ['#2EE8B6', '#7FD8FF'];
                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-roster-row="true"
                      data-cursor="inspect"
                      onMouseEnter={() => setHoveredCharId(char.id)}
                      onMouseLeave={() => setHoveredCharId(null)}
                      onClick={() => handleSelectChar(char)}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-[2px] border px-3.5 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: isFocused ? '#15477D' : '#0A2345',
                        borderColor: isFocused ? '#3CF4BC' : 'transparent',
                      }}
                    >
                      <span className="flex items-center gap-2.5">
                        {isFocused ? (
                          <svg width="8" height="10" viewBox="0 0 9 10" fill="#3CF4BC" aria-hidden="true">
                            <path d="M0 0 L9 5 L0 10 Z" />
                          </svg>
                        ) : (
                          <span
                            className="h-1.5 w-1.5 rotate-45"
                            style={{ backgroundColor: idx === 2 ? '#2EE8B6' : '#38BDF8' }}
                          />
                        )}
                        <span className="font-display text-sm font-bold tracking-[0.1em] text-white">
                          {char.name.toUpperCase()}
                        </span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span
                          className="font-mono-tech text-[10px]"
                          style={{ color: isFocused ? '#A7FDE4' : idx === 2 ? '#A7FDE4' : '#7CA8C9' }}
                        >
                          {char.heroPose.attributeTag}
                        </span>
                        <span className="flex items-center gap-1">
                          {orbColors.map((c) => (
                            <span key={c} className="h-2 w-2 rounded-full" style={{ backgroundColor: c }} />
                          ))}
                        </span>
                      </span>
                    </button>
                  );
                })}

                <div className="flex flex-wrap gap-2 pt-2">
                  {isDetailPage ? (
                    <a
                      href="#dossiers"
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#3CF4BC] px-4 font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#05111B] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>INSPECT MAKO DOSSIERS</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/world/${activeGame.slug}`}
                      data-cursor="open"
                      className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#3CF4BC] px-4 font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#05111B] uppercase no-underline transition-[filter,transform] hover:brightness-110"
                    >
                      <span>{activeGame.ctaLabel}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                  <button
                    type="button"
                    data-cursor="switch"
                    onClick={() =>
                      crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
                    }
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#38BDF8] bg-[#0D2A4F] px-4 font-mono-tech text-[10px] font-bold tracking-[0.12em] text-[#E8F6FF] uppercase"
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    <span>{crossoverActive ? 'EXIT' : 'CROSSOVER'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Standard Editorial / Cyberware / Polaroid Card + Team HUD for WuWa, CP2077, Elden Ring, ASFTU, HSR, ZZZ, Warframe, FC26, Roblox */
            <>
              <div
                className={`relative space-y-4 ${
                  activeGame.heroCardStyle === 'polaroid'
                    ? 'max-w-[30rem] rounded-md border p-5 shadow-md'
                    : activeGame.heroCardStyle === 'cyberware'
                      ? 'max-w-[29rem] border p-5'
                      : 'max-w-[30rem] pt-1'
                }`}
                style={
                  activeGame.heroCardStyle === 'polaroid'
                    ? {
                        backgroundColor: 'rgba(252, 247, 238, 0.94)',
                        borderColor: 'rgba(36, 26, 21, 0.18)',
                        boxShadow: '0 14px 28px rgba(74, 52, 38, 0.12)',
                      }
                    : activeGame.heroCardStyle === 'cyberware'
                      ? {
                          backgroundColor: 'rgba(13, 15, 20, 0.9)',
                          borderColor: 'rgba(255, 42, 75, 0.6)',
                        }
                      : undefined
                }
              >
                {activeGame.heroCardStyle === 'polaroid' && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-3 left-1/3 h-5 w-24 -rotate-3 border border-[#C4A876]/45 bg-[#E8D2A6]/75"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel rounded-xs bg-[#B83227]/12 px-2.5 py-1 text-[11px] tracking-[0.08em] text-[#A83B24]">
                        {activeGame.subBadge}
                      </span>
                      <span className="font-handwritten text-lg font-bold text-[#7A5B4B]">
                        Ch. {activeGame.slotNumber} · {stageCharacters.length} PNGs
                      </span>
                    </div>
                  </>
                )}

                {activeGame.heroCardStyle === 'cyberware' && (
                  <div className="flex items-center justify-between font-mono-tech text-[10px] font-bold tracking-[0.14em]">
                    <span className="text-[#00F0FF]">
                      NIGHT CITY // 0{stageCharacters.length} INDEPENDENT RIGS
                    </span>
                    <span className="text-[#FF2A4B]">[MK.III]</span>
                  </div>
                )}

                <p className="max-w-[46ch] text-sm sm:text-[15px] leading-[1.56]" style={{ color: 'var(--fg-secondary)' }}>
                  {activeGame.tagline}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {isDetailPage ? (
                    <a
                      href="#dossiers"
                      data-cursor="open"
                      className="tactile-btn tactile-btn--accent font-brand text-xs tracking-[0.1em] uppercase no-underline"
                    >
                      <span>INSPECT 3D DOSSIERS</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/world/${activeGame.slug}`}
                      data-cursor="open"
                      className="tactile-btn tactile-btn--accent font-brand text-xs tracking-[0.1em] uppercase no-underline"
                    >
                      <span>{activeGame.ctaLabel}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  )}

                  <button
                    type="button"
                    data-cursor="switch"
                    onClick={() =>
                      crossoverActive ? toggleCrossoverActive(false) : setDirectorDialog('crossover')
                    }
                    className="tactile-btn font-mono-tech text-[11px] font-bold tracking-[0.1em] uppercase"
                    style={{
                      borderColor: crossoverActive ? 'var(--accent)' : 'var(--border-strong)',
                      color: crossoverActive ? 'var(--accent)' : 'var(--fg-primary)',
                    }}
                  >
                    <Shuffle size={14} aria-hidden="true" />
                    <span>{crossoverActive ? 'EXIT CROSSOVER' : 'MIX CROSSOVER'}</span>
                  </button>
                </div>
              </div>

              <div
                className="w-full max-w-[27rem] rounded-md border p-3.5 space-y-1.5 stage-hud-surface"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between pb-1 font-mono-tech text-[10px] tracking-[0.15em] uppercase">
                  <span className="font-bold" style={{ color: 'var(--accent)' }}>
                    {crossoverActive ? 'CROSSOVER LINEUP' : activeGame.teamHudTitle}
                  </span>
                  <span style={{ color: 'var(--fg-muted)' }}>
                    0{stageCharacters.length} STAGE
                    {vaultExtraCount > 0 && !crossoverActive ? ` · +${vaultExtraCount} VAULT` : ''}
                  </span>
                </div>

                {stageCharacters.map((char, idx) => {
                  const isFocused = activeFocusId === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-roster-row="true"
                      data-cursor="inspect"
                      onMouseEnter={() => setHoveredCharId(char.id)}
                      onMouseLeave={() => setHoveredCharId(null)}
                      onClick={() => handleSelectChar(char)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xs px-2.5 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: isFocused ? 'var(--accent-soft)' : 'transparent',
                        border: isFocused ? '1px solid var(--border-strong)' : '1px solid transparent',
                      }}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-2 w-2 shrink-0 rotate-45"
                          style={{ backgroundColor: isFocused ? 'var(--accent)' : 'var(--accent-secondary)' }}
                        />
                        <span
                          className="truncate text-xs font-bold tracking-[0.06em] uppercase"
                          style={{ fontFamily: activeGame.typography.display, color: 'var(--fg-primary)' }}
                        >
                          0{idx + 1}. {char.name}
                        </span>
                      </span>
                      <span
                        className="shrink-0 font-mono-tech text-[10px] tracking-[0.08em]"
                        style={{ color: isFocused ? 'var(--accent)' : 'var(--fg-muted)' }}
                      >
                        {char.heroPose.attributeTag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Layer 4: Unified World-Themed Bottom Director Dock (Desktop & Mobile, zero overlapping corner pill) */}
      <div className="relative z-30 mx-auto w-full max-w-[90rem] px-3 sm:px-8 flex justify-center">
        <div
          data-stage-ui="true"
          className={`stage-hud-surface flex flex-wrap items-center justify-center gap-2 sm:gap-4 border px-3 sm:px-5 py-2 shadow-xl ${
            isCyberpunk ? 'rounded-xs' : 'rounded-full'
          }`}
          style={{
            borderColor: 'var(--border-strong)',
            boxShadow: '0 14px 36px var(--shadow-ground)',
          }}
        >
          {isWuwa ? (
            <button
              type="button"
              data-cursor="hop"
              onClick={() => triggerStageFx()}
              aria-label="Trigger Solaris Resonance Forte waveform"
              className="hidden md:flex min-h-[44px] items-center gap-2 pr-2 border-0 border-r bg-transparent transition-opacity hover:opacity-85"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <span className="font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#E8C67A]">FORTE</span>
              <span className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rotate-45"
                    style={{
                      backgroundColor: i < 3 ? '#E8C67A' : 'transparent',
                      border: '1px solid #E8C67A',
                    }}
                  />
                ))}
              </span>
              <svg width="64" height="16" viewBox="0 0 108 22" fill="none" aria-hidden="true">
                <path d="M0 11 Q12 11 18 4 T36 11 T54 18 T72 3 T90 15 T108 11" stroke="#E8C67A" strokeWidth="1.8" />
              </svg>
            </button>
          ) : isUnbound ? (
            <div className="hidden md:flex items-center gap-2 pr-2 border-r" style={{ borderColor: 'var(--border-hairline)' }}>
              <Sun size={13} className="text-[#B83227]" aria-hidden="true" />
              <span className="font-pixel text-xs text-[#241A15]">LIGHT MODE</span>
            </div>
          ) : null}

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              data-cursor="switch"
              onClick={() => stepActiveGame(-1)}
              aria-label={`Previous world: ${prevGame.title}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-full px-2.5 font-mono-tech text-[11px] font-bold tracking-[0.1em] uppercase transition-colors hover:bg-white/10"
              style={{ color: 'var(--fg-primary)' }}
            >
              <ChevronLeft size={15} aria-hidden="true" />
              <span className="hidden sm:inline">{prevGame.shortTitle}</span>
            </button>

            <button
              type="button"
              data-cursor="switch"
              onClick={() => setWorldSelectorOpen(true)}
              aria-label="Open 13-world Archive Passport selector"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-full px-2.5 font-mono-tech text-[11px] font-bold tracking-[0.14em] transition-colors hover:bg-white/10"
              style={{ color: 'var(--accent)' }}
            >
              <span>{activeGame.slotNumber} / 13 ▾</span>
            </button>

            <button
              type="button"
              data-cursor="switch"
              onClick={() => stepActiveGame(1)}
              aria-label={`Next world: ${nextGame.title}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-full px-2.5 font-mono-tech text-[11px] font-bold tracking-[0.1em] uppercase transition-colors hover:bg-white/10"
              style={{ color: 'var(--fg-primary)' }}
            >
              <span className="hidden sm:inline">{nextGame.shortTitle}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <span className="hidden sm:inline-block h-4 w-px" style={{ backgroundColor: 'var(--border-hairline)' }} />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-cursor="hop"
              onClick={() => triggerStageFx()}
              aria-label={`Trigger ${activeGame.title} stage FX burst`}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 font-mono-tech text-[10px] font-bold tracking-[0.1em] uppercase transition-colors"
              style={{
                borderColor: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Zap size={13} aria-hidden="true" />
              <span>FX</span>
            </button>

            <button
              type="button"
              data-cursor="switch"
              onClick={toggleFormation}
              aria-pressed={formation === 'lineup'}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 font-mono-tech text-[10px] font-bold tracking-[0.1em] uppercase transition-colors"
              style={{
                borderColor: formation === 'lineup' ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: formation === 'lineup' ? 'var(--accent-soft)' : 'transparent',
                color: formation === 'lineup' ? 'var(--accent)' : 'var(--fg-secondary)',
              }}
            >
              {formation === 'lineup' ? <Layers size={13} aria-hidden="true" /> : <Rows3 size={13} aria-hidden="true" />}
              <span>{formation === 'lineup' ? 'Poster' : 'Lineup'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
