import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCw, Target } from 'lucide-react';
import type { CharacterSlot } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';
import { getHelioPortraitProps } from '../utils/portraitFraming';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HelioCardProps {
  character: CharacterSlot;
  featured?: boolean;
  isSelectedOnStage: boolean;
  isOnHeroStage: boolean;
  onSpotlight: (id: string) => void;
}

function HelioCard({
  character,
  isSelectedOnStage,
  isOnHeroStage,
  onSpotlight,
}: HelioCardProps) {
  const { activeGame, customPngMap, motionPaused } = useArchive();
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  const tiltRef = useRef<HTMLDivElement | null>(null);
  const src = customPngMap[character.id] ?? character.pngPath;
  const isLightWorld = activeGame.polarity === 'light';
  const portrait = getHelioPortraitProps(character);

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

    // Scrolltide Helio + Buttermax live 3D perspective tilt (compositor-only transform)
    if (!reducedMotion && !motionPaused && tiltRef.current && !flipped) {
      const rotY = (nx - 0.5) * 11;
      const rotX = (0.5 - ny) * 9;
      gsap.to(tiltRef.current, {
        rotateX: rotX,
        rotateY: rotY,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      gsap.to(tiltRef.current, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.55)',
        overwrite: 'auto',
      });
    }
  };

  const toggleFlip = () => {
    if (tiltRef.current) {
      gsap.to(tiltRef.current, { rotateX: 0, rotateY: 0, duration: 0.2, overwrite: 'auto' });
    }
    setFlipped((prev) => !prev);
    soundEngine.playFlip(activeGame.soundProfile.baseFreq);
  };

  const barColors = ['#5CE1E6', 'var(--accent)', '#C8FF00'];

  return (
    <article
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="flip"
      className="helio-scene helio-reveal-card group relative h-[440px] sm:h-[476px] w-full"
    >
      <div
        ref={tiltRef}
        className="h-full w-full will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="helio-flipper" data-flipped={flipped ? 'true' : 'false'}>
          {/* FRONT FACE: PairDraw B5 v4 Collector Foil Card with Full Headroom & Crisp Diorama Framing */}
          <div
            className="helio-face helio-face--front relative flex flex-col justify-between surface-transition"
            style={{
              borderColor: isSelectedOnStage ? 'var(--accent)' : 'var(--border-strong)',
              backgroundColor: isLightWorld ? 'var(--bg-surface)' : '#0E1420',
            }}
          >
            <div className="helio-light-overlay z-20" aria-hidden="true" />

            {/* Subtle Native World Backdrop Panel for Sprite Dioramas (Unbound, FC26, Roblox, Limbus, MHR) */}
            {portrait.mode === 'diorama' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-14 bottom-24 rounded-lg border"
                style={{
                  backgroundColor: isLightWorld
                    ? 'color-mix(in srgb, var(--bg-subtle) 85%, white 15%)'
                    : 'rgba(255, 255, 255, 0.03)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            )}

            {/* Dynamic Holographic Collector Foil Beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 opacity-20 transition-opacity duration-300 group-hover:opacity-40"
              style={{
                background:
                  'linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.22) 48%, transparent 64%)',
              }}
            />

            {/* Character Portrait with Full Headroom & Zero Blurry Upscaling */}
            <div className={`${portrait.wrapperClass} helio-portrait-parallax`}>
              <img
                src={src}
                alt={`${character.name}, ${character.role}`}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={portrait.imgClass}
                style={portrait.imgStyle}
              />
            </div>

            {/* Top Collector Status Pill */}
            <div className="relative z-20 flex items-center justify-between gap-2 p-4 font-mono-tech text-[10px]">
              <span
                className="rounded-sm border px-2.5 py-1 font-bold tracking-[0.14em] uppercase"
                style={{
                  backgroundColor: isLightWorld ? 'rgba(255,255,255,0.94)' : 'rgba(10,16,26,0.92)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--fg-primary)',
                }}
              >
                0{character.stageOrder + 1} · {isOnHeroStage ? 'COLLECTOR FRONT' : 'VAULT RESERVE'}
              </span>
              <span
                className="rounded-sm px-2 py-1 font-bold tracking-[0.12em] uppercase"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {character.heroPose.attributeTag}
              </span>
            </div>

            {/* Bottom Glass Gradient Scrim Nameplate */}
            <div
              className="relative z-20 mt-auto flex items-end justify-between gap-3 px-5 pb-5 pt-14"
              style={{
                background:
                  'linear-gradient(to top, rgba(8, 12, 20, 0.96) 62%, rgba(8, 12, 20, 0) 100%)',
              }}
            >
              <div className="min-w-0">
                <h3 className="font-display text-2xl font-bold leading-tight text-[#FAF7F0] truncate">
                  {character.name}
                </h3>
                <p className="mt-0.5 font-mono-tech text-[10px] tracking-[0.12em] text-[#A5F3FC] uppercase truncate">
                  {character.role}
                </p>
                <p className="mt-1 font-mono-tech text-[9px] tracking-[0.12em] text-[#9BA6B8]">
                  1 CHAR = 1 SEPARATE PNG
                </p>
              </div>
              <button
                type="button"
                onClick={toggleFlip}
                aria-expanded={flipped}
                aria-label={`Flip ${character.name} dossier card to inspect details`}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm border border-[#5CE1E6]/70 bg-[#102030]/92 px-3.5 font-mono-tech text-[10px] font-bold tracking-[0.12em] text-[#A5F3FC] uppercase transition-colors hover:bg-[#5CE1E6] hover:text-[#080B10]"
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>3D FLIP</span>
              </button>
            </div>
          </div>

          {/* BACK FACE: Collector Archive Plate with Animated Telemetry Bars */}
          <div
            className="helio-face helio-face--back flex flex-col justify-between p-5 sm:p-6 surface-transition"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div className="helio-light-overlay" aria-hidden="true" />

            <div className="relative z-10 space-y-4 overflow-y-auto pr-1">
              <div
                className="flex items-start justify-between gap-3 border-b pb-3"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="min-w-0">
                  <p className="font-mono-tech text-[10px] font-bold tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
                    ARCHIVE PLATE · {character.slug.toUpperCase()}.PNG
                  </p>
                  <h3 className="mt-0.5 font-display text-2xl font-bold truncate">{character.name}</h3>
                  <p className="font-mono-tech text-[10px] tracking-[0.12em]" style={{ color: 'var(--accent-secondary)' }}>
                    {character.faction.toUpperCase()} · DEPTH Z+{character.defaultDepth}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleFlip}
                  aria-label={`Flip ${character.name} card back to portrait`}
                  className="tactile-btn font-mono-tech text-[10px] shrink-0 uppercase"
                >
                  <RotateCw size={13} aria-hidden="true" />
                  <span>Front</span>
                </button>
              </div>

              <div className="space-y-3 pt-1">
                {character.traits.map((trait, tIdx) => (
                  <div key={trait.label} className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.1em]">
                      <span style={{ color: 'var(--fg-secondary)' }}>{trait.label}</span>
                      <span className="font-bold" style={{ color: 'var(--fg-primary)' }}>
                        {trait.focus}%
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full transition-transform duration-500 origin-left"
                        style={{
                          width: `${trait.focus}%`,
                          backgroundColor:
                            activeGame.polarity === 'light' ? 'var(--accent)' : barColors[tIdx % barColors.length],
                          transform: flipped ? 'scaleX(1)' : 'scaleX(0.15)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-sm pt-1">
                <p className="font-medium" style={{ color: 'var(--fg-primary)' }}>
                  {character.signatureDetail}
                </p>
                <p style={{ color: 'var(--fg-secondary)' }}>{character.dossierNote}</p>
              </div>
            </div>

            <div
              className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <span className="font-mono-tech text-[10px] truncate max-w-[180px]" style={{ color: 'var(--fg-muted)' }}>
                ALPHA HITBOX · EXACT
              </span>
              <button
                type="button"
                onClick={() => onSpotlight(character.id)}
                className="tactile-btn tactile-btn--accent font-mono-tech text-[10px] tracking-[0.14em] uppercase"
              >
                <Target size={13} aria-hidden="true" />
                <span>{isOnHeroStage ? 'SPOTLIGHT ON STAGE ↗' : 'STAGE VIA CROSSOVER ↗'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function HelioDossierDeck() {
  const {
    activeGame,
    stageCharacters,
    dossierCharacters,
    focusedCharacterId,
    setFocusedCharacterId,
    setCrossoverIds,
    motionPaused,
  } = useArchive();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const stageIds = new Set(stageCharacters.map((c) => c.id));

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion || motionPaused) return;
      const headerItems = sectionRef.current.querySelectorAll('.dossiers-header-reveal');
      gsap.fromTo(
        headerItems,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );

      const cards = sectionRef.current.querySelectorAll('.helio-reveal-card');
      gsap.fromTo(
        cards,
        { y: 36, opacity: 0, rotateX: 8 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );

      // Subtle scroll-scrubbed depth glide inside every Helio dossier card
      cards.forEach((card) => {
        const art = card.querySelector('.helio-portrait-parallax');
        if (!art) return;
        gsap.fromTo(
          art,
          { y: 10 },
          {
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });
    },
    { scope: sectionRef, dependencies: [activeGame.slug, reducedMotion, motionPaused] }
  );

  const handleSpotlight = (id: string) => {
    if (!stageIds.has(id)) {
      const nextMix = [id, ...stageCharacters.slice(0, 3).map((c) => c.id)];
      setCrossoverIds(nextMix);
    }
    setFocusedCharacterId(id);
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="dossiers"
      ref={sectionRef}
      aria-labelledby="dossiers-heading"
      className="border-b py-16 sm:py-24 surface-transition"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-14 lg:pr-24">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="dossiers-header-reveal flex items-center gap-2.5">
              <span className="h-2 w-2 rotate-45" style={{ backgroundColor: 'var(--accent)' }} />
              <p
                className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: 'var(--accent)' }}
              >
                03 / HELIO 3D COLLECTOR DOSSIERS · {activeGame.title.toUpperCase()}
              </p>
            </div>
            <h2
              id="dossiers-heading"
              className="dossiers-header-reveal font-brand font-extrabold tracking-[-0.02em] leading-[1.08]"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
            >
              3D Collector Dossiers &amp; Live Telemetry.
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Tilt across any foil card for live specular light trails or flip it in 3D to inspect telemetry bars, PNG paths, and Vault reserves for {activeGame.shortTitle}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {dossierCharacters.map((char, idx) => {
            const count = dossierCharacters.length;
            const spanClass =
              count === 3
                ? 'min-w-0 md:col-span-4'
                : count === 5
                  ? idx < 2
                    ? 'min-w-0 md:col-span-6'
                    : 'min-w-0 md:col-span-4'
                  : idx === 0 || idx === 3
                    ? 'min-w-0 md:col-span-7'
                    : 'min-w-0 md:col-span-5';
            return (
              <div key={char.id} className={spanClass}>
                <HelioCard
                  character={char}
                  featured={idx === 0}
                  isSelectedOnStage={focusedCharacterId === char.id}
                  isOnHeroStage={stageIds.has(char.id)}
                  onSpotlight={handleSpotlight}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
