import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CURSOR_LABELS: Record<string, string> = {
  inspect: 'FOCUS',
  flip: 'FLIP 3D',
  hold: 'HOLD',
  hop: 'HOP',
  switch: 'SWITCH',
  open: 'EXPLORE',
  drag: 'DROP PNG',
};

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export function CustomCursor({ disabled }: { disabled: boolean }) {
  const { activeGame, preloaderDone, directorDialog } = useArchive();
  const reducedMotion = useReducedMotion();
  const ringPosRef = useRef<HTMLDivElement | null>(null);
  const dotPosRef = useRef<HTMLDivElement | null>(null);
  const rippleIdRef = useRef<number>(0);

  const [label, setLabel] = useState<string>('');
  const [pressed, setPressed] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [enabled, setEnabled] = useState<boolean>(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  // Reset transient hover/press state whenever world, boot, or modal changes
  useEffect(() => {
    setLabel('');
    setPressed(false);
  }, [activeGame.slug, preloaderDone, directorDialog]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const active = finePointer && !reducedMotion && !disabled;
    setEnabled(active);

    if (active) {
      document.documentElement.classList.add('has-custom-cursor');
    } else {
      document.documentElement.classList.remove('has-custom-cursor');
    }

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [reducedMotion, disabled]);

  useEffect(() => {
    if (!enabled || !ringPosRef.current || !dotPosRef.current) return;

    const ringX = gsap.quickTo(ringPosRef.current, 'x', { duration: 0.2, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringPosRef.current, 'y', { duration: 0.2, ease: 'power3.out' });
    const dotX = gsap.quickTo(dotPosRef.current, 'x', { duration: 0.05, ease: 'power2.out' });
    const dotY = gsap.quickTo(dotPosRef.current, 'y', { duration: 0.05, ease: 'power2.out' });

    const resolveTargetLabel = (el: HTMLElement | null) => {
      const tagged = el?.closest<HTMLElement>('[data-cursor]');
      const mode = tagged?.dataset.cursor ?? '';
      if (mode && CURSOR_LABELS[mode]) return CURSOR_LABELS[mode];
      if (el?.closest('a, button, input, select, summary, label[for]')) return 'ACT';
      return '';
    };

    let activeMagneticEl: HTMLElement | null = null;

    const releaseMagnetic = () => {
      if (!activeMagneticEl) return;
      gsap.to(activeMagneticEl, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto',
      });
      activeMagneticEl = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setVisible(true);
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
      const target = e.target as HTMLElement | null;
      setLabel(resolveTargetLabel(target));

      // Buttermax / GetLayers tactile magnetic pull on primary buttons
      const magEl = target?.closest<HTMLElement>('.tactile-btn, [data-magnetic="true"]') ?? null;
      if (magEl !== activeMagneticEl) {
        releaseMagnetic();
        activeMagneticEl = magEl;
      }
      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const dx = ((e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width, 1)) * 12;
        const dy = ((e.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height, 1)) * 9;
        gsap.to(magEl, {
          x: Math.max(-7, Math.min(7, dx)),
          y: Math.max(-5, Math.min(5, dy)),
          duration: 0.24,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setVisible(true);
      setPressed(true);
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);

      const id = ++rippleIdRef.current;
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 420);
    };

    const onUp = () => setPressed(false);
    const onBlur = () => {
      releaseMagnetic();
      setPressed(false);
      setVisible(false);
    };
    const onLeave = () => {
      releaseMagnetic();
      setPressed(false);
      setVisible(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('blur', onBlur);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      releaseMagnetic();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const expanded = Boolean(label && label !== 'ACT');
  const isDiamondWorld =
    activeGame.slug === 'wuthering-waves' ||
    activeGame.slug === 'valorant' ||
    activeGame.slug === 'elden-ring';
  const isBracketWorld =
    activeGame.slug === 'cyberpunk-2077' || activeGame.slug === 'zenless-zone-zero';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[250] overflow-hidden">
      {/* Click Shockwave Ripple Bursts */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="cursor-shockwave fixed left-0 top-0 rounded-full border-2"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            borderColor: 'var(--accent)',
          }}
        />
      ))}

      {/* Outer position wrapper (ONLY x/y via GSAP, zero transform collision with rotation/scale) */}
      <div ref={ringPosRef} className="fixed left-0 top-0 will-change-transform">
        <div
          className="flex items-center justify-center border transition-[width,height,opacity,background-color,border-color,border-radius,transform] duration-150 ease-out"
          style={{
            width: expanded ? '88px' : label === 'ACT' ? '40px' : '28px',
            height: expanded ? '30px' : label === 'ACT' ? '40px' : '28px',
            borderRadius: expanded ? '999px' : isBracketWorld ? '3px' : isDiamondWorld ? '5px' : '999px',
            opacity: visible ? 1 : 0,
            borderColor: 'var(--accent)',
            borderWidth: pressed ? '2px' : '1.5px',
            backgroundColor: expanded ? 'var(--accent)' : pressed ? 'var(--accent-soft)' : 'transparent',
            color: 'var(--accent-fg)',
            transform: `translate(-50%, -50%) rotate(${!expanded && isDiamondWorld ? 45 : 0}deg) scale(${pressed ? 0.8 : 1})`,
          }}
        >
          {expanded && (
            <span className="font-mono-tech text-[10px] font-bold tracking-[0.14em] leading-none">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Precision Inner Core Dot */}
      <div ref={dotPosRef} className="fixed left-0 top-0 will-change-transform">
        <div
          className="transition-[opacity,transform] duration-120"
          style={{
            width: pressed ? '9px' : '6px',
            height: pressed ? '9px' : '6px',
            borderRadius: isDiamondWorld ? '1px' : '999px',
            opacity: visible && !expanded ? 1 : 0,
            backgroundColor: pressed ? 'var(--accent)' : 'var(--fg-primary)',
            transform: `translate(-50%, -50%) rotate(${isDiamondWorld ? 45 : 0}deg)`,
          }}
        />
      </div>
    </div>
  );
}
