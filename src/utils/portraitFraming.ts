import type { CSSProperties } from 'react';
import type { CharacterSlot } from '../data/games';

/**
 * Adaptive portrait framing rules matching PairDraw B5 v4:
 * - Compact/narrow sprites (A Space for the Unbound 146..191px wide, Roblox avatars,
 *   EA FC Gold Cards, Limbus/MH Rise narrow tall figures, Tifa 303px, Umbra 257px)
 *   NEVER get stretched/zoomed via object-cover; they render crisp 1:1 with object-contain
 *   inside an art-directed diorama frame.
 * - High-resolution full-body art (WuWa, Cyberpunk, Elden Ring, HSR, Valorant, ZZZ,
 *   Cloud, Aerith, 1000px Warframe Primes) renders with generous top headroom so heads,
 *   hats, horns, and hair ornaments are NEVER clipped by the card top edge.
 */

const DIORAMA_SLUGS = new Set([
  'a-space-for-the-unbound',
  'fc26',
  'roblox',
  'limbus-company',
  'monster-hunter-rise',
]);

const NARROW_CHARACTER_IDS = new Set([
  'ff7-remake__tifa',
  'warframe__excalibur-umbra',
]);

export function isSpriteDioramaChar(char: CharacterSlot): boolean {
  return DIORAMA_SLUGS.has(char.gameSlug) || NARROW_CHARACTER_IDS.has(char.id);
}

export function getHelioPortraitProps(char: CharacterSlot): {
  mode: 'diorama' | 'studio';
  wrapperClass: string;
  imgClass: string;
  imgStyle: CSSProperties;
} {
  if (isSpriteDioramaChar(char)) {
    return {
      mode: 'diorama',
      wrapperClass:
        'pointer-events-none absolute inset-x-4 top-14 bottom-24 flex items-end justify-center overflow-hidden rounded-lg',
      imgClass:
        'h-full w-full object-contain object-bottom transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]',
      imgStyle: {
        filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.35))',
      },
    };
  }

  // High-res character art: crisp full headroom shifted comfortably below top pills
  return {
    mode: 'studio',
    wrapperClass:
      'pointer-events-none absolute inset-x-2 top-11 bottom-12 flex items-start justify-center overflow-hidden',
    imgClass:
      'h-full w-full object-contain object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]',
    imgStyle: {
      transformOrigin: '50% 10%',
      filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.48))',
    },
  };
}

export function getCompactPortraitProps(char: CharacterSlot): {
  imgClass: string;
  imgStyle: CSSProperties;
} {
  if (isSpriteDioramaChar(char)) {
    return {
      imgClass:
        'pointer-events-none absolute inset-x-2 top-3 bottom-11 h-[calc(100%-3.5rem)] w-[calc(100%-1rem)] object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.03]',
      imgStyle: {
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.36))',
      },
    };
  }

  // High-res portrait in Mixer / Monograph strips: keep entire head safely visible
  return {
    imgClass:
      'pointer-events-none absolute inset-x-1 top-3 bottom-9 h-[calc(100%-3rem)] w-[calc(100%-0.5rem)] object-contain object-top transition-transform duration-300 group-hover:scale-[1.03]',
    imgStyle: {
      transformOrigin: '50% 8%',
      filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.42))',
    },
  };
}
