import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { preloadWorldStage } from '../utils/imagePreloader';

export function MinimapRail({ navigateOnPick = false }: { navigateOnPick?: boolean }) {
  const {
    games,
    activeGame,
    setActiveGameBySlug,
    stepActiveGame,
    visitedSlugs,
    overdriveUnlocked,
    worldSelectorOpen,
    setWorldSelectorOpen,
    customPngMap,
  } = useArchive();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'Escape' && worldSelectorOpen) {
        setWorldSelectorOpen(false);
        return;
      }
      if (e.key === '[') {
        stepActiveGame(-1);
      } else if (e.key === ']') {
        stepActiveGame(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepActiveGame, worldSelectorOpen, setWorldSelectorOpen]);

  useEffect(() => {
    if (!worldSelectorOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [worldSelectorOpen]);

  const selectWorld = (slug: string) => {
    setActiveGameBySlug(slug, true, true);
    setWorldSelectorOpen(false);
    if (navigateOnPick) {
      navigate(`/world/${slug}`);
    } else {
      document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Desktop ContentArchitecture-style fixed right-edge 13-slot spatial minimap + Passport Stamps */}
      <aside
        aria-label="13-world save slot minimap"
        className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 lg:flex flex-col items-end gap-1 rounded-md border p-1.5 surface-transition"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: overdriveUnlocked ? 'var(--accent)' : 'var(--border-hairline)',
        }}
      >
        <span
          className="px-1.5 pb-1 font-mono-tech text-[10px] tracking-[0.08em]"
          style={{ color: overdriveUnlocked ? 'var(--accent)' : 'var(--fg-muted)' }}
          title={`Discovered ${visitedSlugs.length} of ${games.length} worlds`}
        >
          {visitedSlugs.length}/{games.length}
        </span>

        {games.map((game) => {
          const active = game.slug === activeGame.slug;
          const visited = visitedSlugs.includes(game.slug);
          return (
            <button
              key={game.slug}
              type="button"
              data-cursor="switch"
              aria-label={`Switch to slot ${game.slotNumber}: ${game.title}`}
              aria-current={active ? 'true' : undefined}
              onPointerEnter={() => preloadWorldStage(game, customPngMap)}
              onClick={() => selectWorld(game.slug)}
              className="group relative flex h-8 w-12 items-center justify-between rounded-xs px-1.5 font-mono-tech text-[11px] transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-fg)' : 'var(--fg-secondary)',
              }}
            >
              <span className="font-medium">{game.slotNumber}</span>
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full border"
                style={{
                  borderColor: active
                    ? 'var(--accent-fg)'
                    : visited
                      ? 'var(--accent)'
                      : 'var(--fg-muted)',
                  backgroundColor: active
                    ? 'var(--accent-fg)'
                    : visited
                      ? 'var(--accent)'
                      : 'transparent',
                }}
              />

              {/* Hover world title pill extending to the left */}
              <span
                className="pointer-events-none absolute right-full mr-2.5 whitespace-nowrap rounded-sm border px-2.5 py-1 font-sans text-xs font-medium opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--fg-primary)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                {game.title} {visited ? '✓' : ''}
              </span>
            </button>
          );
        })}

        <span
          className="px-1 pt-1 font-mono-tech text-[10px]"
          style={{ color: 'var(--fg-muted)' }}
          title="Use [ and ] keys to cycle worlds"
        >
          [ / ]
        </span>
      </aside>

      {/* Clean Unified 13-World Archive Passport Selector Modal (Triggered from Header or Mobile Dock - zero floating corner clutter!) */}
      {worldSelectorOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose a game save slot"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWorldSelectorOpen(false);
          }}
          className="fixed inset-0 z-[118] flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(6, 9, 14, 0.8)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <div
            className="flex max-h-[84dvh] w-full max-w-[680px] flex-col rounded-xl border shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--fg-primary)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-5 py-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <p className="font-mono-tech text-[11px] font-bold tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                  ARCHIVE PASSPORT · {visitedSlugs.length} / {games.length} DISCOVERED
                </p>
                <h2 className="font-display text-lg font-bold">
                  {overdriveUnlocked ? 'Master Archivist 13/13 Unlocked!' : 'Warp to Any Game World (13)'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWorldSelectorOpen(false)}
                aria-label="Close world selector"
                className="tactile-btn px-2.5"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2">
              {games.map((game) => {
                const active = game.slug === activeGame.slug;
                const visited = visitedSlugs.includes(game.slug);
                return (
                  <button
                    key={game.slug}
                    type="button"
                    onPointerEnter={() => preloadWorldStage(game, customPngMap)}
                    onClick={() => selectWorld(game.slug)}
                    className="flex min-h-[54px] items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--bg-canvas)',
                      color: active ? 'var(--accent-fg)' : 'var(--fg-primary)',
                      borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                    }}
                  >
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[11px] opacity-80">
                        SLOT {game.slotNumber} · {game.polarity.toUpperCase()}
                      </span>
                      <span className="block font-display text-sm font-bold truncate">
                        {game.title}
                      </span>
                    </div>
                    <span className="flex items-center gap-2 shrink-0">
                      {visited && <Check size={14} aria-hidden="true" />}
                      <span
                        className="h-3 w-3 rounded-full border"
                        style={{
                          backgroundColor: game.theme.accent,
                          borderColor: active ? 'var(--accent-fg)' : 'var(--border-strong)',
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
