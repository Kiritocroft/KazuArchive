import { useEffect, useRef } from 'react';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

type ParticleShape = 'star4' | 'glitch' | 'ember' | 'petal' | 'chevron' | 'orb' | 'stud';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
  color: string;
  shape: ParticleShape;
}

const WORLD_PARTICLE_SHAPES: Record<string, ParticleShape> = {
  'wuthering-waves': 'star4',
  'cyberpunk-2077': 'glitch',
  'elden-ring': 'ember',
  'a-space-for-the-unbound': 'petal',
  'honkai-star-rail': 'star4',
  valorant: 'chevron',
  'limbus-company': 'ember',
  'monster-hunter-rise': 'petal',
  'zenless-zone-zero': 'glitch',
  'ff7-remake': 'orb',
  warframe: 'orb',
  fc26: 'chevron',
  roblox: 'stud',
};

const MAX_PARTICLES = 68;

export function CursorParticleTrail({ disabled }: { disabled: boolean }) {
  const { activeGame } = useArchive();
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const themeRef = useRef({
    accent: activeGame.theme.accent,
    secondary: activeGame.theme.accentSecondary,
    shape: WORLD_PARTICLE_SHAPES[activeGame.slug] ?? 'star4',
  });

  useEffect(() => {
    themeRef.current = {
      accent: activeGame.theme.accent,
      secondary: activeGame.theme.accentSecondary,
      shape: WORLD_PARTICLE_SHAPES[activeGame.slug] ?? 'star4',
    };
  }, [activeGame]);

  useEffect(() => {
    if (disabled || reducedMotion || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = [];
    let rafId = 0;
    let lastX = -999;
    let lastY = -999;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;

    const drawParticle = (p: Particle, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      const s = p.size;
      switch (p.shape) {
        case 'star4': {
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.45);
          ctx.lineTo(s * 0.34, -s * 0.34);
          ctx.lineTo(s * 1.45, 0);
          ctx.lineTo(s * 0.34, s * 0.34);
          ctx.lineTo(0, s * 1.45);
          ctx.lineTo(-s * 0.34, s * 0.34);
          ctx.lineTo(-s * 1.45, 0);
          ctx.lineTo(-s * 0.34, -s * 0.34);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'glitch': {
          ctx.fillRect(-s * 1.4, -s * 0.38, s * 2.8, s * 0.76);
          break;
        }
        case 'ember': {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'petal': {
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.2);
          ctx.quadraticCurveTo(s * 0.9, 0, 0, s * 1.2);
          ctx.quadraticCurveTo(-s * 0.9, 0, 0, -s * 1.2);
          ctx.fill();
          break;
        }
        case 'chevron': {
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-s, -s * 0.6);
          ctx.lineTo(s * 0.6, 0);
          ctx.lineTo(-s, s * 0.6);
          ctx.stroke();
          break;
        }
        case 'orb': {
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.95, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'stud': {
          ctx.lineWidth = 1.4;
          ctx.strokeRect(-s * 0.8, -s * 0.8, s * 1.6, s * 1.6);
          break;
        }
      }
      ctx.restore();
    };

    const tick = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);
      scrollImpulse *= 0.85;

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        p.x += p.vx;
        p.y += p.vy + scrollImpulse * 0.14;
        p.vx *= 0.96;
        p.vy *= 0.96;
        if (p.shape === 'ember' || p.shape === 'orb') {
          p.vy -= 0.035;
        } else if (p.shape === 'petal') {
          p.vx += Math.sin(p.life * 0.16) * 0.04;
          p.vy += 0.025;
        }
        p.rot += p.vrot;

        const alpha = (1 - progress) * (1 - progress) * 0.78;
        drawParticle(p, alpha);
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const spawn = (x: number, y: number, count: number, burst = false) => {
      const { accent, secondary, shape } = themeRef.current;
      for (let i = 0; i < count; i += 1) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? 1.4 + Math.random() * 2.4 : 0.35 + Math.random() * 1.05;
        particles.push({
          x: x + (Math.random() - 0.5) * (burst ? 6 : 10),
          y: y + (Math.random() - 0.5) * (burst ? 6 : 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (shape === 'ember' ? 0.5 : 0.15),
          size: (burst ? 3.2 : 2.5) + Math.random() * 2.6,
          life: 0,
          maxLife: (burst ? 28 : 22) + Math.floor(Math.random() * 16),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.14,
          color: Math.random() > 0.38 ? accent : secondary,
          shape,
        });
      }
      ensureLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) return;
      lastX = e.clientX;
      lastY = e.clientY;
      spawn(e.clientX, e.clientY, dist > 55 ? 2 : 1, false);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      spawn(e.clientX, e.clientY, 8, true);
    };

    const onScroll = () => {
      const nextY = window.scrollY;
      scrollImpulse = Math.max(-18, Math.min(18, lastScrollY - nextY));
      lastScrollY = nextY;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
      ctx.clearRect(0, 0, width, height);
    };
  }, [disabled, reducedMotion]);

  if (disabled || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[245]"
    />
  );
}
