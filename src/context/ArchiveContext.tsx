import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  GAMES,
  getCharacterById,
  getGameBySlug,
  getHeroStageCast,
  type CharacterSlot,
  type GameWorld,
} from '../data/games';
import { soundEngine } from '../utils/soundEngine';
import { preloadAdjacentWorlds, preloadWorldStage } from '../utils/imagePreloader';

export type StageFormation = 'editorial' | 'lineup';
export type DirectorDialogKind = null | 'crossover' | 'png-tester';

export interface WorldTransitionState {
  target: GameWorld;
  direction: -1 | 1;
  nonce: number;
}

export interface StageFxPayload {
  label?: string;
  sub?: string;
}

interface ArchiveContextValue {
  games: GameWorld[];
  activeGame: GameWorld;
  setActiveGameBySlug: (slug: string, playSound?: boolean, useTransition?: boolean) => void;
  syncWorldFromRoute: (slug: string) => void;
  goHomeSlotOne: () => void;
  stepActiveGame: (delta: -1 | 1) => void;
  pendingTransition: WorldTransitionState | null;
  commitWorldTransition: (slug: string) => void;
  clearWorldTransition: () => void;
  visitedSlugs: string[];
  overdriveUnlocked: boolean;
  worldSelectorOpen: boolean;
  setWorldSelectorOpen: (open: boolean) => void;
  stageFxNonce: number;
  stageFxPayload: StageFxPayload | null;
  triggerStageFx: (custom?: StageFxPayload) => void;
  formation: StageFormation;
  setFormation: (next: StageFormation) => void;
  toggleFormation: () => void;
  assemblyNonce: number;
  replayAssembly: () => void;
  crossoverActive: boolean;
  crossoverIds: string[];
  toggleCrossoverActive: (next?: boolean) => void;
  setCrossoverIds: (ids: string[]) => void;
  stageCharacters: CharacterSlot[];
  dossierCharacters: CharacterSlot[];
  focusedCharacterId: string | null;
  setFocusedCharacterId: (id: string | null) => void;
  customPngMap: Record<string, string>;
  setCustomPng: (characterId: string, file: File) => void;
  clearCustomPng: (characterId: string) => void;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
  soundEnabled: boolean;
  toggleSoundEnabled: () => void;
  directorDialog: DirectorDialogKind;
  setDirectorDialog: (kind: DirectorDialogKind) => void;
  preloaderDone: boolean;
  finishPreloader: () => void;
  replayPreloader: () => void;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

const DEFAULT_CROSSOVER_IDS = [
  'wuthering-waves__shorekeeper',
  'cyberpunk-2077__v',
  'a-space-for-the-unbound__raya',
  'ff7-remake__cloud',
];

function applyWorldTokens(world: GameWorld): void {
  const root = document.documentElement;
  const t = world.theme;
  root.dataset.polarity = world.polarity;
  root.dataset.world = world.slug;
  root.style.setProperty('--bg-canvas', t.bgCanvas);
  root.style.setProperty('--bg-surface', t.bgSurface);
  root.style.setProperty('--bg-subtle', t.bgSubtle);
  root.style.setProperty('--fg-primary', t.fgPrimary);
  root.style.setProperty('--fg-secondary', t.fgSecondary);
  root.style.setProperty('--fg-muted', t.fgMuted);
  root.style.setProperty('--border-hairline', t.borderHairline);
  root.style.setProperty('--border-strong', t.borderStrong);
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--accent-secondary', t.accentSecondary);
  root.style.setProperty('--accent-fg', t.accentFg);
  root.style.setProperty('--accent-soft', t.accentSoft);
  root.style.setProperty('--scrim-edge', t.scrimEdge);
  root.style.setProperty('--shadow-ground', t.shadowGround);
  root.style.setProperty('--font-display', world.typography.display);
  root.style.setProperty('--font-accent', world.typography.accent);
  root.style.setProperty('--font-eyebrow', world.typography.eyebrow);

  // Dynamically tint the KazuCrive SVG favicon emblem to match the active world
  const favLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (favLink) {
    const bg = world.polarity === 'light' ? '#10141C' : t.bgCanvas;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="14" fill="${bg}"/><rect x="2.5" y="2.5" width="59" height="59" rx="11.5" stroke="${t.accent}" stroke-opacity="0.7" stroke-width="2.5"/><path d="M18 16H25.5V29.5L39.5 16H48.5L33.2 30.8L49.5 48H40L27.5 34.8L25.5 36.8V48H18V16Z" fill="#FAF7F0"/><path d="M47 11L49.2 15.8L54 18L49.2 20.2L47 25L44.8 20.2L40 18L44.8 15.8L47 11Z" fill="${t.accent}"/></svg>`;
    favLink.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.content = t.bgCanvas;
  }
}

export function ArchiveProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const pathnameRef = useRef(location.pathname);
  pathnameRef.current = location.pathname;

  const [activeSlug, setActiveSlug] = useState<string>(GAMES[0].slug);
  const [pendingTransition, setPendingTransition] = useState<WorldTransitionState | null>(null);
  const [visitedSlugs, setVisitedSlugs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [GAMES[0].slug];
    try {
      const saved = JSON.parse(sessionStorage.getItem('kazucrive_visited') || '[]');
      if (Array.isArray(saved) && saved.length > 0) {
        return Array.from(new Set([GAMES[0].slug, ...saved.filter((s): s is string => typeof s === 'string')]));
      }
    } catch {
      // Ignore storage error
    }
    return [GAMES[0].slug];
  });
  const [worldSelectorOpen, setWorldSelectorOpen] = useState<boolean>(false);
  const [stageFxNonce, setStageFxNonce] = useState<number>(0);
  const [stageFxPayload, setStageFxPayload] = useState<StageFxPayload | null>(null);
  const [formation, setFormation] = useState<StageFormation>('editorial');
  const [assemblyNonce, setAssemblyNonce] = useState<number>(0);
  const [crossoverActive, setCrossoverActive] = useState<boolean>(false);
  const [crossoverIds, setCrossoverIdsState] = useState<string[]>(DEFAULT_CROSSOVER_IDS);
  const [focusedCharacterId, setFocusedCharacterId] = useState<string | null>(null);
  const [customPngMap, setCustomPngMap] = useState<Record<string, string>>({});
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [directorDialog, setDirectorDialog] = useState<DirectorDialogKind>(null);
  const [preloaderDone, setPreloaderDone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return sessionStorage.getItem('kazucrive_booted') === '1';
  });

  const blobRegistryRef = useRef<Record<string, string>>({});
  const transitionNonceRef = useRef(0);

  const activeGame = useMemo(
    () => getGameBySlug(activeSlug) ?? GAMES[0],
    [activeSlug]
  );

  const overdriveUnlocked = visitedSlugs.length >= GAMES.length;

  useEffect(() => {
    applyWorldTokens(activeGame);
    soundEngine.setAmbientWorld(activeGame.slug);
  }, [activeGame]);

  useEffect(() => {
    if (!preloaderDone) return;
    preloadAdjacentWorlds(activeGame, customPngMap);
  }, [activeGame, customPngMap, preloaderDone]);

  useEffect(() => {
    setVisitedSlugs((prev) => {
      if (prev.includes(activeGame.slug)) return prev;
      const next = [...prev, activeGame.slug];
      try {
        sessionStorage.setItem('kazucrive_visited', JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      if (next.length === GAMES.length) {
        soundEngine.playAsmrPaintPop(true);
      }
      return next;
    });
  }, [activeGame.slug]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Global ASMR tactile click & automatic Web Audio unlock on first gesture
  useEffect(() => {
    const onGlobalPointerDown = (e: PointerEvent) => {
      soundEngine.unlock();
      if (!soundEngine.isEnabled()) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-primer-canvas="true"]')) return;
      if (target.closest('button, a, [role="button"], select, label, [data-cursor]')) {
        soundEngine.playAsmrClick(1.0);
      } else {
        soundEngine.playAsmrClick(0.86);
      }
    };
    const onFirstKeyDown = () => {
      soundEngine.unlock();
    };
    const onVisibilityChange = () => {
      soundEngine.setTabHidden(document.hidden);
    };
    window.addEventListener('pointerdown', onGlobalPointerDown, { passive: true });
    window.addEventListener('keydown', onFirstKeyDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pointerdown', onGlobalPointerDown);
      window.removeEventListener('keydown', onFirstKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motionPaused = motionPaused ? 'true' : 'false';
  }, [motionPaused]);

  useEffect(() => {
    const registry = blobRegistryRef.current;
    return () => {
      Object.values(registry).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const syncWorldFromRoute = useCallback((slug: string) => {
    const target = getGameBySlug(slug);
    if (!target) return;
    setActiveSlug(target.slug);
    setCrossoverActive(false);
    setFocusedCharacterId(null);
  }, []);

  const commitWorldTransition = useCallback(
    (slug: string) => {
      const target = getGameBySlug(slug);
      if (!target) return;
      setActiveSlug(target.slug);
      setCrossoverActive(false);
      setFocusedCharacterId(null);
      setAssemblyNonce((n) => n + 1);
      // Keep URL synced whenever switching worlds while viewing a /world/:slug detail route
      if (
        pathnameRef.current.startsWith('/world/') &&
        pathnameRef.current !== `/world/${target.slug}`
      ) {
        navigate(`/world/${target.slug}`);
      }
    },
    [navigate]
  );

  const goHomeSlotOne = useCallback(() => {
    const slotOne = GAMES[0];
    setCrossoverActive(false);
    setFocusedCharacterId(null);
    setWorldSelectorOpen(false);
    setDirectorDialog(null);
    if (pathnameRef.current !== '/') {
      navigate('/');
    }
    if (activeSlug !== slotOne.slug) {
      soundEngine.playShutterTransition(slotOne.soundProfile);
      if (preloaderDone && !motionPaused) {
        transitionNonceRef.current += 1;
        setPendingTransition({
          target: slotOne,
          direction: -1,
          nonce: transitionNonceRef.current,
        });
      } else {
        setActiveSlug(slotOne.slug);
        setAssemblyNonce((n) => n + 1);
      }
    } else {
      soundEngine.playAsmrClick(1.05);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeSlug, motionPaused, navigate, preloaderDone]);

  const clearWorldTransition = useCallback(() => {
    setPendingTransition(null);
  }, []);

  const setActiveGameBySlug = useCallback(
    (slug: string, playSound = true, useTransition = true) => {
      const target = getGameBySlug(slug);
      if (!target) return;
      if (target.slug === activeSlug && !crossoverActive) return;

      if (playSound) {
        soundEngine.playShutterTransition(target.soundProfile);
      }

      if (useTransition && preloaderDone && !motionPaused) {
        preloadWorldStage(target, customPngMap);
        const curIdx = GAMES.findIndex((g) => g.slug === activeSlug);
        const nextIdx = GAMES.findIndex((g) => g.slug === target.slug);
        const direction: -1 | 1 = nextIdx >= curIdx ? 1 : -1;
        transitionNonceRef.current += 1;
        setPendingTransition({
          target,
          direction,
          nonce: transitionNonceRef.current,
        });
      } else {
        commitWorldTransition(target.slug);
      }
    },
    [activeSlug, crossoverActive, customPngMap, preloaderDone, motionPaused, commitWorldTransition]
  );

  const stepActiveGame = useCallback(
    (delta: -1 | 1) => {
      const idx = GAMES.findIndex((g) => g.slug === activeGame.slug);
      const nextIdx = (idx + delta + GAMES.length) % GAMES.length;
      const target = GAMES[nextIdx];
      soundEngine.playShutterTransition(target.soundProfile);
      if (preloaderDone && !motionPaused) {
        preloadWorldStage(target, customPngMap);
        transitionNonceRef.current += 1;
        setPendingTransition({
          target,
          direction: delta,
          nonce: transitionNonceRef.current,
        });
      } else {
        commitWorldTransition(target.slug);
      }
    },
    [activeGame.slug, customPngMap, preloaderDone, motionPaused, commitWorldTransition]
  );

  const triggerStageFx = useCallback(
    (custom?: StageFxPayload) => {
      setStageFxPayload(custom ?? null);
      setStageFxNonce((n) => n + 1);
      soundEngine.playAsmrPaintPop(true);
      soundEngine.playShutterTransition(activeGame.soundProfile);
    },
    [activeGame.soundProfile]
  );

  const toggleFormation = useCallback(() => {
    setFormation((prev) => (prev === 'editorial' ? 'lineup' : 'editorial'));
    soundEngine.playAsmrClick(1.15);
  }, []);

  const replayAssembly = useCallback(() => {
    setAssemblyNonce((n) => n + 1);
    soundEngine.playShutterTransition(activeGame.soundProfile);
  }, [activeGame.soundProfile]);

  const toggleCrossoverActive = useCallback((next?: boolean) => {
    setCrossoverActive((prev) => {
      const resolved = typeof next === 'boolean' ? next : !prev;
      setAssemblyNonce((n) => n + 1);
      return resolved;
    });
  }, []);

  const setCrossoverIds = useCallback((ids: string[]) => {
    const valid = ids.filter((id) => Boolean(getCharacterById(id))).slice(0, 4);
    if (valid.length === 0) return;
    setCrossoverIdsState(valid);
    setCrossoverActive(true);
    setAssemblyNonce((n) => n + 1);
  }, []);

  const stageCharacters = useMemo<CharacterSlot[]>(() => {
    if (!crossoverActive) return getHeroStageCast(activeGame);
    const resolved = crossoverIds
      .map((id) => getCharacterById(id))
      .filter((c): c is CharacterSlot => Boolean(c));
    return resolved.length > 0 ? resolved : getHeroStageCast(activeGame);
  }, [activeGame, crossoverActive, crossoverIds]);

  const dossierCharacters = useMemo<CharacterSlot[]>(() => {
    if (!crossoverActive) return activeGame.characters;
    return stageCharacters;
  }, [activeGame.characters, crossoverActive, stageCharacters]);

  const setCustomPng = useCallback((characterId: string, file: File) => {
    const url = URL.createObjectURL(file);
    const prevUrl = blobRegistryRef.current[characterId];
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    blobRegistryRef.current[characterId] = url;
    setCustomPngMap((prev) => ({ ...prev, [characterId]: url }));
    setAssemblyNonce((n) => n + 1);
  }, []);

  const clearCustomPng = useCallback((characterId: string) => {
    const prevUrl = blobRegistryRef.current[characterId];
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
      delete blobRegistryRef.current[characterId];
    }
    setCustomPngMap((prev) => {
      const copy = { ...prev };
      delete copy[characterId];
      return copy;
    });
  }, []);

  const toggleMotionPaused = useCallback(() => {
    setMotionPaused((prev) => !prev);
  }, []);

  const toggleSoundEnabled = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playAsmrPaintPop(true);
      }
      return next;
    });
  }, []);

  const finishPreloader = useCallback(() => {
    setPreloaderDone(true);
    setAssemblyNonce((n) => n + 1);
    try {
      sessionStorage.setItem('kazucrive_booted', '1');
    } catch {
      // Storage unavailable
    }
  }, []);

  const replayPreloader = useCallback(() => {
    try {
      sessionStorage.removeItem('kazucrive_booted');
    } catch {
      // Storage unavailable
    }
    setPreloaderDone(false);
  }, []);

  const value = useMemo<ArchiveContextValue>(
    () => ({
      games: GAMES,
      activeGame,
      setActiveGameBySlug,
      syncWorldFromRoute,
      goHomeSlotOne,
      stepActiveGame,
      pendingTransition,
      commitWorldTransition,
      clearWorldTransition,
      visitedSlugs,
      overdriveUnlocked,
      worldSelectorOpen,
      setWorldSelectorOpen,
      stageFxNonce,
      stageFxPayload,
      triggerStageFx,
      formation,
      setFormation,
      toggleFormation,
      assemblyNonce,
      replayAssembly,
      crossoverActive,
      crossoverIds,
      toggleCrossoverActive,
      setCrossoverIds,
      stageCharacters,
      dossierCharacters,
      focusedCharacterId,
      setFocusedCharacterId,
      customPngMap,
      setCustomPng,
      clearCustomPng,
      motionPaused,
      toggleMotionPaused,
      soundEnabled,
      toggleSoundEnabled,
      directorDialog,
      setDirectorDialog,
      preloaderDone,
      finishPreloader,
      replayPreloader,
    }),
    [
      activeGame,
      setActiveGameBySlug,
      syncWorldFromRoute,
      goHomeSlotOne,
      stepActiveGame,
      pendingTransition,
      commitWorldTransition,
      clearWorldTransition,
      visitedSlugs,
      overdriveUnlocked,
      worldSelectorOpen,
      stageFxNonce,
      stageFxPayload,
      triggerStageFx,
      formation,
      toggleFormation,
      assemblyNonce,
      replayAssembly,
      crossoverActive,
      crossoverIds,
      toggleCrossoverActive,
      setCrossoverIds,
      stageCharacters,
      dossierCharacters,
      focusedCharacterId,
      customPngMap,
      setCustomPng,
      clearCustomPng,
      motionPaused,
      toggleMotionPaused,
      soundEnabled,
      toggleSoundEnabled,
      directorDialog,
      preloaderDone,
      finishPreloader,
      replayPreloader,
    ]
  );

  return <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>;
}

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) {
    throw new Error('useArchive must be used within ArchiveProvider');
  }
  return ctx;
}
