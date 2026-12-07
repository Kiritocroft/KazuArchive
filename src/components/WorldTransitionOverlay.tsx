import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

const BLADE_COUNT = 5;

export function WorldTransitionOverlay() {
  const { pendingTransition, commitWorldTransition, clearWorldTransition, motionPaused } = useArchive();
  const reducedMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const bladeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stampRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pendingTransition) return;

    if (reducedMotion || motionPaused) {
      commitWorldTransition(pendingTransition.target.slug);
      clearWorldTransition();
      return;
    }

    const blades = bladeRefs.current.filter((b): b is HTMLDivElement => Boolean(b));
    const stamp = stampRef.current;
    const fromBottom = pendingTransition.direction >= 0;

    gsap.killTweensOf(blades);
    if (stamp) gsap.killTweensOf(stamp);

    const tl = gsap.timeline({
      onComplete: () => {
        clearWorldTransition();
      },
    });

    // Phase 1: 5 staggered chromatic architectural shutter blades sweep across the viewport
    tl.fromTo(
      blades,
      {
        scaleY: 0,
        transformOrigin: fromBottom ? '50% 100%' : '50% 0%',
      },
      {
        scaleY: 1.02,
        duration: 0.25,
        stagger: { each: 0.028, from: fromBottom ? 'start' : 'end' },
        ease: 'power4.inOut',
      },
      0
    );

    // Giant typographic destination flash in the center blade
    if (stamp) {
      tl.fromTo(
        stamp,
        { opacity: 0, y: fromBottom ? 22 : -22, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: 'power3.out' },
        0.13
      );
    }

    // Phase 2: Atomic world swap behind closed shutter
    tl.call(
      () => {
        commitWorldTransition(pendingTransition.target.slug);
      },
      undefined,
      0.28
    );

    // Phase 3: Blades peel away smoothly in the travel direction to reveal incoming Hero choreography
    if (stamp) {
      tl.to(
        stamp,
        { opacity: 0, y: fromBottom ? -18 : 18, scale: 1.04, duration: 0.14, ease: 'power2.in' },
        0.34
      );
    }

    tl.to(
      blades,
      {
        scaleY: 0,
        transformOrigin: fromBottom ? '50% 0%' : '50% 100%',
        duration: 0.3,
        stagger: { each: 0.026, from: fromBottom ? 'start' : 'end' },
        ease: 'power4.inOut',
      },
      0.35
    );

    return () => {
      tl.kill();
    };
  }, [pendingTransition, commitWorldTransition, clearWorldTransition, reducedMotion, motionPaused]);

  if (!pendingTransition || reducedMotion || motionPaused) return null;

  const { target } = pendingTransition;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] flex overflow-hidden"
    >
      {Array.from({ length: BLADE_COUNT }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            bladeRefs.current[i] = el;
          }}
          className="relative h-full flex-1 will-change-transform"
          style={{
            backgroundColor: i === 2 ? target.theme.bgCanvas : target.theme.accent,
            borderLeft: i > 0 ? `1px solid ${target.theme.bgCanvas}` : undefined,
          }}
        />
      ))}

      {/* Central Architectural World Stamp */}
      <div
        ref={stampRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-transform"
      >
        <div
          className="rounded-xl border px-7 py-5 shadow-2xl"
          style={{
            backgroundColor: target.theme.bgCanvas,
            borderColor: target.theme.accent,
          }}
        >
          <p
            className="font-mono-tech text-[11px] font-bold tracking-[0.26em] uppercase"
            style={{ color: target.theme.accent }}
          >
            SLOT {target.slotNumber} / 13 · {target.polarity.toUpperCase()}
          </p>
          <p
            className="mt-1 font-bold tracking-[0.04em] leading-none"
            style={{
              fontFamily: target.typography.display,
              fontSize: 'clamp(1.75rem, 4.4vw, 3.6rem)',
              color: target.theme.fgPrimary,
            }}
          >
            {target.title}
          </p>
        </div>
      </div>
    </div>
  );
}
