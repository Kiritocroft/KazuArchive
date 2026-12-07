import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { GAMES, type GameWorld } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { preloadWorldStage } from '../utils/imagePreloader';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type GalleryFilter = 'all' | 'dark' | 'light';

function CardMotifBackdrop({ world }: { world: GameWorld }) {
  const accent = world.theme.accent;
  const secondary = world.theme.accentSecondary;

  switch (world.motifKind) {
    case 'wuwa-tacet':
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <path
            d="M24 236 L58 236 L70 220 L84 252 L98 226 L112 246 L128 236 L220 236"
            stroke="#5CE1E6"
            strokeOpacity="0.62"
            strokeWidth="1.6"
          />
          <circle cx="315" cy="140" r="110" stroke="#D4AF6A" strokeOpacity="0.2" strokeDasharray="5 8" />
        </svg>
      );

    case 'cyberpunk-kiroshi':
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <text x="195" y="132" fill="#FF2A6D" fillOpacity="0.12" fontFamily="Chakra Petch" fontWeight="700" fontSize="112">
            2077
          </text>
          <path d="M16 38 L16 16 L38 16 M386 16 L408 16 L408 38" stroke="#FCEE0A" strokeOpacity="0.55" strokeWidth="1.8" />
        </svg>
      );

    case 'elden-rune':
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <circle cx="305" cy="140" r="95" stroke="#E5C158" strokeOpacity="0.28" strokeWidth="1.4" />
          <line x1="305" y1="32" x2="305" y2="262" stroke="#E5C158" strokeOpacity="0.3" strokeWidth="1.2" />
        </svg>
      );

    case 'asftu-storybook':
      return (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-6 w-px bg-[#C85A38]/25" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-55"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 47px, rgba(122,94,77,0.12) 47px, rgba(122,94,77,0.12) 48px)',
            }}
          />
        </>
      );

    case 'valorant-protocol':
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <path d="M295 0 L424 0 L424 304 L215 304 Z" fill="#FF4655" fillOpacity="0.13" />
        </svg>
      );

    case 'mhr-kamura':
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <circle cx="305" cy="146" r="96" fill="#C43B2B" fillOpacity="0.15" />
          <circle cx="305" cy="146" r="112" stroke="#B83626" strokeOpacity="0.24" strokeDasharray="8 6" />
        </svg>
      );

    case 'ff7-materia':
      return (
        <svg viewBox="0 0 648 320" className="pointer-events-none absolute inset-0 z-0 h-full w-full" fill="none" aria-hidden="true">
          <circle cx="480" cy="150" r="130" stroke="#3CF4BC" strokeOpacity="0.18" strokeDasharray="6 8" />
          <g transform="translate(226, 268)" opacity="0.72">
            <rect x="11" y="5" width="12" height="3" fill="#7CA1B4" />
            <circle cx="6" cy="6.5" r="5.5" fill="#2EE8B6" />
            <circle cx="26" cy="6.5" r="5.5" fill="#38BDF8" />
          </g>
        </svg>
      );

    case 'fc26-pitch':
      return (
        <svg viewBox="0 0 648 336" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <path d="M475 34 L605 268 L345 268 Z" stroke="#B5FF00" strokeOpacity="0.3" strokeWidth="1.6" />
        </svg>
      );

    case 'roblox-studio':
      return (
        <svg viewBox="0 0 648 336" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <rect
            x="388"
            y="62"
            width="206"
            height="206"
            rx="10"
            transform="rotate(16 491 165)"
            stroke="#0074FF"
            strokeOpacity="0.15"
            strokeWidth="26"
          />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 424 304" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          <circle cx="310" cy="150" r="108" stroke={accent} strokeOpacity="0.22" strokeDasharray="6 8" className="motif-spin-slow" />
          <circle cx="310" cy="150" r="68" stroke={secondary} strokeOpacity="0.2" />
        </svg>
      );
  }
}

