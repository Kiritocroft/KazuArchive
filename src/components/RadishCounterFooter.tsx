import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, Gamepad2, Play, RotateCcw, Shuffle, Trophy, Zap } from 'lucide-react';
import { GAMES, getHeroStageCast } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type MinigameEngine = 'timing-ring' | 'aim-flick' | 'breach-matrix' | 'coin-clash' | 'precision-meter' | 'obby-runner';

interface WorldMinigameConfig {
  engine: MinigameEngine;
  title: string;
  subtitle: string;
  actionLabel: string;
  hitLabel: string;
  missLabel: string;
  unitLabel: string;
  accent: string;
  secondary: string;
  isPenalty?: boolean;
}

const WORLD_MINIGAMES: Record<string, WorldMinigameConfig> = {
  'wuthering-waves': {
    engine: 'timing-ring',
    title: 'Solaris Perfect Parry Arena',
    subtitle: 'Tap the arena or press SPACE right as the resonance ring enters the gold window.',
    actionLabel: 'STRIKE PARRY',
    hitLabel: 'PERFECT PARRY!',
    missLabel: 'OFF-BEAT',
    unitLabel: 'RESONANCE',
    accent: '#E8C67A',
    secondary: '#7EE8FA',
  },
  'cyberpunk-2077': {
    engine: 'breach-matrix',
    title: 'Breach Protocol · Daemon Hack',
    subtitle: 'Click the highlighted target hex bytes in sequence before the 20s ICE timer expires.',
    actionLabel: 'JACK IN',
    hitLabel: 'DAEMON UPLOADED!',
    missLabel: 'ICE BLOCKED',
    unitLabel: 'BYTES',
    accent: '#FCEE0A',
    secondary: '#FF2A6D',
  },
  'elden-ring': {
    engine: 'timing-ring',
    title: 'Site of Grace · Ember Dodge',
    subtitle: 'Time your roll right inside the golden rune ring to chain Grace counters.',
    actionLabel: 'DODGE ROLL',
    hitLabel: 'GRACE DODGE!',
    missLabel: 'STAGGERED',
    unitLabel: 'RUNES',
    accent: '#DDB560',
    secondary: '#F59E0B',
  },
  'a-space-for-the-unbound': {
    engine: 'aim-flick',
    title: 'Spacedive · Red Book Memories',
    subtitle: 'Catch the glowing 1999 twilight memory stars before they drift past the horizon.',
    actionLabel: 'START SPACEDIVE',
    hitLabel: 'MEMORY SAVED!',
    missLabel: 'FADED',
    unitLabel: 'MEMORIES',
    accent: '#E2624A',
    secondary: '#F5C469',
  },
  'honkai-star-rail': {
    engine: 'precision-meter',
    title: 'Astral Warp · Weakness Break',
    subtitle: 'Strike inside the golden Toughness zone to trigger 0 AV Weakness Break chains.',
    actionLabel: 'UNLEASH ULT',
    hitLabel: 'WEAKNESS BREAK!',
    missLabel: 'RESISTED',
    unitLabel: 'BREAK DMG',
    accent: '#A288FF',
    secondary: '#E8C67A',
  },
  valorant: {
    engine: 'aim-flick',
    title: 'The Range · Aim Lab Flick',
    subtitle: 'Snap-click tactical target orbs as fast as possible to chain Headshot streaks.',
    actionLabel: 'START RANGE',
    hitLabel: 'HEADSHOT!',
    missLabel: 'WHIFF',
    unitLabel: 'KILLS',
    accent: '#FF4655',
    secondary: '#38BDF8',
  },
  'limbus-company': {
    engine: 'coin-clash',
    title: 'Sinner Clash · Golden Coin Flip',
    subtitle: 'Tap every glowing golden Heads coin to overwhelm the enemy clash power.',
    actionLabel: 'BEGIN CLASH',
    hitLabel: 'DOMINATING!',
    missLabel: 'STRUGGLING',
    unitLabel: 'CLASH PWR',
    accent: '#F5B82E',
    secondary: '#E03131',
  },
  'monster-hunter-rise': {
    engine: 'aim-flick',
    title: 'Kamura · Wirebug Silkbind',
    subtitle: 'Catch dashing Wirebugs across the shrine sky to chain aerial Silkbind combos.',
    actionLabel: 'LAUNCH HUNT',
    hitLabel: 'SILKBIND LATCH!',
    missLabel: 'ESCAPED',
    unitLabel: 'WIREBUGS',
    accent: '#2DD4BF',
    secondary: '#F97316',
  },
  'zenless-zone-zero': {
    engine: 'timing-ring',
    title: 'Hollow Zero · 3000 dB Chain Beat',
    subtitle: 'Hit SPACE or click right on the acid-lime decibel pulse to push 3000 dB Overdrive.',
    actionLabel: 'DROP BEAT',
    hitLabel: '3000 dB PERFECT!',
    missLabel: 'STATIC',
    unitLabel: 'DECIBELS',
    accent: '#C8FF00',
    secondary: '#FF5A1F',
  },
  'ff7-remake': {
    engine: 'precision-meter',
    title: 'Midgar ATB · Limit Break',
    subtitle: 'Stop the Mako ATB needle inside the Emerald Materia window to fire Cross-Slash.',
    actionLabel: 'LIMIT BREAK',
    hitLabel: 'CROSS-SLASH!',
    missLabel: 'GUARDED',
    unitLabel: 'ATB CHARGE',
    accent: '#3CF4BC',
    secondary: '#38BDF8',
  },
  warframe: {
    engine: 'aim-flick',
    title: 'Redline · Orokin Void Blitz',
    subtitle: 'Blitz-tap blinking Void nodes at maximum velocity to charge Redline 100%.',
    actionLabel: 'ENGAGE REDLINE',
    hitLabel: 'VOID CLEARED!',
    missLabel: 'MISSED',
    unitLabel: 'VELOCITY',
    accent: '#5CE1E6',
    secondary: '#E8C67A',
  },
  fc26: {
    engine: 'precision-meter',
    title: "90+2' Penalty Shootout",
    subtitle: 'Time your strike past the moving keeper to smash top-bins stoppage-time goals.',
    actionLabel: 'SHOOT NOW',
    hitLabel: "90+2' GOAL!!",
    missLabel: 'KEEPER SAVED!',
    unitLabel: 'GOALS',
    accent: '#B5FF00',
    secondary: '#38BDF8',
    isPenalty: true,
  },
  roblox: {
    engine: 'obby-runner',
    title: 'Studio Obby · Jump Dash',
    subtitle: 'Tap the arena or press SPACE to leap over neon Kill-Bricks and grab golden Studs.',
    actionLabel: 'JUMP [SPACE]',
    hitLabel: '+50 STUDS!',
    missLabel: 'OOF! RESET',
    unitLabel: 'STUDS',
    accent: '#38BDF8',
    secondary: '#FACC15',
  },
};

