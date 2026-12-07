import { GAMES, getHeroStageCast, type GameWorld } from '../data/games';
import { warmCharacterAlphaMask } from './alphaHitTest';

const decodedUrls = new Set<string>();
const inflightMap = new Map<string, Promise<void>>();

/**
 * Fetches and decodes a character cutout image off the animation hot-path so
 * switching Save Slots 01..13 never stalls on main-thread image decoding.
 */
export function preloadCharacterImage(src: string): Promise<void> {
  if (typeof window === 'undefined' || !src) return Promise.resolve();
  if (decodedUrls.has(src)) return Promise.resolve();
  const existing = inflightMap.get(src);
  if (existing) return existing;

  const task = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    const finalize = () => {
      decodedUrls.add(src);
      inflightMap.delete(src);
      // Warm alpha hit-test canvas during browser idle time so hover is instant
      if (img.naturalWidth > 0) {
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number })
          .requestIdleCallback;
        if (ric) {
          ric(() => warmCharacterAlphaMask(src, img));
        } else {
          window.setTimeout(() => warmCharacterAlphaMask(src, img), 60);
        }
      }
      resolve();
    };

    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(finalize)
        .catch(() => {
          inflightMap.delete(src);
          resolve();
        });
    } else {
      img.onload = finalize;
      img.onerror = () => {
        inflightMap.delete(src);
        resolve();
      };
    }
  });

  inflightMap.set(src, task);
  return task;
}

/**
 * Preloads the active world's stage cast plus its immediate previous and next
 * Save Slot neighbors so arrow-key or dock transitions stay locked at 60fps.
 */
export function preloadAdjacentWorlds(
  activeWorld: GameWorld,
  customPngMap: Record<string, string> = {}
): void {
  const idx = GAMES.findIndex((g) => g.slug === activeWorld.slug);
  if (idx < 0) return;

  const prevWorld = GAMES[(idx - 1 + GAMES.length) % GAMES.length];
  const nextWorld = GAMES[(idx + 1) % GAMES.length];

  const queue = [
    ...getHeroStageCast(activeWorld),
    ...getHeroStageCast(nextWorld),
    ...getHeroStageCast(prevWorld),
  ];

  for (const char of queue) {
    const src = customPngMap[char.id] ?? char.pngPath;
    void preloadCharacterImage(src);
  }
}

export function preloadWorldStage(
  world: GameWorld,
  customPngMap: Record<string, string> = {}
): void {
  for (const char of getHeroStageCast(world)) {
    const src = customPngMap[char.id] ?? char.pngPath;
    void preloadCharacterImage(src);
  }
}
