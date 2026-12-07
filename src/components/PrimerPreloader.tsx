import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ALL_CHARACTERS, GAMES } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { soundEngine } from '../utils/soundEngine';

interface PrimerPreloaderProps {
  onComplete: () => void;
}

interface PaintParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  color: string;
}

const WORLD_PALETTE = GAMES.map((g) => g.theme.accent);
// Harmonized Solaris-III Obsidian, Champagne Gold & Spectro Cyan exit strips -> melts directly into 01 WuWa!
const EXIT_STRIP_COLORS = ['#070A0F', '#121A28', '#E8C67A', '#121A28', '#070A0F'];

function drawPixelPainter(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  capColor: string,
  overallColor: string,
  bob: number,
  legPhase: number,
  holdingRoller: boolean,
  rollerColor: string,
  turbo: boolean
) {
  const s = 4;
  const px = (gx: number, gy: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x + gx * s), Math.round(groundY + (gy + bob) * s), w * s, h * s);
  };

  // Soft gold floor reflection under boots
  ctx.fillStyle = 'rgba(232, 198, 122, 0.22)';
  ctx.fillRect(Math.round(x - 1 * s), Math.round(groundY - 2), 9 * s, 4);

  // Boots
  const leftStep = Math.sin(legPhase) > 0 ? -1 : 0;
  const rightStep = Math.sin(legPhase) <= 0 ? -1 : 0;
  px(1, -2 + leftStep, 2, 2, '#E8C67A');
  px(4, -2 + rightStep, 2, 2, '#E8C67A');

  // Solaris Resonator painter overalls
  px(1, -7, 5, 5, overallColor);
  px(2, -6, 3, 2, '#F4EFE6');
  px(1, -7, 1, 2, overallColor);
  px(5, -7, 1, 2, overallColor);

  // Head + face
  px(1, -11, 5, 4, '#F7C9A9');
  px(4, -10, 1, 1, '#070A0F');
  px(0, -11, 1, 3, '#1C2230');

  // Cap + visor
  px(1, -13, 5, 2, capColor);
  px(4, -12, 3, 1, capColor);

  if (turbo) {
    px(-3, -11, 2, 1, '#7EE8FA');
    px(-4, -9, 3, 1, '#E8C67A');
  }

  // Arm + Roller pole
  px(5, -6, 2, 2, '#F7C9A9');
  if (holdingRoller) {
    ctx.strokeStyle = '#E8C67A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6 * s, groundY + (-5 + bob) * s);
    ctx.lineTo(x + 12 * s, groundY - 23 * s + Math.sin(legPhase * 1.4) * 10);
    ctx.stroke();

    const rx = Math.round(x + 11 * s);
    const ry = Math.round(groundY - 27 * s + Math.sin(legPhase * 1.4) * 10);
    ctx.fillStyle = '#F4EFE6';
    ctx.fillRect(rx - 2, ry - 2, 14, 30);
    ctx.fillStyle = rollerColor;
    ctx.fillRect(rx, ry, 10, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(rx + 2, ry + 3, 3, 18);
  } else {
    px(6, -4, 4, 4, '#243045');
    px(7, -3, 2, 2, rollerColor);
  }
}