const HEX_CODES = ['1C', '55', 'E9', 'BD', '7A', 'FF'];
const LETTERS = 'KAZUCRIVE'.split('');
const PENTATONIC_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
const ROUND_SECONDS = 20;

interface AimTarget {
  id: number;
  x: number;
  y: number;
  size: number;
  createdAt: number;
}

interface ClashCoin {
  id: number;
  heads: boolean;
  cleared: boolean;
}

function loadBestScores(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem('kazucrive_minigame_best');
    if (raw) return JSON.parse(raw) as Record<string, number>;
  } catch {
    // Ignore storage error
  }
  return {};
}

function saveBestScore(slug: string, score: number): Record<string, number> {
  const prev = loadBestScores();
  if ((prev[slug] ?? 0) >= score) return prev;
  const next = { ...prev, [slug]: score };
  try {
    localStorage.setItem('kazucrive_minigame_best', JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
  return next;
}

function makeHexGrid(): { cells: string[]; targetSeq: string[] } {
  const cells: string[] = [];
  for (let i = 0; i < 16; i += 1) {
    cells.push(HEX_CODES[Math.floor(Math.random() * HEX_CODES.length)]);
  }
  const pickedIndices: number[] = [];
  while (pickedIndices.length < 3) {
    const idx = Math.floor(Math.random() * 16);
    if (!pickedIndices.includes(idx)) pickedIndices.push(idx);
  }
  const targetSeq = pickedIndices.map((idx) => cells[idx]);
  return { cells, targetSeq };
}

function makeClashCoins(): ClashCoin[] {
  const arr: ClashCoin[] = [];
  let headsCount = 0;
  for (let i = 0; i < 4; i += 1) {
    const heads = Math.random() > 0.35;
    if (heads) headsCount += 1;
    arr.push({ id: i, heads, cleared: false });
  }
  if (headsCount === 0) arr[Math.floor(Math.random() * 4)].heads = true;
  return arr;
}

function makeAimTargets(seedOffset = 0): AimTarget[] {
  const slots = [
    { x: 22 + Math.random() * 18, y: 26 + Math.random() * 46 },
    { x: 46 + Math.random() * 16, y: 22 + Math.random() * 52 },
    { x: 70 + Math.random() * 18, y: 26 + Math.random() * 46 },
  ];
  return slots.map((pos, idx) => ({
    id: Date.now() + seedOffset + idx,
    x: pos.x,
    y: pos.y,
    size: 50,
    createdAt: performance.now(),
  }));
}

export function RadishCounterFooter() {
  const {
    activeGame,
    customPngMap,
    motionPaused,
    stepActiveGame,
    replayPreloader,
    visitedSlugs,
  } = useArchive();
  const reducedMotion = useReducedMotion();

  const footerRef = useRef<HTMLElement | null>(null);
  const companionRef = useRef<HTMLDivElement | null>(null);
  const obbyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const config = WORLD_MINIGAMES[activeGame.slug] ?? WORLD_MINIGAMES['wuthering-waves'];
  const stageCast = useMemo(() => getHeroStageCast(activeGame), [activeGame]);
  const companionChar = stageCast[0] ?? activeGame.characters[0];
  const companionSrc = customPngMap[companionChar.id] ?? companionChar.pngPath;

  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [bestScores, setBestScores] = useState<Record<string, number>>(loadBestScores);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'hit' | 'miss' | 'info' }>({
    text: 'READY TO PLAY',
    tone: 'info',
  });
  const [reactionMs, setReactionMs] = useState<number | null>(null);

  // Engine 1: Timing Ring (0..1 shrinking radius)
  const [ringScale, setRingScale] = useState<number>(0.85);
  const ringScaleRef = useRef<number>(0.85);

  // Engine 2: Aim Flick targets
  const [targets, setTargets] = useState<AimTarget[]>(() => makeAimTargets());

  // Engine 3: Breach Matrix
  const [breach, setBreach] = useState<{ cells: string[]; targetSeq: string[]; step: number }>(() => {
    const init = makeHexGrid();
    return { ...init, step: 0 };
  });

  // Engine 4: Limbus Coin Clash
  const [coins, setCoins] = useState<ClashCoin[]>(() => makeClashCoins());

  // Engine 5: Precision Meter + Penalty Keeper
  const [needlePos, setNeedlePos] = useState<number>(50);
  const [keeperPos, setKeeperPos] = useState<number>(50);
  const needleRef = useRef<number>(50);
  const keeperRef = useRef<number>(50);

  // Engine 6: Roblox Obby Runner physics state
  const obbyRef = useRef({
    playerY: 0,
    vy: 0,
    speed: 4.4,
    obstacles: [{ x: 460, w: 28, h: 30 }],
    studs: [{ x: 320, y: 54, taken: false }],
    distance: 0,
  });

  const comboRef = useRef(0);
  useEffect(() => {
    comboRef.current = combo;
  }, [combo]);

  // Reset minigame cleanly whenever the user switches to a different game world
  useEffect(() => {
    setPhase('idle');
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setCombo(0);
    setReactionMs(null);
    setFeedback({ text: `${config.title.toUpperCase()} READY`, tone: 'info' });
    ringScaleRef.current = 0.85;
    setRingScale(0.85);
    setTargets(makeAimTargets());
    setBreach({ ...makeHexGrid(), step: 0 });
    setCoins(makeClashCoins());
    obbyRef.current = {
      playerY: 0,
      vy: 0,
      speed: 4.4,
      obstacles: [{ x: 420, w: 26, h: 30 }],
      studs: [{ x: 290, y: 54, taken: false }],
      distance: 0,
    };
  }, [activeGame.slug, config.title]);

  // Scroll entrance reveal into footer
  useGSAP(
    () => {
      if (!footerRef.current || reducedMotion || motionPaused) return;
      const revealEls = footerRef.current.querySelectorAll('.minigame-reveal');
      gsap.fromTo(
        revealEls,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );
    },
    { scope: footerRef, dependencies: [reducedMotion, motionPaused] }
  );

  const pulseCompanion = useCallback(
    (big = false) => {
      if (!companionRef.current || reducedMotion || motionPaused) return;
      gsap.fromTo(
        companionRef.current,
        { y: 0, scale: 1 },
        {
          y: big ? -18 : -10,
          scale: big ? 1.06 : 1.03,
          duration: 0.16,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
          overwrite: 'auto',
        }
      );
    },
    [reducedMotion, motionPaused]
  );

  const registerScore = useCallback(
    (points: number, label: string, playChime = true) => {
      setCombo((c) => {
        const nextCombo = c + 1;
        const mult = Math.min(3, 1 + Math.floor(nextCombo / 4) * 0.5);
        const gained = Math.round(points * mult);
        setScore((s) => {
          const nextScore = s + gained;
          setBestScores(saveBestScore(activeGame.slug, nextScore));
          return nextScore;
        });
        setFeedback({ text: `${label} +${gained}`, tone: 'hit' });
        if (playChime) {
          const note = PENTATONIC_NOTES[nextCombo % PENTATONIC_NOTES.length];
          soundEngine.playHop(note);
        }
        return nextCombo;
      });
      pulseCompanion(true);
    },
    [activeGame.slug, pulseCompanion]
  );

  const registerMiss = useCallback((label: string) => {
    setCombo(0);
    setFeedback({ text: label, tone: 'miss' });
    soundEngine.playAsmrClick(0.68);
  }, []);

  const startRound = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playAsmrPaintPop(true);
    setPhase('playing');
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setCombo(0);
    setReactionMs(null);
    setFeedback({ text: 'LIVE · GO!', tone: 'info' });
    ringScaleRef.current = 1;
    setRingScale(1);
    setTargets(makeAimTargets());
    setBreach({ ...makeHexGrid(), step: 0 });
    setCoins(makeClashCoins());
    obbyRef.current = {
      playerY: 0,
      vy: 0,
      speed: 4.4,
      obstacles: [{ x: 420, w: 26, h: 30 }],
      studs: [{ x: 280, y: 54, taken: false }],
      distance: 0,
    };
  }, []);

  // Round countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const started = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = (performance.now() - started) / 1000;
      const rem = Math.max(0, ROUND_SECONDS - elapsed);
      setTimeLeft(rem);
      if (rem <= 0) {
        window.clearInterval(interval);
        setPhase('done');
        soundEngine.playShutterTransition(activeGame.soundProfile);
      }
    }, 80);
    return () => window.clearInterval(interval);
  }, [phase, activeGame.soundProfile]);

  // Engine 1 & Engine 5 continuous animation loop (scales gently under prefers-reduced-motion)
  useEffect(() => {
    if (phase !== 'playing') return;
    if (config.engine !== 'timing-ring' && config.engine !== 'precision-meter') return;
    const prefersReduced =
      reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motionFactor = prefersReduced ? 0.55 : 1;

    let rafId = 0;
    let lastTs = performance.now();
    let dir = 1;
    let keeperDir = -1;

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000) * motionFactor;
      lastTs = ts;
      const speedBoost = 1 + Math.min(0.85, comboRef.current * 0.055);

      if (config.engine === 'timing-ring') {
        let next = ringScaleRef.current - dt * 0.68 * speedBoost;
        if (next <= 0.14) {
          next = 1.0;
        }
        ringScaleRef.current = next;
        setRingScale(next);
      } else if (config.engine === 'precision-meter') {
        let nextNeedle = needleRef.current + dir * dt * 108 * speedBoost;
        if (nextNeedle >= 96) {
          nextNeedle = 96;
          dir = -1;
        } else if (nextNeedle <= 4) {
          nextNeedle = 4;
          dir = 1;
        }
        needleRef.current = nextNeedle;
        setNeedlePos(nextNeedle);

        if (config.isPenalty) {
          let nextKeeper = keeperRef.current + keeperDir * dt * 54;
          if (nextKeeper >= 80) {
            nextKeeper = 80;
            keeperDir = -1;
          } else if (nextKeeper <= 20) {
            nextKeeper = 20;
            keeperDir = 1;
          }
          keeperRef.current = nextKeeper;
          setKeeperPos(nextKeeper);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, config.engine, config.isPenalty]);

  // Engine 6: Roblox Obby Canvas 60fps runner loop
  useEffect(() => {
    if (config.engine !== 'obby-runner') return;
    const canvas = obbyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 640;
    const height = 210;
    const groundY = 166;
    const playerX = 96;
    const playerSize = 30;

    const draw = () => {
      const st = obbyRef.current;

      if (phase === 'playing') {
        st.vy += 0.62;
        st.playerY += st.vy;
        if (st.playerY > 0) {
          st.playerY = 0;
          st.vy = 0;
        }
        st.speed = Math.min(7.4, 4.5 + comboRef.current * 0.14);

        st.obstacles.forEach((ob) => {
          ob.x -= st.speed;
          if (ob.x + ob.w < -10) {
            ob.x = width + 80 + Math.random() * 140;
            ob.h = 26 + Math.floor(Math.random() * 14);
            registerScore(40, 'CLEAR BRICK!', false);
          }
          // Collision test
          const px1 = playerX + 4;
          const px2 = playerX + playerSize - 4;
          const pyBottom = groundY + st.playerY;
          if (px2 > ob.x && px1 < ob.x + ob.w && pyBottom > groundY - ob.h + 4) {
            ob.x = width + 180;
            registerMiss(config.missLabel);
          }
        });

        st.studs.forEach((stud) => {
          stud.x -= st.speed;
          if (stud.x < -20) {
            stud.x = width + 110 + Math.random() * 180;
            stud.y = 48 + Math.random() * 44;
            stud.taken = false;
          }
          if (!stud.taken) {
            const pCenterX = playerX + playerSize / 2;
            const pCenterY = groundY + st.playerY - playerSize / 2;
            const studY = groundY - stud.y;
            if (Math.hypot(pCenterX - stud.x, pCenterY - studY) < 28) {
              stud.taken = true;
              registerScore(60, config.hitLabel, true);
            }
          }
        });
      }

      // Render crisp Roblox Studio Obby sky, stud baseplate, runner, kill-bricks, and golden studs
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#09111E';
      ctx.fillRect(0, 0, width, height);

      // Subtle Studio grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, groundY);
        ctx.stroke();
      }

      // Ground Baseplate with studs
      ctx.fillStyle = '#152238';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.fillStyle = '#0074FF';
      ctx.fillRect(0, groundY, width, 3);
      for (let sx = 12; sx < width; sx += 28) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fillRect(sx, groundY + 8, 12, 4);
      }

      // Neon red Kill-Bricks
      st.obstacles.forEach((ob) => {
        ctx.fillStyle = '#FF3B4E';
        ctx.fillRect(ob.x, groundY - ob.h, ob.w, ob.h);
        ctx.strokeStyle = '#FFD1D6';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ob.x + 1, groundY - ob.h + 1, ob.w - 2, ob.h - 2);
      });

      // Golden Collectible Studs
      st.studs.forEach((stud) => {
        if (stud.taken) return;
        const sy = groundY - stud.y;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(stud.x, sy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Blocky R15 Runner Avatar
      const py = groundY + st.playerY - playerSize;
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(playerX, py, playerSize, playerSize);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(playerX + 6, py - 14, 18, 14);
      ctx.fillStyle = '#09111E';
      ctx.fillRect(playerX + 12, py - 10, 3, 3);
      ctx.fillRect(playerX + 18, py - 10, 3, 3);

      if (phase === 'playing') {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [config.engine, config.hitLabel, config.missLabel, phase, registerMiss, registerScore]);

  // Unified primary trigger action (SPACE key or Strike/Jump button)
  const triggerPrimaryAction = useCallback(() => {
    if (phase !== 'playing') {
      startRound();
      return;
    }

    if (config.engine === 'timing-ring') {
      const r = ringScaleRef.current;
      if (r >= 0.28 && r <= 0.44) {
        registerScore(140, config.hitLabel);
        ringScaleRef.current = 1.0;
        setRingScale(1.0);
      } else if (r >= 0.2 && r <= 0.56) {
        registerScore(75, 'GOOD TIMING!');
        ringScaleRef.current = 1.0;
        setRingScale(1.0);
      } else {
        registerMiss(config.missLabel);
      }
      return;
    }

    if (config.engine === 'precision-meter') {
      const pos = needleRef.current;
      if (config.isPenalty) {
        const keeperDist = Math.abs(pos - keeperRef.current);
        if (keeperDist < 13) {
          registerMiss(config.missLabel);
        } else if (pos <= 24 || pos >= 76) {
          registerScore(180, config.hitLabel);
        } else {
          registerScore(110, 'CLINICAL FINISH!');
        }
      } else if (pos >= 41 && pos <= 59) {
        registerScore(150, config.hitLabel);
      } else if (pos >= 32 && pos <= 68) {
        registerScore(80, 'SOLID HIT!');
      } else {
        registerMiss(config.missLabel);
      }
      return;
    }

    if (config.engine === 'obby-runner') {
      if (obbyRef.current.playerY >= -2) {
        obbyRef.current.vy = -12.2;
        soundEngine.playHop(520);
      }
    }
  }, [
    config.engine,
    config.hitLabel,
    config.isPenalty,
    config.missLabel,
    phase,
    registerMiss,
    registerScore,
    startRound,
  ]);

  // Keyboard SPACE shortcut when playing inside footer
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerPrimaryAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, triggerPrimaryAction]);

  const handleAimHit = (target: AimTarget) => {
    if (phase !== 'playing') {
      startRound();
      return;
    }
    const ms = Math.round(performance.now() - target.createdAt);
    setReactionMs(ms);
    registerScore(ms < 650 ? 140 : 100, config.hitLabel);
    setTargets((prev) =>
      prev.map((item) =>
        item.id === target.id
          ? {
              id: Date.now() + Math.floor(Math.random() * 1000),
              x: 14 + Math.random() * 72,
              y: 18 + Math.random() * 62,
              size: 48,
              createdAt: performance.now(),
            }
          : item
      )
    );
  };

  const handleBreachCell = (code: string) => {
    if (phase !== 'playing') {
      startRound();
      return;
    }
    const expected = breach.targetSeq[breach.step];
    if (code === expected) {
      if (breach.step + 1 >= breach.targetSeq.length) {
        registerScore(200, config.hitLabel);
        setBreach({ ...makeHexGrid(), step: 0 });
      } else {
        soundEngine.playAsmrPaintPop(false);
        setBreach((prev) => ({ ...prev, step: prev.step + 1 }));
        setFeedback({ text: `BYTE ${code} MATCHED (${breach.step + 1}/3)`, tone: 'hit' });
      }
    } else {
      registerMiss(`${config.missLabel} · NEED ${expected}`);
    }
  };

  const handleCoinTap = (coin: ClashCoin) => {
    if (phase !== 'playing') {
      startRound();
      return;
    }
    if (coin.cleared) return;
    if (coin.heads) {
      const nextCoins = coins.map((c) => (c.id === coin.id ? { ...c, cleared: true } : c));
      const remainingHeads = nextCoins.filter((c) => c.heads && !c.cleared).length;
      if (remainingHeads === 0) {
        registerScore(180, config.hitLabel);
        setCoins(makeClashCoins());
      } else {
        setCoins(nextCoins);
        registerScore(65, 'HEADS FLIP!');
      }
    } else {
      registerMiss('TAILS · CLASH LOST');
      setCoins(makeClashCoins());
    }
  };

  const bestForWorld = bestScores[activeGame.slug] ?? 0;

  return (
    <footer
      id="radish-footer"
      ref={footerRef}
      aria-label="Theme-adaptive interactive game arcade footer"
      className="relative overflow-hidden border-t pt-12 sm:pt-16 pb-10 surface-transition"
      style={{
        backgroundColor: '#070A0F',
        borderColor: 'var(--border-hairline)',
        color: '#F4EFE6',
      }}
    >
      <div className="mx-auto max-w-[90rem] px-4 sm:px-10 lg:px-14 lg:pr-24">
        {/* Top Minigame Arcade Header */}
        <div className="minigame-reveal mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="h-2 w-2 rotate-45" style={{ backgroundColor: config.accent }} />
              <p
                className="font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase"
                style={{ color: config.accent }}
              >
                04 / THEME MINIGAME · {activeGame.title.toUpperCase()}
              </p>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono-tech text-[10px] font-bold tracking-[0.12em] uppercase whitespace-nowrap"
                style={{
                  borderColor: combo > 0 ? '#3CF4BC' : '#2A354D',
                  backgroundColor: combo > 0 ? 'rgba(60, 244, 188, 0.14)' : '#101521',
                  color: combo > 0 ? '#3CF4BC' : '#93A0B5',
                }}
              >
                <Trophy size={11} aria-hidden="true" />
                <span>
                  SCORE {String(score).padStart(4, '0')} · x{combo} · BEST {String(bestForWorld).padStart(4, '0')}
                </span>
              </span>
            </div>
            <h2
              className="font-brand font-extrabold tracking-[-0.02em] leading-[1.08] text-[#FAF7F0]"
              style={{ fontSize: 'clamp(1.45rem, 2.8vw, 2.15rem)' }}
            >
              {config.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#B8C0D0] max-w-[64ch]">{config.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-cursor="switch"
              onClick={() => stepActiveGame(1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#34415A] bg-[#131926] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#E8C67A] uppercase transition-colors hover:border-[#E8C67A]"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>TRY NEXT GAME</span>
            </button>
            <button
              type="button"
              onClick={replayPreloader}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#34415A] bg-[#131926] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#E5E9F2] uppercase transition-colors hover:border-[#7EE8FA]"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>REPLAY PRIMER</span>
            </button>
            <a
              href="#stage"
              data-cursor="open"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#E8C67A] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#070A0F] uppercase no-underline transition-[filter,transform] hover:brightness-105"
            >
              <span>TOP</span>
              <ArrowUp size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Playable Theme Arcade Stage + Companion Cutout Pedestal (PairDraw B9!) */}
        <div className="minigame-reveal rounded-2xl border border-[#253047] bg-[#0C111C] p-3.5 sm:p-5 select-none">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Interactive Playable Arena (Left / Main) */}
            <div className="relative flex min-h-[320px] sm:min-h-[355px] flex-col justify-between overflow-hidden rounded-xl border border-[#222E44] bg-[#080C15] p-4 sm:p-5 md:col-span-8 lg:col-span-9">
              {/* Arena Top Status HUD */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] font-bold uppercase">
                <div className="flex items-center gap-2">
                  <Gamepad2 size={14} style={{ color: config.accent }} aria-hidden="true" />
                  <span style={{ color: config.secondary }}>
                    {config.unitLabel} · {activeGame.shortTitle}
                  </span>
                  {reactionMs !== null && config.engine === 'aim-flick' && (
                    <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-[#E5E9F2]">
                      {reactionMs}ms
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span
                    aria-live="polite"
                    style={{
                      color:
                        feedback.tone === 'hit'
                          ? '#3CF4BC'
                          : feedback.tone === 'miss'
                            ? '#FF6B7B'
                            : config.accent,
                    }}
                  >
                    {feedback.text}
                  </span>
                  <span
                    className="rounded border px-2.5 py-0.5 tabular-nums"
                    style={{
                      borderColor: timeLeft <= 5 && phase === 'playing' ? '#FF4655' : '#2C3A54',
                      color: timeLeft <= 5 && phase === 'playing' ? '#FF6B7B' : '#FAF7F0',
                    }}
                  >
                    {timeLeft.toFixed(1)}s
                  </span>
                </div>
              </div>

              {/* ENGINE 1: TIMING RING (WuWa / Elden Ring / ZZZ) */}
              {config.engine === 'timing-ring' && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={triggerPrimaryAction}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerPrimaryAction();
                    }
                  }}
                  aria-label={`${config.title}: click or press space to strike`}
                  className="relative my-3 flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-white/5 bg-[#0A101C]/60 min-h-[200px]"
                >
                  {/* Target sweet-spot ring */}
                  <div
                    className="pointer-events-none absolute h-32 w-32 rounded-full border-2 border-dashed"
                    style={{ borderColor: config.accent, opacity: 0.72 }}
                  />
                  {/* Shrinking active timing ring */}
                  <div
                    className="pointer-events-none absolute h-56 w-56 rounded-full border-[3px] will-change-transform"
                    style={{
                      borderColor:
                        ringScale >= 0.28 && ringScale <= 0.44 ? '#3CF4BC' : config.secondary,
                      transform: `scale(${ringScale.toFixed(3)})`,
                    }}
                  />
                  {/* Core Parry Button Visual */}
                  <div
                    className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full font-brand text-xs font-extrabold tracking-[0.12em] uppercase shadow-xl"
                    style={{ backgroundColor: config.accent, color: '#070A0F' }}
                  >
                    {phase === 'playing' ? 'HIT!' : 'PLAY'}
                  </div>
                </div>
              )}

              {/* ENGINE 2: AIM FLICK (VALORANT / Unbound / MH Rise / Warframe) */}
              {config.engine === 'aim-flick' && (
                <div className="relative my-3 flex-1 overflow-hidden rounded-xl border border-white/5 bg-[#0A101C]/70 min-h-[210px]">
                  {phase !== 'playing' && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#070A0F]/75 p-4 text-center">
                      <p className="font-mono-tech text-xs font-bold tracking-[0.16em] uppercase" style={{ color: config.accent }}>
                        {phase === 'done' ? `FINAL SCORE: ${score} · BEST: ${bestForWorld}` : config.title}
                      </p>
                      <button
                        type="button"
                        onClick={startRound}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 font-mono-tech text-xs font-bold tracking-[0.14em] uppercase"
                        style={{ backgroundColor: config.accent, color: '#070A0F' }}
                      >
                        <Play size={14} aria-hidden="true" />
                        <span>{phase === 'done' ? 'PLAY AGAIN' : config.actionLabel}</span>
                      </button>
                    </div>
                  )}
                  {targets.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleAimHit(t)}
                      aria-label={`Hit ${config.unitLabel} target`}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 font-mono-tech text-[10px] font-bold transition-transform active:scale-90"
                      style={{
                        left: `${t.x}%`,
                        top: `${t.y}%`,
                        width: `${t.size}px`,
                        height: `${t.size}px`,
                        borderColor: config.accent,
                        backgroundColor: `color-mix(in srgb, ${config.accent} 24%, #0B101B)`,
                        color: '#FAF7F0',
                        boxShadow: `0 0 18px color-mix(in srgb, ${config.accent} 45%, transparent)`,
                      }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: config.accent }} />
                    </button>
                  ))}
                </div>
              )}

              {/* ENGINE 3: BREACH MATRIX (Cyberpunk 2077) */}
              {config.engine === 'breach-matrix' && (
                <div className="my-3 flex flex-1 flex-col justify-center gap-3">
                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono-tech text-xs">
                    <span className="text-[#9BA6B8]">TARGET DAEMON:</span>
                    {breach.targetSeq.map((code, idx) => (
                      <span
                        key={`${code}-${idx}`}
                        className="rounded border px-3 py-1 font-bold"
                        style={{
                          borderColor: idx === breach.step ? config.accent : idx < breach.step ? '#3CF4BC' : '#2C3A54',
                          backgroundColor:
                            idx === breach.step
                              ? 'rgba(252,238,10,0.16)'
                              : idx < breach.step
                                ? 'rgba(60,244,188,0.16)'
                                : '#111724',
                          color: idx === breach.step ? config.accent : idx < breach.step ? '#3CF4BC' : '#9BA6B8',
                        }}
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                  <div className="mx-auto grid w-full max-w-[360px] grid-cols-4 gap-2">
                    {breach.cells.map((code, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleBreachCell(code)}
                        className="min-h-[44px] rounded border border-[#2C3952] bg-[#111827] font-mono-tech text-sm font-bold text-[#FAF7F0] transition-colors hover:border-[#FCEE0A] hover:text-[#FCEE0A]"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ENGINE 4: COIN CLASH (Limbus Company) */}
              {config.engine === 'coin-clash' && (
                <div className="my-3 flex flex-1 flex-col items-center justify-center gap-4">
                  <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#B8C0D0] uppercase">
                    TAP ONLY THE GOLDEN HEADS COINS
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {coins.map((coin) => (
                      <button
                        key={coin.id}
                        type="button"
                        onClick={() => handleCoinTap(coin)}
                        className="flex h-16 w-16 sm:h-20 sm:w-20 flex-col items-center justify-center rounded-full border-2 font-mono-tech text-xs font-extrabold uppercase transition-transform active:scale-90"
                        style={{
                          opacity: coin.cleared ? 0.25 : 1,
                          borderColor: coin.heads ? '#F5B82E' : '#E03131',
                          backgroundColor: coin.heads ? 'rgba(245,184,46,0.18)' : 'rgba(224,49,49,0.14)',
                          color: coin.heads ? '#F5B82E' : '#FF8787',
                        }}
                      >
                        <span>{coin.heads ? 'HEADS' : 'TAILS'}</span>
                        <span className="text-[10px] opacity-80">{coin.heads ? '+6' : '-4'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ENGINE 5: PRECISION METER / PENALTY SHOOTOUT (HSR / FF7 / FC26) */}
              {config.engine === 'precision-meter' && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={triggerPrimaryAction}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerPrimaryAction();
                    }
                  }}
                  aria-label={`${config.title}: click or press space to strike`}
                  className="my-3 flex flex-1 cursor-pointer flex-col items-center justify-center gap-5 rounded-xl border border-white/5 bg-[#0A101C]/65 p-5"
                >
                  {config.isPenalty && (
                    <div className="relative h-20 w-full max-w-[440px] rounded-t-xl border-x-2 border-t-2 border-white/40 bg-[#0D2118]">
                      <span className="absolute left-2 top-1 font-mono-tech text-[9px] text-[#B5FF00]">TOP BINS</span>
                      <span className="absolute right-2 top-1 font-mono-tech text-[9px] text-[#B5FF00]">TOP BINS</span>
                      {/* Moving Goalkeeper */}
                      <div
                        className="absolute bottom-1 h-12 w-10 -translate-x-1/2 rounded-md border border-[#38BDF8] bg-[#38BDF8]/30 flex items-center justify-center font-mono-tech text-[9px] font-bold text-white"
                        style={{ left: `${keeperPos}%` }}
                      >
                        GK
                      </div>
                    </div>
                  )}

                  {/* Precision Sweep Bar */}
                  <div className="relative h-12 w-full max-w-[440px] overflow-hidden rounded-full border border-[#2E3C57] bg-[#11192A]">
                    {config.isPenalty ? (
                      <>
                        <div className="absolute inset-y-0 left-0 w-[24%] bg-[#B5FF00]/25" />
                        <div className="absolute inset-y-0 right-0 w-[24%] bg-[#B5FF00]/25" />
                      </>
                    ) : (
                      <div
                        className="absolute inset-y-0 left-[41%] w-[18%]"
                        style={{ backgroundColor: `color-mix(in srgb, ${config.accent} 32%, transparent)` }}
                      />
                    )}
                    {/* Sweeping Needle */}
                    <div
                      className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-full shadow-lg"
                      style={{
                        left: `${needlePos}%`,
                        backgroundColor: config.accent,
                        boxShadow: `0 0 14px ${config.accent}`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* ENGINE 6: ROBLOX OBBY 60FPS CANVAS RUNNER */}
              {config.engine === 'obby-runner' && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={triggerPrimaryAction}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerPrimaryAction();
                    }
                  }}
                  aria-label="Roblox Studio Obby: tap or press space to jump"
                  className="my-3 flex flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#23324D] bg-[#09111E]"
                >
                  <canvas
                    ref={obbyCanvasRef}
                    width={640}
                    height={210}
                    className="h-[195px] w-full max-w-[640px] object-contain"
                  />
                </div>
              )}

              {/* Arena Bottom Action Controls */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[#8E9AB0] uppercase">
                  {phase === 'done'
                    ? `ROUND COMPLETE · SCORE ${score} · BEST ${bestForWorld}`
                    : 'WORKS WITH CLICK, TAP, OR [SPACE] KEY'}
                </span>
                <button
                  type="button"
                  onClick={
                    phase === 'playing' &&
                    (config.engine === 'timing-ring' ||
                      config.engine === 'precision-meter' ||
                      config.engine === 'obby-runner')
                      ? triggerPrimaryAction
                      : startRound
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 font-mono-tech text-[11px] font-bold tracking-[0.14em] uppercase transition-transform active:scale-95"
                  style={{ backgroundColor: config.accent, color: '#070A0F' }}
                >
                  <Zap size={13} aria-hidden="true" />
                  <span>
                    {phase === 'done'
                      ? 'PLAY AGAIN'
                      : phase === 'playing'
                        ? config.actionLabel
                        : `START ${ROUND_SECONDS}S ROUND`}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Reactive Companion Cutout Pedestal (Tablet & Desktop >= md) */}
            <div className="hidden md:flex flex-col justify-between rounded-xl border border-[#26324B] bg-[#0F1624] p-4 md:col-span-4 lg:col-span-3">
              <div className="flex items-center justify-between font-mono-tech text-[10px] font-bold tracking-[0.14em] uppercase">
                <span style={{ color: config.accent }}>COMPANION RIG</span>
                <span className="text-[#8E9AB0]">{activeGame.slotNumber} / 13</span>
              </div>

              <div
                ref={companionRef}
                className="relative my-2 flex h-[235px] items-end justify-center overflow-hidden will-change-transform"
              >
                <img
                  src={companionSrc}
                  alt={`${companionChar.name} cheering beside minigame`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-contain object-bottom"
                  style={{
                    filter: `drop-shadow(0 12px 22px rgba(0,0,0,0.68))`,
                  }}
                />
              </div>

              <div
                className="flex items-center justify-between border-t-2 pt-2.5 font-mono-tech text-[11px] font-bold uppercase"
                style={{ borderColor: config.accent }}
              >
                <span className="truncate text-[#FAF7F0] whitespace-nowrap">{companionChar.name}</span>
                <span className="shrink-0 whitespace-nowrap" style={{ color: config.secondary }}>
                  x{combo} STREAK
                </span>
              </div>
            </div>
          </div>

          {/* Grounded Interactive KAZUCRIVE Brand Bar */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#1E273B] px-1 pt-4">
            <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2">
              {LETTERS.map((ch, idx) => (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  onClick={() => soundEngine.playHop(PENTATONIC_NOTES[idx % PENTATONIC_NOTES.length])}
                  aria-label={`Play ASMR chime on letter ${ch}`}
                  className="min-h-[44px] border-0 bg-transparent px-0.5 font-brand font-extrabold leading-none transition-transform hover:-translate-y-1 active:scale-90 focus-visible:outline-none whitespace-nowrap"
                  style={{
                    fontSize: 'clamp(1.35rem, 3.2vw, 2.3rem)',
                    color: idx === 4 ? config.accent : '#FAF7F0',
                  }}
                >
                  {ch}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 font-mono-tech text-[10px] tracking-[0.14em] uppercase">
              <span className="text-[#8E9AB0]">6 ENGINES · 13 GAME MODES</span>
              <span className="font-bold whitespace-nowrap" style={{ color: config.accent }}>
                PASSPORT: {visitedSlugs.length} / {GAMES.length} STAMPED
              </span>
            </div>
          </div>
        </div>

        {/* Clean Unobstructed Colophon */}
        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-[#1B2233] pt-6 sm:flex-row">
          <p className="font-mono-tech text-[10px] tracking-[0.16em] text-[#9BA6B8] uppercase text-center sm:text-left">
            KAZUCRIVE ARCHIVE · 13 GAMES I PLAY &amp; LOVE · 52 OFFICIAL TRANSPARENT PNGS
          </p>

          <div className="flex items-center gap-2" aria-hidden="true">
            {[
              '#E8C67A',
              '#FCEE0A',
              '#DDB560',
              '#E2624A',
              '#A288FF',
              '#FF4655',
              '#3CF4BC',
              '#C8FF00',
              '#0074FF',
            ].map((dot) => (
              <span key={dot} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
            ))}
          </div>

          <p className="font-mono-tech text-[10px] tracking-[0.16em] text-[#9BA6B8] uppercase text-center sm:text-right">
            100% OFFICIAL GAME RENDERS · ZERO AI CHARACTER ART
          </p>
        </div>
      </div>
    </footer>
  );
}
