import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Compass, Menu, Music2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { getWorldOstTrack } from '../data/worldTracks';

export function Header() {
  const {
    games,
    activeGame,
    goHomeSlotOne,
    visitedSlugs,
    overdriveUnlocked,
    setWorldSelectorOpen,
    motionPaused,
    toggleMotionPaused,
    soundEnabled,
    toggleSoundEnabled,
    setDirectorDialog,
  } = useArchive();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const isWorldPage = location.pathname.startsWith('/world/');
  const activeTrack = getWorldOstTrack(activeGame.slug);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'border-b stage-hud-surface' : 'bg-transparent'
      }`}
      style={{
        borderColor: scrolled ? 'var(--border-hairline)' : 'transparent',
      }}
    >
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-3 py-2.5 sm:px-10 sm:py-3 lg:px-14">
        <div className="flex min-w-0 items-center">
          <button
            type="button"
            data-cursor="open"
            onClick={goHomeSlotOne}
            aria-label="Return to KazuCrive Home Save Slot 01 (Wuthering Waves)"
            className="flex min-h-[44px] min-w-0 items-center gap-2 sm:gap-2.5 border-0 bg-transparent p-0 text-left group"
            style={{ color: 'var(--fg-primary)' }}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rotate-45 transition-transform duration-300 group-hover:rotate-90"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span className="font-brand text-[11px] min-[380px]:text-[13px] sm:text-lg font-extrabold tracking-[0.04em] min-[380px]:tracking-[0.06em] sm:tracking-[0.14em] uppercase shrink-0">
              KAZUCRIVE
            </span>
            <span
              className="hidden lg:inline-block font-mono-tech text-[11px] tracking-[0.12em] uppercase truncate transition-colors group-hover:opacity-100"
              style={{ color: 'var(--fg-muted)' }}
            >
              / 13 WORLDS ARCHIVE · {activeGame.slotNumber}
            </span>
          </button>
        </div>

        {/* Minimal Floating Editorial Navigation */}
        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7 shrink-0">
          {isWorldPage ? (
            <button
              type="button"
              onClick={goHomeSlotOne}
              className="inline-flex min-h-[44px] items-center border-0 bg-transparent p-0 text-xs font-medium tracking-[0.14em] uppercase transition-colors hover:opacity-100"
              style={{ color: 'var(--fg-primary)' }}
            >
              ARCHIVE HOME
            </button>
          ) : (
            <>
              <a
                href="#stage"
                className="inline-flex min-h-[44px] items-center text-xs font-bold tracking-[0.14em] uppercase no-underline transition-opacity hover:opacity-100"
                style={{ color: 'var(--fg-primary)' }}
              >
                STAGES
              </a>
              <a
                href="#gallery"
                className="inline-flex min-h-[44px] items-center text-xs font-medium tracking-[0.14em] uppercase no-underline transition-colors hover:opacity-100"
                style={{ color: 'var(--fg-secondary)' }}
              >
                GALLERY
              </a>
              <a
                href="#dossiers"
                className="inline-flex min-h-[44px] items-center text-xs font-medium tracking-[0.14em] uppercase no-underline transition-colors hover:opacity-100"
                style={{ color: 'var(--fg-secondary)' }}
              >
                DOSSIERS
              </a>
            </>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Archive Passport Progress Trigger (Opens 13-World Warp Sheet on click!) */}
          <button
            type="button"
            data-magnetic="true"
            onClick={() => setWorldSelectorOpen(true)}
            aria-label={`Open 13-world Archive Passport: ${visitedSlugs.length} of ${games.length} discovered`}
            className="inline-flex min-h-[44px] items-center gap-1 min-[380px]:gap-1.5 rounded-full border px-2.5 min-[380px]:px-3 sm:px-3.5 font-mono-tech text-[10px] font-bold tracking-[0.08em] sm:tracking-[0.1em] uppercase transition-colors"
            style={{
              backgroundColor: overdriveUnlocked
                ? 'var(--accent)'
                : 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              borderColor: 'var(--accent)',
              color: overdriveUnlocked ? 'var(--accent-fg)' : 'var(--accent)',
            }}
          >
            <Compass size={13} aria-hidden="true" />
            <span>
              {overdriveUnlocked ? '★ 13/13' : `${String(visitedSlugs.length).padStart(2, '0')}/${games.length}`}
            </span>
          </button>

          <button
            type="button"
            data-magnetic="true"
            onClick={toggleSoundEnabled}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute synthesized interface audio' : 'Enable synthesized interface audio'}
            className="hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 font-mono-tech text-[10px] font-bold tracking-[0.1em] uppercase transition-colors"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
              borderColor: soundEnabled ? 'var(--accent)' : 'var(--border-hairline)',
              color: soundEnabled ? 'var(--accent)' : 'var(--fg-secondary)',
            }}
          >
            {soundEnabled ? <Volume2 size={13} aria-hidden="true" /> : <VolumeX size={13} aria-hidden="true" />}
            <span>{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          <button
            type="button"
            data-magnetic="true"
            onClick={toggleMotionPaused}
            aria-pressed={motionPaused}
            aria-label={motionPaused ? 'Resume ambient motion' : 'Pause ambient motion'}
            className="hidden sm:inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 font-mono-tech text-[10px] font-bold tracking-[0.1em] uppercase transition-colors"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
              borderColor: motionPaused ? 'var(--accent)' : 'var(--border-hairline)',
              color: motionPaused ? 'var(--accent)' : 'var(--fg-secondary)',
            }}
          >
            {motionPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
            <span>{motionPaused ? 'RESUME' : 'PAUSE'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open archive menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-dialog"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border px-2.5 min-[380px]:px-3.5 md:hidden font-mono-tech text-[10px] font-bold uppercase"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--fg-primary)',
            }}
          >
            <Menu size={14} aria-hidden="true" />
            <span className="hidden min-[380px]:inline">MENU</span>
          </button>
        </div>
      </div>

      {/* Luminous GetLayers / ContentArchitecture Top Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left will-change-transform"
        style={{
          backgroundColor: 'var(--accent)',
          transform: `scaleX(${scrollProgress.toFixed(4)})`,
          opacity: scrollProgress > 0.01 ? 0.92 : 0,
        }}
      />

      {/* Accessible mobile menu overlay (z-[115], strictly below CustomCursor z-[250]) */}
      {mobileMenuOpen ? (
        <div
          id="mobile-nav-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
          className="fixed inset-0 z-[115] flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(6, 9, 14, 0.78)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <div
            className="flex w-full max-w-[420px] flex-col rounded-xl border p-5 space-y-4 shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--fg-primary)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="font-brand text-lg font-extrabold tracking-[0.12em]">KAZUCRIVE</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="tactile-btn px-2.5"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile sections" className="flex flex-col gap-2">
              {isWorldPage ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    goHomeSlotOne();
                  }}
                  className="tactile-btn justify-start"
                >
                  Return to Home (Save Slot 01)
                </button>
              ) : (
                <>
                  <a
                    href="#stage"
                    onClick={() => setMobileMenuOpen(false)}
                    className="tactile-btn justify-start no-underline"
                  >
                    Interactive World Stage
                  </a>
                  <a
                    href="#gallery"
                    onClick={() => setMobileMenuOpen(false)}
                    className="tactile-btn justify-start no-underline"
                  >
                    Games I Play &amp; Love
                  </a>
                  <a
                    href="#dossiers"
                    onClick={() => setMobileMenuOpen(false)}
                    className="tactile-btn justify-start no-underline"
                  >
                    Helio 3D Dossiers
                  </a>
                </>
              )}
              <a
                href="#radish-footer"
                onClick={() => setMobileMenuOpen(false)}
                className="tactile-btn justify-start no-underline"
              >
                Play Theme Minigame
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setDirectorDialog('crossover');
                }}
                className="tactile-btn justify-start"
              >
                Open Crossover Squad Mixer
              </button>
              <div
                className="flex items-center gap-2 rounded-lg border px-3 py-2 font-mono-tech text-[10px]"
                style={{ borderColor: 'var(--border-hairline)', color: 'var(--fg-secondary)' }}
              >
                <Music2 size={13} style={{ color: 'var(--accent)' }} className="shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {activeTrack.title} · {activeTrack.artist}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                <button
                  type="button"
                  onClick={toggleSoundEnabled}
                  aria-pressed={soundEnabled}
                  className="tactile-btn font-mono-tech text-xs"
                >
                  {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                  <span>{soundEnabled ? 'SFX On' : 'SFX Off'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleMotionPaused}
                  aria-pressed={motionPaused}
                  className="tactile-btn font-mono-tech text-xs"
                >
                  {motionPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                  <span>{motionPaused ? 'Resume' : 'Pause'}</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