interface WorldThumbnailCardProps {
  world: GameWorld;
  spanClass: string;
  isActive: boolean;
  isVisited: boolean;
  onActivate: (slug: string) => void;
  reducedMotion: boolean;
  motionPaused: boolean;
}

function WorldThumbnailCard({
  world,
  spanClass,
  isActive,
  isVisited,
  onActivate,
  reducedMotion,
  motionPaused,
}: WorldThumbnailCardProps) {
  const { customPngMap } = useArchive();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const cardRectRef = useRef<DOMRect | null>(null);
  const quickTiltRef = useRef<{ rx: (v: number) => void; ry: (v: number) => void } | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el || reducedMotion || motionPaused) {
      quickTiltRef.current = null;
      return;
    }
    quickTiltRef.current = {
      rx: gsap.quickTo(el, 'rotateX', { duration: 0.3, ease: 'power2.out' }),
      ry: gsap.quickTo(el, 'rotateY', { duration: 0.3, ease: 'power2.out' }),
    };
    return () => {
      quickTiltRef.current = null;
    };
  }, [reducedMotion, motionPaused]);

  const popoutChar = useMemo(() => {
    const slug = world.galleryPopoutSlugs[0];
    return world.characters.find((c) => c.slug === slug) ?? world.characters[0];
  }, [world]);

  const handlePointerEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    cardRectRef.current = e.currentTarget.getBoundingClientRect();
    preloadWorldStage(world, customPngMap);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || motionPaused || e.pointerType !== 'mouse' || !innerRef.current) return;
    const rect = cardRectRef.current ?? e.currentTarget.getBoundingClientRect();
    cardRectRef.current = rect;
    const rx = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * -8;
    const ry = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 8;
    const mx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const my = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    innerRef.current.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    innerRef.current.style.setProperty('--my', `${my.toFixed(1)}%`);
    quickTiltRef.current?.rx(rx);
    quickTiltRef.current?.ry(ry);
  };

  const handlePointerLeave = () => {
    cardRectRef.current = null;
    quickTiltRef.current?.rx(0);
    quickTiltRef.current?.ry(0);
  };

  const isWide = world.galleryCardSize === 'wide';
  const isValorant = world.slug === 'valorant';
  const isMidgar = world.slug === 'ff7-remake';
  const src = customPngMap[popoutChar.id] ?? popoutChar.pngPath;
  const visibleTitleLines = world.titleLines.filter((l) => l.trim().length > 0);

  return (
    <article
      onClick={() => onActivate(world.slug)}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="open"
      className={`world-thumb-card group relative cursor-pointer pt-11 sm:pt-14 ${spanClass}`}
    >
      <div
        ref={innerRef}
        className={`world-thumb-inner relative rounded-xl border ${
          isWide ? 'min-h-[300px] sm:min-h-[326px]' : 'min-h-[290px] sm:min-h-[308px]'
        }`}
        style={{
          backgroundColor: world.theme.bgCanvas,
          borderColor: isActive ? world.theme.accent : world.theme.borderStrong,
          boxShadow: isActive
            ? `0 0 0 1px ${world.theme.accent}, 0 22px 44px rgba(0,0,0,0.42)`
            : '0 16px 34px rgba(0,0,0,0.28)',
        }}
      >
        {/* Clipped inner artwork & native typography */}
        <div className="relative flex h-full min-h-[inherit] flex-col justify-between overflow-hidden rounded-[11px] p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-65"
            style={{
              background: `linear-gradient(135deg, transparent 42%, ${world.theme.accentSoft} 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), ${world.theme.accentSoft}, transparent 72%)`,
            }}
          />

          <CardMotifBackdrop world={world} />

          {/* Top eyebrow */}
          <div className="relative z-10 flex items-center gap-2 max-w-[60%]">
            <span
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ fontFamily: world.typography.eyebrow, color: world.theme.accent }}
            >
              {world.slotNumber} · {world.polarity.toUpperCase()} · {world.shortTitle}
            </span>
            {isActive ? (
              <span
                className="rounded-full px-2 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-[0.12em]"
                style={{ backgroundColor: world.theme.accent, color: world.theme.accentFg }}
              >
                LIVE
              </span>
            ) : isVisited ? (
              <span
                className="rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-[0.1em]"
                style={{ borderColor: world.theme.borderStrong, color: world.theme.fgMuted }}
              >
                STAMPED ✓
              </span>
            ) : null}
          </div>

          {/* Native Game Typography + Crisp Micro-Description */}
          <div className={`relative z-10 my-auto py-3 ${isWide ? 'max-w-[52%]' : 'max-w-[56%]'}`}>
            <h3 className="leading-[0.98]" style={{ color: world.theme.fgPrimary }}>
              {isMidgar ? (
                <>
                  <span
                    className="block font-bold tracking-[0.1em]"
                    style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(1.25rem, 2.2vw, 1.7rem)' }}
                  >
                    FINAL FANTASY
                  </span>
                  <span className="mt-1 flex items-baseline gap-2.5">
                    <span
                      className="font-bold text-[#3CF4BC]"
                      style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(2.5rem, 4vw, 3.6rem)' }}
                    >
                      VII
                    </span>
                    <span
                      className="font-semibold tracking-[0.18em] text-[#E8F6F5]"
                      style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(1rem, 1.5vw, 1.3rem)' }}
                    >
                      REMAKE
                    </span>
                  </span>
                </>
              ) : (
                visibleTitleLines.map((line, lineIdx) => (
                  <span
                    key={line}
                    className="block font-bold"
                    style={{
                      fontFamily: lineIdx === 1 ? world.typography.accent : world.typography.display,
                      fontStyle: lineIdx === 1 && world.typography.accentItalic ? 'italic' : 'normal',
                      fontSize: isValorant
                        ? 'clamp(2.25rem, 3.6vw, 3.2rem)'
                        : isWide
                          ? 'clamp(1.85rem, 3vw, 2.8rem)'
                          : 'clamp(1.5rem, 2.2vw, 2.1rem)',
                      color: lineIdx === 1 ? world.theme.accent : world.theme.fgPrimary,
                    }}
                  >
                    {line}
                  </span>
                ))
              )}
            </h3>

            <p
              className="mt-2.5 text-xs sm:text-[13px] leading-[1.5] line-clamp-2"
              style={{ color: world.theme.fgSecondary }}
            >
              {world.tagline}
            </p>
          </div>

          {/* Bottom Actions */}
          <div className="relative z-20 flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onActivate(world.slug);
              }}
              className="inline-flex min-h-[44px] items-center rounded-sm px-3.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.12em] transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: world.theme.accent, color: world.theme.accentFg }}
            >
              {world.characters.length} PNGs · STAGE ↗
            </button>
            <Link
              to={`/world/${world.slug}`}
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open ${world.title} collector monograph`}
              className="relative z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border no-underline transition-colors"
              style={{
                borderColor: world.theme.borderStrong,
                color: world.theme.fgPrimary,
                backgroundColor: world.theme.bgSurface,
              }}
            >
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* UNCLIPPED 3D POP-OUT OFFICIAL TRANSPARENT PNG BREAKING ABOVE CARD TOP EDGE (PairDraw B2!) */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-visible">
          <img
            src={src}
            alt={`${popoutChar.name} breaking out of ${world.title} card`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="world-thumb-char world-thumb-char--primary absolute bottom-0 right-[2%] sm:right-[4%] object-contain object-bottom select-none"
            style={{
              height: world.slug === 'fc26' ? '110%' : '118%',
              maxWidth: isWide ? '44%' : '48%',
              filter: `drop-shadow(0 14px 20px ${world.theme.shadowGround})`,
            }}
          />
        </div>
      </div>
    </article>
  );
}

export function WorldGallery() {
  const { activeGame, setActiveGameBySlug, motionPaused, visitedSlugs } = useArchive();
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const sectionRef = useRef<HTMLElement | null>(null);

  const darkCount = useMemo(() => GAMES.filter((g) => g.polarity === 'dark').length, []);
  const lightCount = useMemo(() => GAMES.filter((g) => g.polarity === 'light').length, []);

  const orderedGames = useMemo(() => {
    if (filter === 'dark') return GAMES.filter((g) => g.polarity === 'dark');
    if (filter === 'light') return GAMES.filter((g) => g.polarity === 'light');
    return GAMES;
  }, [filter]);

  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion || motionPaused) return;
      const headerItems = sectionRef.current.querySelectorAll('.gallery-header-reveal');
      gsap.fromTo(
        headerItems,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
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

      const cards = sectionRef.current.querySelectorAll('.world-thumb-card');
      gsap.fromTo(
        cards,
        { y: 36, opacity: 0, rotateX: 8 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.72,
          stagger: 0.048,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      );

      // Scroll-scrubbed 3D pop-out character depth parallax across all 13 cards
      cards.forEach((card) => {
        const cutout = card.querySelector('.world-thumb-char--primary');
        if (!cutout) return;
        gsap.fromTo(
          cutout,
          { y: 12 },
          {
            y: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      });
    },
    { scope: sectionRef, dependencies: [filter, reducedMotion, motionPaused] }
  );

  const handleActivateWorld = (slug: string) => {
    setActiveGameBySlug(slug, true, true);
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="relative border-b py-16 sm:py-24 surface-transition"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-14 lg:pr-24">
        {/* Editorial Section Header matching PairDraw B2 */}
        <div
          className="mb-10 flex flex-col gap-5 border-b pb-8 lg:flex-row lg:items-end lg:justify-between"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="space-y-2.5">
            <div className="gallery-header-reveal flex items-center gap-2.5">
              <span className="h-2 w-2 rotate-45" style={{ backgroundColor: 'var(--accent)' }} />
              <p
                className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em]"
                style={{ color: 'var(--accent)' }}
              >
                02 / MY PERSONAL GAME ARCHIVE
              </p>
            </div>
            <h2
              id="gallery-heading"
              className="gallery-header-reveal font-brand font-extrabold tracking-[-0.02em] leading-[1.06]"
              style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3rem)', color: 'var(--fg-primary)' }}
            >
              Games I Play &amp; Worlds I Love
            </h2>
          </div>

          <div className="flex shrink-0 flex-wrap sm:flex-nowrap items-center gap-2" role="group" aria-label="Filter game worlds">
            {(
              [
                ['all', 'ALL 13'],
                ['dark', `DARK (0${darkCount})`],
                ['light', `LIGHT (0${lightCount})`],
              ] as const
            ).map(([key, label]) => {
              const selected = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={selected}
                  className="inline-flex min-h-[44px] whitespace-nowrap items-center rounded-sm border px-4 font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] transition-colors"
                  style={{
                    backgroundColor: selected ? 'var(--fg-primary)' : 'var(--bg-surface)',
                    color: selected ? 'var(--bg-canvas)' : 'var(--fg-secondary)',
                    borderColor: selected ? 'var(--fg-primary)' : 'var(--border-hairline)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Exact PairDraw B2 Layout: Rows 1-3 (3-col 01..09) + Rows 4-5 (2-col wide finale 10..13) */}
        <div className="grid grid-cols-1 gap-x-7 gap-y-5 md:grid-cols-12">
          {orderedGames.map((world) => {
            const spanClass =
              filter !== 'all'
                ? 'md:col-span-6'
                : world.galleryCardSize === 'wide'
                  ? 'md:col-span-6'
                  : 'md:col-span-6 xl:col-span-4';

            return (
              <WorldThumbnailCard
                key={world.slug}
                world={world}
                spanClass={spanClass}
                isActive={activeGame.slug === world.slug}
                isVisited={visitedSlugs.includes(world.slug)}
                onActivate={handleActivateWorld}
                reducedMotion={reducedMotion}
                motionPaused={motionPaused}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
