import { useEffect, useState, type RefCallback } from 'react';
import type { CharacterSlot, SilhouetteVariant } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { warmCharacterAlphaMask } from '../utils/alphaHitTest';

interface CharacterFigureProps {
  character: CharacterSlot;
  priority?: boolean;
  compact?: boolean;
  noShadow?: boolean;
  className?: string;
  imgRef?: RefCallback<HTMLImageElement>;
}

function SilhouetteGlyph({ variant }: { variant: SilhouetteVariant }) {
  switch (variant) {
    case 'blade':
      return (
        <svg viewBox="0 0 180 260" aria-hidden="true" className="h-[72%] w-auto opacity-85">
          <circle cx="90" cy="48" r="18" fill="currentColor" opacity="0.22" />
          <path
            d="M66 78 L114 78 L124 148 L108 242 L94 242 L90 166 L86 242 L72 242 L56 148 Z"
            fill="currentColor"
            opacity="0.18"
          />
          <line x1="36" y1="210" x2="148" y2="38" stroke="var(--accent)" strokeWidth="3.5" strokeLinecap="square" />
        </svg>
      );
    case 'caster':
      return (
        <svg viewBox="0 0 180 260" aria-hidden="true" className="h-[72%] w-auto opacity-85">
          <circle cx="90" cy="50" r="18" fill="currentColor" opacity="0.22" />
          <path d="M58 84 L122 84 L138 242 L42 242 Z" fill="currentColor" opacity="0.16" />
          <circle cx="90" cy="112" r="34" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 260" aria-hidden="true" className="h-[72%] w-auto opacity-85">
          <circle cx="90" cy="50" r="18" fill="currentColor" opacity="0.22" />
          <path d="M64 80 L116 80 L122 152 L112 242 L94 242 L90 170 L86 242 L68 242 L58 152 Z" fill="currentColor" opacity="0.18" />
        </svg>
      );
  }
}

export function CharacterFigure({
  character,
  priority = false,
  compact = false,
  noShadow = false,
  className = '',
  imgRef,
}: CharacterFigureProps) {
  const { customPngMap } = useArchive();
  const customSrc = customPngMap[character.id];
  const src = customSrc ?? character.pngPath;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  const showImg = (Boolean(customSrc) || character.bundledPng) && failedSrc !== src;

  return (
    <div className={`relative flex items-end justify-center select-none ${className}`}>
      {showImg ? (
        <img
          src={src}
          alt={`${character.name}, ${character.role}`}
          ref={(el) => {
            imgRef?.(el);
            if (el && el.complete && el.naturalWidth > 0) {
              warmCharacterAlphaMask(src, el);
            }
          }}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          draggable={false}
          onLoad={(e) => warmCharacterAlphaMask(src, e.currentTarget)}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-contain object-bottom pointer-events-none"
          style={
            noShadow
              ? undefined
              : {
                  filter: 'drop-shadow(0 16px 22px var(--shadow-ground))',
                }
          }
        />
      ) : (
        <div
          className="relative flex h-[92%] w-[86%] flex-col items-center justify-between rounded-md border p-3 text-center"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
            borderColor: 'var(--border-strong)',
            color: 'var(--fg-primary)',
          }}
        >
          <div className="flex w-full items-center justify-between gap-2 font-mono-tech text-[10px]" style={{ color: 'var(--fg-muted)' }}>
            <span>LAYER 0{character.stageOrder + 1}</span>
            <span style={{ color: 'var(--accent)' }}>PNG SLOT</span>
          </div>
          <SilhouetteGlyph variant={character.silhouetteVariant} />
          <div className="w-full space-y-1 border-t pt-2" style={{ borderColor: 'var(--border-hairline)' }}>
            <p className="font-display text-sm font-bold leading-tight truncate">{character.name}</p>
            {!compact && (
              <p className="font-mono-tech text-[10px] truncate" style={{ color: 'var(--fg-muted)' }}>
                DROP: {character.slug}.png
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
