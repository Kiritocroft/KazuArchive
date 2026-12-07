import { useEffect, useRef, useState } from 'react';
import { AudioLines, Music2, VolumeX } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';
import { getWorldOstTrack } from '../data/worldTracks';

interface ChapterMeta {
  id: string;
  code: string;
  label: string;
}

const CHAPTERS: ChapterMeta[] = [
  { id: 'stage', code: '01', label: 'HERO STAGE' },
  { id: 'gallery', code: '02', label: 'GAMES I PLAY' },
  { id: 'dossiers', code: '03', label: 'HELIO 3D DOSSIERS' },
  { id: 'radish-footer', code: '04', label: 'THEME MINIGAME' },
];

export function ScrollAtmosphereBackdrop() {
  const { activeGame, motionPaused, soundEnabled, toggleSoundEnabled } = useArchive();
  const reducedMotion = useReducedMotion();

  const orbPrimaryRef = useRef<HTMLDivElement | null>(null);
  const orbSecondaryRef = useRef<HTMLDivElement | null>(null);
  const lastChapterRef = useRef<number>(0);

  const [chapterIndex, setChapterIndex] = useState<number>(0);
  const [scrollPct, setScrollPct] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const y = window.scrollY;
      const progress = Math.max(0, Math.min(1, y / maxScroll));

      setScrollPct(Math.round(progress * 100));
      soundEngine.setScrollMood(progress);

      // Detect active chapter based on viewport mid-line
      const mid = window.innerHeight * 0.42;
      let detected = 0;
      CHAPTERS.forEach((ch, idx) => {
        const el = document.getElementById(ch.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          detected = idx;
        }
      });

      if (detected !== lastChapterRef.current) {
        lastChapterRef.current = detected;
        setChapterIndex(detected);
        if (y > 80) {
          soundEngine.playScrollChapterCue(detected);
        }
      }

      // Compositor-only GPU glide for dynamic scroll background mood
      if (!reducedMotion && !motionPaused) {
        if (orbPrimaryRef.current) {
          const tx = Math.sin(progress * Math.PI * 1.4) * 14;
          const ty = (progress - 0.3) * 28;
          const sc = 0.96 + Math.sin(progress * Math.PI) * 0.16;
          orbPrimaryRef.current.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(2)}vh, 0) scale(${sc.toFixed(3)})`;
        }
        if (orbSecondaryRef.current) {
          const tx = -Math.cos(progress * Math.PI * 1.2) * 12;
          const ty = (0.5 - progress) * 24;
          orbSecondaryRef.current.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(2)}vh, 0)`;
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [motionPaused, reducedMotion, activeGame.slug]);

  const activeChapter = CHAPTERS[chapterIndex] ?? CHAPTERS[0];
  const activeTrack = getWorldOstTrack(activeGame.slug);
  const isLight = activeGame.polarity === 'light';
  const showHud = scrollPct >= 0 && scrollPct < 96;

  return (
    <>
      {/* Zero-blur GPU radial atmosphere layer that glides and shifts mood continuously on scroll */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        style={{
          opacity: isLight ? 0.14 : 0.28,
          mixBlendMode: isLight ? 'multiply' : 'screen',
        }}
      >
        <div
          ref={orbPrimaryRef}
          className="absolute -top-[18vh] -right-[10vw] h-[72vh] w-[72vw] rounded-full will-change-transform"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, ${activeGame.theme.accent} 26%, transparent) 0%, transparent 64%)`,
          }}
        />
        <div
          ref={orbSecondaryRef}
          className="absolute -bottom-[20vh] -left-[12vw] h-[68vh] w-[68vw] rounded-full will-change-transform"
          style={{
            background: `radial-gradient(circle, color-mix(in srgb, ${activeGame.theme.accentSecondary} 22%, transparent) 0%, transparent 66%)`,
          }}
        />
      </div>

      {/* Desktop live Now Playing OST & Scroll Chapter pill (compact so it never touches center dock) */}
      <div
        className="hidden lg:flex fixed bottom-5 left-5 z-40 max-w-[16.5rem] xl:max-w-[22rem] items-center gap-2 rounded-full border px-3 py-0.5 shadow-xl transition-opacity duration-300 stage-hud-surface"
        style={{
          opacity: showHud ? 1 : 0,
          pointerEvents: showHud ? 'auto' : 'none',
          borderColor: 'var(--border-strong)',
        }}
      >
        <button
          type="button"
          onClick={toggleSoundEnabled}
          aria-pressed={soundEnabled}
          aria-label={
            soundEnabled
              ? `Mute OST: ${activeTrack.title} by ${activeTrack.artist}`
              : `Play OST: ${activeTrack.title} by ${activeTrack.artist}`
          }
          className="inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-full pr-1 font-mono-tech text-[10px] font-bold tracking-[0.06em] uppercase transition-colors"
          style={{ color: soundEnabled ? 'var(--accent)' : 'var(--fg-muted)' }}
        >
          {soundEnabled ? (
            <Music2 size={13} className="shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX size={13} className="shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">
            {soundEnabled ? `${activeTrack.title} · ${activeTrack.artist}` : 'OST MUTED · TAP TO PLAY'}
          </span>
        </button>

        {scrollPct >= 14 && (
          <>
            <span className="h-3.5 w-px shrink-0" style={{ backgroundColor: 'var(--border-hairline)' }} />
            <span
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-[0.12em] uppercase shrink-0"
              style={{ color: 'var(--fg-secondary)' }}
            >
              <AudioLines size={12} style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
              <span>{activeChapter.code}</span>
              <span className="tabular-nums" style={{ color: 'var(--accent)' }}>
                {String(scrollPct).padStart(2, '0')}%
              </span>
            </span>
          </>
        )}
      </div>
    </>
  );
}
