import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GAMES, getGameBySlug } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { HeroWorldStage } from '../components/HeroWorldStage';
import { HelioDossierDeck } from '../components/HelioDossierDeck';
import { RadishCounterFooter } from '../components/RadishCounterFooter';
import { MinimapRail } from '../components/MinimapRail';
import { isSpriteDioramaChar } from '../utils/portraitFraming';

export function WorldDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const world = getGameBySlug(slug);
  const {
    syncWorldFromRoute,
    customPngMap,
    setCrossoverIds,
    stageCharacters,
  } = useArchive();

  useEffect(() => {
    if (world) {
      syncWorldFromRoute(world.slug);
      document.title = `KazuCrive: ${world.title} World Dossier`;
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      document.title = 'KazuCrive: Save Slot Not Found';
    }
  }, [world?.slug, syncWorldFromRoute]);

  if (!world) {
    return (
      <section className="mx-auto flex min-h-[75dvh] max-w-2xl flex-col items-start justify-center gap-5 px-6 pt-28 pb-16">
        <p className="font-mono-tech text-xs" style={{ color: 'var(--accent)' }}>
          ERROR 404 / UNKNOWN SAVE SLOT
        </p>
        <h1 className="font-brand text-3xl font-extrabold tracking-tight leading-[1.08]">
          Save slot &quot;{slug}&quot; does not exist in KazuCrive
        </h1>
        <p className="text-base" style={{ color: 'var(--fg-secondary)' }}>
          Check the world slug in the URL or return to the 13-world archive to pick an available game.
        </p>
        <Link to="/" className="tactile-btn tactile-btn--accent no-underline">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Return to KazuCrive archive</span>
        </Link>
      </section>
    );
  }

  const currentIdx = GAMES.findIndex((g) => g.slug === world.slug);
  const prevWorld = GAMES[(currentIdx - 1 + GAMES.length) % GAMES.length];
  const nextWorld = GAMES[(currentIdx + 1) % GAMES.length];

  // Pick featured Vault reserve (or last character) for the A24 Magazine Monograph Hero Spread (PairDraw B4 v2!)
  const vaultChars = world.characters.filter((c) => !world.stageCastSlugs.includes(c.slug));
  const featureChar = vaultChars[0] ?? world.characters[0];
  const secondaryChars = world.characters.filter((c) => c.id !== featureChar.id).slice(0, 3);

  const stageVaultChar = (charId: string) => {
    const nextMix = [charId, ...stageCharacters.filter((c) => c.id !== charId).slice(0, 3).map((c) => c.id)];
    setCrossoverIds(nextMix);
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <MinimapRail navigateOnPick />

      <HeroWorldStage isDetailPage />

      {/* A24 / ContentArchitecture.dev Collector World Monograph Spread (PairDraw B4 v2!) */}
      <section
        aria-labelledby="world-monograph-heading"
        className="border-b py-16 sm:py-24 surface-transition"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto max-w-[90rem] px-5 sm:px-10 lg:px-14 lg:pr-24 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-6" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="space-y-2">
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                05 / COLLECTOR WORLD MONOGRAPH · SLOT {world.slotNumber}
              </p>
                <h2
                  id="world-monograph-heading"
                  className="font-brand text-3xl font-extrabold tracking-tight leading-tight"
                >
                {world.title}: Vault Spread &amp; Visual DNA
              </h2>
            </div>
            <Link to="/" className="tactile-btn font-mono-tech text-[11px] no-underline uppercase">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Archive Index</span>
            </Link>
          </div>

          {/* Asymmetrical 55/45 Magazine Spread */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Hero Magazine Feature Portrait + Pantone Proof Chips */}
            <div
              className="relative flex min-h-[480px] flex-col justify-between overflow-hidden rounded-xl border lg:col-span-6"
              style={{
                backgroundColor: world.polarity === 'light' ? 'var(--bg-subtle)' : '#121016',
                borderColor: 'var(--border-strong)',
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-5 top-3 select-none font-display text-[130px] font-bold leading-none opacity-15"
                style={{ color: 'var(--accent)' }}
              >
                {world.slotNumber}
              </span>

              <div className="pointer-events-none absolute inset-x-4 top-8 bottom-36 flex items-end justify-center overflow-hidden">
                <img
                  src={customPngMap[featureChar.id] ?? featureChar.pngPath}
                  alt={`${featureChar.name} monograph feature`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain object-bottom"
                  style={{
                    filter: isSpriteDioramaChar(featureChar)
                      ? 'drop-shadow(0 12px 18px rgba(0,0,0,0.35))'
                      : 'drop-shadow(0 18px 28px rgba(0,0,0,0.52))',
                  }}
                />
              </div>

              <div
                className="relative z-10 mt-auto space-y-3 p-6 pt-20"
                style={{
                  background: 'linear-gradient(to top, rgba(9, 10, 14, 0.96) 62%, rgba(9, 10, 14, 0) 100%)',
                }}
              >
                <p className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#E5C158] uppercase">
                  {vaultChars.length > 0 ? 'VAULT RESERVE · FEATURED' : 'FEATURED CAST STUDY'}
                </p>
                <h3 className="font-display text-3xl font-bold text-[#FAF7F0] leading-none">
                  {featureChar.name}
                </h3>
                <p className="max-w-[46ch] text-sm text-[#D2CCC4]">{world.editorialNote}</p>

                {/* Pantone-Style Color Token Swatches */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    {[
                      world.theme.bgCanvas,
                      world.theme.bgSurface,
                      world.theme.accent,
                      world.theme.accentSecondary,
                    ].map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="h-3.5 w-7 rounded-[2px] border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <span className="ml-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#9BA6B8]">
                      TOKENS · {world.polarity.toUpperCase()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => stageVaultChar(featureChar.id)}
                    className="inline-flex min-h-[44px] items-center rounded-sm bg-[#E5C158] px-4 font-mono-tech text-xs font-bold tracking-[0.14em] text-[#0A0B0F] uppercase"
                  >
                    STAGE ON LIVE RIG ↗
                  </button>
                </div>
              </div>
            </div>

            {/* Right Stacked Horizontal Close-Up Strips (3 Cast Members) */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-6">
              {secondaryChars.map((char) => {
                const isOnStage = world.stageCastSlugs.includes(char.slug);
                const src = customPngMap[char.id] ?? char.pngPath;
                return (
                  <div
                    key={char.id}
                    className="relative flex min-h-[150px] flex-1 items-center justify-between overflow-hidden rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="relative z-10 max-w-[58%] space-y-1.5">
                      <p className="font-mono-tech text-[9px] font-bold tracking-[0.16em] uppercase" style={{ color: 'var(--accent)' }}>
                        {isOnStage ? 'ACTIVE HERO RIG' : 'VAULT RESERVE'} · {char.heroPose.attributeTag}
                      </p>
                      <h3 className="font-display text-xl font-bold leading-tight">{char.name}</h3>
                      <p className="text-sm leading-relaxed line-clamp-2" style={{ color: 'var(--fg-secondary)' }}>
                        {char.signatureDetail}
                      </p>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => stageVaultChar(char.id)}
                          className="inline-flex min-h-[44px] items-center rounded-xs border px-3 font-mono-tech text-xs font-bold tracking-[0.12em] uppercase transition-colors hover:border-[var(--accent)]"
                          style={{
                            borderColor: 'var(--border-strong)',
                            color: 'var(--fg-primary)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          STAGE {char.name.split(' ')[0]} ↗
                        </button>
                      </div>
                    </div>

                    <div className="pointer-events-none absolute right-3 top-2 bottom-2 w-[38%] flex items-end justify-center overflow-hidden">
                      <img
                        src={src}
                        alt={char.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain object-bottom"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <HelioDossierDeck />

      {/* Adjacent Save-Slot Navigation */}
      <section
        aria-label="Adjacent save slots"
        className="border-b py-12 surface-transition"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="mx-auto grid max-w-[90rem] grid-cols-1 gap-4 px-5 sm:grid-cols-2 sm:px-10 lg:px-14 lg:pr-24">
          <Link
            to={`/world/${prevWorld.slug}`}
            data-cursor="switch"
            className="flex items-center justify-between gap-4 rounded-md border p-5 no-underline transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--fg-primary)',
            }}
          >
            <div>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--fg-muted)' }}>
                PREVIOUS WORLD {prevWorld.slotNumber}
              </span>
              <span className="mt-1 block font-brand text-xl font-bold">{prevWorld.title}</span>
            </div>
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>

          <Link
            to={`/world/${nextWorld.slug}`}
            data-cursor="switch"
            className="flex items-center justify-between gap-4 rounded-md border p-5 no-underline transition-colors hover:border-[var(--accent)]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--fg-primary)',
            }}
          >
            <div>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--fg-muted)' }}>
                NEXT WORLD {nextWorld.slotNumber}
              </span>
              <span className="mt-1 block font-brand text-xl font-bold">{nextWorld.title}</span>
            </div>
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <RadishCounterFooter />
    </>
  );
}