export function PrimerPreloader({ onComplete }: PrimerPreloaderProps) {
  const { soundEnabled, toggleSoundEnabled } = useArchive();
  const reducedMotion = useReducedMotion();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [holding, setHolding] = useState<boolean>(false);
  const [raining, setRaining] = useState<boolean>(false);
  const [clickCount, setClickCount] = useState<number>(0);

  const holdingRef = useRef<boolean>(false);
  const progressRef = useRef<number>(0);
  const finishedRef = useRef<boolean>(false);
  const particlesRef = useRef<PaintParticle[]>([]);
  const raindropsRef = useRef<RainDrop[]>([]);
  const lastRainSoundRef = useRef<number>(0);

  const spawnSplatter = useCallback((canvasX: number, canvasY: number, count = 16) => {
    const color =
      WORLD_PALETTE[
        Math.min(WORLD_PALETTE.length - 1, Math.floor((progressRef.current / 100) * WORLD_PALETTE.length))
      ] ?? '#E8C67A';
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const speed = 1.6 + Math.random() * 5.0;
      particlesRef.current.push({
        x: canvasX,
        y: canvasY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 3 + Math.floor(Math.random() * 5),
        color: i % 3 === 0 ? '#7EE8FA' : color,
        life: 0,
        maxLife: 24 + Math.random() * 18,
      });
    }
  }, []);

  // Seamless Solaris-III Obsidian & Gold 5-Strip Curtain Exit straight into 01 Wuthering Waves!
  const exitCurtain = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    soundEngine.playShutterTransition(GAMES[0].soundProfile);

    const root = rootRef.current;
    if (!root || reducedMotion) {
      onComplete();
      return;
    }

    const strips = stripRefs.current.filter((s): s is HTMLDivElement => Boolean(s));
    const tl = gsap.timeline({ onComplete });

    tl.fromTo(
      strips,
      { scaleY: 0, transformOrigin: '50% 100%' },
      { scaleY: 1.02, duration: 0.26, stagger: 0.032, ease: 'power4.inOut' },
      0
    );
    if (contentRef.current) {
      tl.to(contentRef.current, { opacity: 0, scale: 0.96, duration: 0.2, ease: 'power2.in' }, 0.06);
    }
    tl.to(
      strips,
      {
        scaleY: 0,
        transformOrigin: '50% 0%',
        duration: 0.34,
        stagger: 0.032,
        ease: 'power4.inOut',
      },
      0.3
    );
    tl.to(root, { opacity: 0, duration: 0.14 }, 0.62);
  }, [onComplete, reducedMotion]);

  // 60fps Solaris-III Pixel-Art Paint Crew Simulation
  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    let rafId = 0;
    let last: number | null = null;
    let stallTimer = 0;
    let phase = 0;
    let lastIntPct = -1;

    const tick = (now: number) => {
      const dt = last === null ? 0.016 : Math.max(0.001, Math.min((now - last) / 1000, 0.05));
      last = now;
      const isTurbo = holdingRef.current;
      phase += dt * (isTurbo ? 22 : 9.5);

      if (progressRef.current < 99) {
        const rate = isTurbo ? 132 : 44;
        progressRef.current = Math.min(99, progressRef.current + rate * dt);
        const intPct = Math.floor(progressRef.current);
        if (intPct !== lastIntPct) {
          lastIntPct = intPct;
          setProgress(intPct);
          soundEngine.playAsmrRollerTick(intPct, isTurbo);
        }
      } else {
        stallTimer += dt * (isTurbo ? 3.8 : 0.72);
        if (stallTimer > 0.26 && raindropsRef.current.length === 0) {
          setRaining(true);
          for (let i = 0; i < 36; i++) {
            raindropsRef.current.push({
              x: Math.random() * 860,
              y: Math.random() * 230,
              speed: 250 + Math.random() * 190,
              len: 8 + Math.random() * 11,
              color: i % 2 === 0 ? '#7EE8FA' : '#E8C67A',
            });
          }
        }
        if (stallTimer > 0.3 && now - lastRainSoundRef.current > 180) {
          lastRainSoundRef.current = now;
          soundEngine.playAsmrRaindrop();
        }
        if (stallTimer >= 1.55) {
          progressRef.current = 100;
          setProgress(100);
          exitCurtain();
          return;
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, W, H);

          // Solaris-III Obsidian Slate Studio Wall + Subtle Golden Resonance Grid
          ctx.fillStyle = '#0A0F18';
          ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(232, 198, 122, 0.08)';
          ctx.lineWidth = 1;
          for (let gx = 0; gx < W; gx += 32) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, H);
            ctx.stroke();
          }
          for (let gy = 0; gy < H; gy += 32) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(W, gy);
            ctx.stroke();
          }

          // Subtle Solaris Tacet-Mark waveform line across the dark wall
          ctx.strokeStyle = 'rgba(126, 232, 250, 0.14)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 22);
          ctx.lineTo(W * 0.42, 22);
          ctx.lineTo(W * 0.46, 6);
          ctx.lineTo(W * 0.5, 22);
          ctx.lineTo(W * 0.54, 6);
          ctx.lineTo(W * 0.58, 22);
          ctx.lineTo(W, 22);
          ctx.stroke();

          // Mural band bounds
          const muralX = 24;
          const muralY = 36;
          const muralW = W - 48;
          const muralH = 112;

          // Unpainted dark obsidian slate primer panel
          ctx.fillStyle = '#131A27';
          ctx.fillRect(muralX, muralY, muralW, muralH);

          // Live Painted 13-World Color Spectrum Mural
          const paintedW = Math.max(8, Math.round((progressRef.current / 100) * muralW));
          ctx.save();
          ctx.beginPath();
          ctx.rect(muralX, muralY, paintedW, muralH);
          ctx.clip();

          const stripeW = muralW / WORLD_PALETTE.length;
          WORLD_PALETTE.forEach((col, i) => {
            const sx = muralX + i * stripeW;
            ctx.fillStyle = col;
            ctx.fillRect(Math.floor(sx), muralY, Math.ceil(stripeW) + 1, muralH);

            ctx.fillStyle = 'rgba(255,255,255,0.28)';
            ctx.fillRect(Math.floor(sx) + 4, muralY + 8, Math.max(4, Math.floor(stripeW) - 10), 6);

            const dripLen = 10 + ((i * 17) % 18) + Math.sin(phase * 0.4 + i) * 3;
            ctx.fillStyle = col;
            ctx.fillRect(Math.floor(sx + stripeW * 0.4), muralY + muralH - 4, 8, Math.round(dripLen));
          });

          ctx.fillStyle = 'rgba(7, 10, 15, 0.45)';
          ctx.font = 'bold 11px monospace';
          GAMES.forEach((g, i) => {
            const sx = muralX + i * stripeW + 8;
            ctx.fillText(g.slotNumber, sx, muralY + muralH - 12);
          });
          ctx.restore();

          // Champagne gold frame border around mural canvas
          ctx.strokeStyle = '#E8C67A';
          ctx.lineWidth = 2;
          ctx.strokeRect(muralX, muralY, muralW, muralH);

          const activeColorIdx = Math.min(
            WORLD_PALETTE.length - 1,
            Math.floor((progressRef.current / 100) * WORLD_PALETTE.length)
          );
          const activeColor = WORLD_PALETTE[activeColorIdx] ?? '#E8C67A';
          const edgeX = muralX + paintedW;

          if (progressRef.current < 99 && Math.random() < (isTurbo ? 0.7 : 0.28)) {
            particlesRef.current.push({
              x: edgeX,
              y: muralY + 24 + Math.random() * (muralH - 36),
              vx: 0.6 + Math.random() * 2.4,
              vy: -1.4 - Math.random() * 1.8,
              size: 4,
              color: activeColor,
              life: 0,
              maxLife: 22,
            });
          }

          // Obsidian-gold studio floor rail
          const groundY = H - 18;
          ctx.fillStyle = '#0D121B';
          ctx.fillRect(0, groundY, W, 18);
          ctx.fillStyle = '#E8C67A';
          ctx.fillRect(0, groundY, W, 2);

          // 3 Animated Pixel-Art Painters (Solaris Gold, Spectro Cyan, Crimson accent caps!)
          const leadX = Math.max(44, Math.min(W - 96, edgeX - 48));
          const bobLead = Math.round(Math.abs(Math.sin(phase)) * -2);
          const bobMid = Math.round(Math.abs(Math.sin(phase + 1.4)) * -2);
          const bobTail = Math.round(Math.abs(Math.sin(phase + 2.8)) * -2);

          drawPixelPainter(
            ctx,
            Math.max(24, leadX - 108),
            groundY,
            '#7EE8FA',
            '#2B4B6F',
            bobTail,
            phase + 2.2,
            false,
            activeColor,
            isTurbo
          );
          drawPixelPainter(
            ctx,
            Math.max(66, leadX - 52),
            groundY,
            '#E8C67A',
            '#1D6F5A',
            bobMid,
            phase + 1.1,
            true,
            WORLD_PALETTE[Math.max(0, activeColorIdx - 1)] ?? '#3CF4BC',
            isTurbo
          );
          drawPixelPainter(
            ctx,
            leadX,
            groundY,
            '#FF4655',
            '#3B5BFF',
            bobLead,
            phase,
            true,
            activeColor,
            isTurbo
          );

          // Luminous Stellar Pixel Rain at 99% ("Watching Paint Dry")
          if (raindropsRef.current.length > 0) {
            ctx.fillStyle = '#25324A';
            ctx.fillRect(W - 184, 6, 72, 16);
            ctx.fillRect(W - 170, 0, 44, 10);
            ctx.fillRect(W - 98, 10, 58, 14);

            for (const drop of raindropsRef.current) {
              drop.y += drop.speed * dt;
              drop.x -= 28 * dt;
              if (drop.y > H) {
                drop.y = 14;
                drop.x = Math.random() * W;
              }
              ctx.fillStyle = drop.color;
              ctx.fillRect(Math.round(drop.x), Math.round(drop.y), 3, Math.round(drop.len));
            }
          }

          // Update & draw glowing ASMR paint splatter particles
          const nextParticles: PaintParticle[] = [];
          for (const p of particlesRef.current) {
            p.life += 1;
            if (p.life >= p.maxLife) continue;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.24;
            ctx.globalAlpha = 1 - p.life / p.maxLife;
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
            nextParticles.push(p);
          }
          ctx.globalAlpha = 1;
          particlesRef.current = nextParticles;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [exitCurtain, reducedMotion, onComplete]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!holdingRef.current) {
          soundEngine.playAsmrPaintPop(true);
        }
        holdingRef.current = true;
        setHolding(true);
      } else if (e.key === 'Escape') {
        exitCurtain();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        holdingRef.current = false;
        setHolding(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [exitCurtain]);

  if (reducedMotion) return null;

  const handleInteractiveDown = (e: React.PointerEvent<HTMLDivElement>) => {
    holdingRef.current = true;
    setHolding(true);
    setClickCount((c) => c + 1);
    soundEngine.unlock();
    soundEngine.playAsmrPaintPop(true);

    if (progressRef.current < 99) {
      progressRef.current = Math.min(99, progressRef.current + 3.5);
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const cx =
        e.clientX >= rect.left && e.clientX <= rect.right
          ? ((e.clientX - rect.left) / rect.width) * canvas.width
          : (progressRef.current / 100) * (canvas.width - 48) + 24;
      const cy =
        e.clientY >= rect.top && e.clientY <= rect.bottom
          ? ((e.clientY - rect.top) / rect.height) * canvas.height
          : 90;
      spawnSplatter(cx, cy, 18);
    }
  };

  const handleInteractiveUp = () => {
    holdingRef.current = false;
    setHolding(false);
  };

  const activeWorldIdx = Math.min(GAMES.length - 1, Math.floor((progress / 100) * GAMES.length));
  const paintingWorld = GAMES[activeWorldIdx] ?? GAMES[0];

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      data-primer-canvas="true"
      data-cursor="hold"
      onPointerDown={handleInteractiveDown}
      onPointerUp={handleInteractiveUp}
      onPointerCancel={handleInteractiveUp}
      onPointerLeave={handleInteractiveUp}
      className="fixed inset-0 z-[130] overflow-hidden select-none bg-[#070A0F] text-[#F4EFE6]"
    >
      {/* Subtle Wuthering Waves 5-Star Tacet Mark SVG Watermark so Preloader melts into World 01 */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        fill="none"
      >
        <circle cx="720" cy="450" r="370" stroke="#E8C67A" strokeOpacity="0.16" strokeWidth="1.2" strokeDasharray="6 10" />
        <path
          d="M120 450 L540 450 L585 370 L635 450 L680 315 L720 450 L760 315 L805 450 L855 370 L900 450 L1320 450"
          stroke="#E8C67A"
          strokeOpacity="0.22"
          strokeWidth="1.6"
        />
      </svg>

      {/* 5-Strip Solaris Obsidian & Gold Mural Curtain Exit */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 flex">
        {EXIT_STRIP_COLORS.map((col, idx) => (
          <div
            key={`${col}-${idx}`}
            ref={(el) => {
              stripRefs.current[idx] = el;
            }}
            className="h-full flex-1 will-change-transform"
            style={{ backgroundColor: col, transform: 'scaleY(0)' }}
          />
        ))}
      </div>

      {/* Main Solaris-Harmonized Scrolltide Primer Stage */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex h-full max-w-[1060px] flex-col justify-between px-5 py-6 sm:px-10 sm:py-8"
      >
        {/* Top Masthead */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rotate-45 bg-[#E8C67A]" />
            <span className="font-brand text-base sm:text-lg font-extrabold tracking-[0.16em] text-[#F4EFE6]">
              KAZUCRIVE
            </span>
            <span className="hidden sm:inline font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#7EE8FA]">
              / SOLARIS PRIMER CREW
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                toggleSoundEnabled();
              }}
              aria-pressed={soundEnabled}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E8C67A]/60 bg-[#0D121B] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#E8C67A] uppercase transition-transform active:scale-95"
            >
              {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
              <span>{soundEnabled ? 'ASMR SFX ON' : 'SFX OFF'}</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playAsmrClick(1.1);
                exitCurtain();
              }}
              className="inline-flex min-h-[44px] items-center rounded-md border border-[#3C4A63] bg-[#0D121B] px-4 font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#F4EFE6] uppercase transition-colors hover:border-[#E8C67A] hover:text-[#E8C67A]"
            >
              SKIP →
            </button>
          </div>
        </div>

        {/* Center Solaris-III Monumental Title + Live Pixel-Art Paint Crew Canvas */}
        <div className="my-auto space-y-5 py-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-pixel text-sm sm:text-base font-bold tracking-[0.06em] text-[#7EE8FA] uppercase">
                RESONANCE COAT 01 // PAINTING SLOT {paintingWorld.slotNumber}: {paintingWorld.shortTitle.toUpperCase()}
              </p>
              <h1
                className="font-bold leading-[0.96] tracking-[0.02em] text-[#F4EFE6]"
                style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(2.1rem, 5vw, 3.8rem)' }}
              >
                PRIMING <span className="text-[#E8C67A]">SOLARIS-III</span> &amp; 13 WORLDS
              </h1>
            </div>

            <div
              className="rounded-md border px-3.5 py-2 font-mono-tech text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase"
              style={{
                backgroundColor: raining ? 'rgba(126,232,250,0.14)' : holding ? 'rgba(232,198,122,0.18)' : '#0D121B',
                borderColor: raining ? '#7EE8FA' : holding ? '#E8C67A' : 'rgba(232,198,122,0.34)',
                color: raining ? '#7EE8FA' : '#E8C67A',
              }}
            >
              {raining
                ? '99% · WATCHING PAINT DRY (STELLAR RAIN!)'
                : holding
                  ? '5X TURBO PAINT CREW ACTIVE!'
                  : `CLICK = ASMR RESONANCE POP (${clickCount})`}
            </div>
          </div>

          {/* Crisp Framed Solaris-III Obsidian Pixel-Art Canvas Stage */}
          <div
            className="overflow-hidden rounded-2xl border border-[#E8C67A]/55 bg-[#0D121B] p-3 sm:p-4"
            style={{ boxShadow: '0 18px 44px rgba(0, 0, 0, 0.58)' }}
          >
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="font-pixel text-xs sm:text-sm font-bold text-[#E8C67A]">
                CREW: 3 PIXEL PAINTERS · CLICK WALL FOR ASMR SPLATS · HOLD TO HURRY
              </span>
              <span className="rounded-sm border border-[#7EE8FA]/50 bg-[#0A1824] px-2.5 py-1 font-pixel text-[11px] font-bold text-[#7EE8FA]">
                13 PALETTES · {ALL_CHARACTERS.length} OFFICIAL PNGs
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={860}
              height={230}
              className="block w-full h-[178px] sm:h-[228px] rounded-lg border border-[#E8C67A]/30"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        </div>

        {/* Bottom Giant Solaris Counter + Tactile Champagne Gold Hold-to-Rush Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8C67A]/28 pt-4">
          <div className="flex items-baseline gap-2.5">
            <span
              className="font-bold leading-[0.88] tracking-[-0.02em] text-[#F4EFE6] tabular-nums"
              style={{ fontFamily: "'Cinzel', serif", fontSize: 'clamp(3rem, 7.6vw, 5.4rem)' }}
            >
              {String(progress).padStart(2, '0')}%
            </span>
            <span className="font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#7EE8FA] uppercase">
              {raining ? 'STELLAR RAIN' : holding ? 'TURBO RESONANCE' : 'SOLARIS SYNC'}
            </span>
          </div>

          <button
            type="button"
            aria-label="Click and hold to rush pixel paint crew"
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full border border-[#F5E0A8] bg-[#E8C67A] px-7 font-brand text-xs sm:text-sm font-extrabold tracking-[0.12em] text-[#070A0F] uppercase transition-transform duration-150"
            style={{
              transform: holding ? 'scale(0.94) translateY(2px)' : 'scale(1)',
              boxShadow: holding ? '0 0 24px rgba(126, 232, 250, 0.45)' : '0 8px 24px rgba(232, 198, 122, 0.28)',
            }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: holding ? '#070A0F' : '#142636' }}
            />
            <span>{holding ? 'RUSHING 5X...' : 'CLICK & HOLD TO RUSH'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
