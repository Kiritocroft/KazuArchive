import { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

const WORLD_FX_CALLOUTS: Record<string, { label: string; sub: string; tint: string }> = {
  'wuthering-waves': { label: 'SOLARIS RESONANCE', sub: '5-STAR TACET WAVE · 432 HZ', tint: '#E8C67A' },
  'cyberpunk-2077': { label: 'BREACH PROTOCOL', sub: 'KIROSHI OPTICS · DAEMON SYNCED', tint: '#F3E600' },
  'elden-ring': { label: 'GRACE DISCOVERED', sub: 'GOLDEN ORDER · EMBERS RISING', tint: '#DDB560' },
  'a-space-for-the-unbound': { label: 'SPACEDIVE 1999', sub: 'RED MAGIC BOOK · MEMORY RIPPLE', tint: '#D95843' },
  'honkai-star-rail': { label: 'WARP ULTIMATE', sub: 'ASTRAL EXPRESS · 0 AV ACTION', tint: '#A288FF' },
  valorant: { label: 'SPIKE PULSE', sub: 'MATCH POINT · CLUTCH LOCKED', tint: '#FF4655' },
  'limbus-company': { label: 'HEADS · DOMINATING', sub: '● ● ● ● CLASH POWER +24', tint: '#F5B82E' },
  'monster-hunter-rise': { label: 'WIREBUG SILKBIND', sub: 'KAMURA SHRINE · QUEST READY', tint: '#18A3A8' },
  'zenless-zone-zero': { label: '3000 dB MAXIMUM', sub: 'HOLLOW ZERO · CRT OVERDRIVE', tint: '#C8FF00' },
  'ff7-remake': { label: 'LIMIT BREAK READY', sub: 'MIDGAR MAKO · LIFESTREAM SURGE', tint: '#3CF4BC' },
  warframe: { label: 'REDLINE 100%', sub: 'OROKIN VOID · MAX VELOCITY', tint: '#5CE1E6' },
  fc26: { label: "90+2' WALKOUT GOAL", sub: 'QUICK STEP+ · CHEM 33/33', tint: '#B5FF00' },
  roblox: { label: 'WORKSPACE ANCHORED', sub: 'R15 RIG · 60 FPS STUDIO POP', tint: '#0074FF' },
};

export function StageFxBurst() {
  const { activeGame, stageFxNonce, stageFxPayload, motionPaused } = useArchive();
  const reducedMotion = useReducedMotion();
  const [visibleId, setVisibleId] = useState<number>(0);

  useEffect(() => {
    if (stageFxNonce === 0) return;
    setVisibleId(stageFxNonce);
    const timer = window.setTimeout(() => {
      setVisibleId(0);
    }, 980);
    return () => window.clearTimeout(timer);
  }, [stageFxNonce]);

  if (visibleId === 0 || reducedMotion || motionPaused) return null;

  const baseFx = WORLD_FX_CALLOUTS[activeGame.slug] ?? {
    label: activeGame.title.toUpperCase(),
    sub: 'LIVE STAGE RESONANCE',
    tint: activeGame.theme.accent,
  };
  const fx = {
    label: stageFxPayload?.label ?? baseFx.label,
    sub: stageFxPayload?.sub ?? baseFx.sub,
    tint: baseFx.tint,
  };

  return (
    <div
      key={visibleId}
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-[28] flex items-center justify-center overflow-hidden"
    >
      {/* Concentric Expanding Shockwave Rings */}
      <span
        aria-hidden="true"
        className="stage-fx-ring absolute h-40 w-40 rounded-full border-2"
        style={{ borderColor: fx.tint }}
      />
      <span
        aria-hidden="true"
        className="stage-fx-ring stage-fx-ring--delay absolute h-40 w-40 rounded-full border"
        style={{ borderColor: activeGame.theme.accentSecondary }}
      />

      {/* Crisp World-Native Flash Banner */}
      <div
        className="stage-fx-banner flex flex-col items-center gap-1 rounded-xl border px-6 py-3.5 text-center shadow-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
          borderColor: fx.tint,
        }}
      >
        <span
          className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-[0.22em] uppercase"
          style={{ color: fx.tint }}
        >
          <Zap size={12} aria-hidden="true" />
          <span>{fx.sub}</span>
        </span>
        <span
          className="font-bold tracking-[0.06em] leading-none"
          style={{
            fontFamily: activeGame.typography.display,
            fontSize: 'clamp(1.4rem, 3.2vw, 2.5rem)',
            color: 'var(--fg-primary)',
          }}
        >
          {fx.label}
        </span>
      </div>
    </div>
  );
}
