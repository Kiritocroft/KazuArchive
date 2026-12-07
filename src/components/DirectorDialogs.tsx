import { useEffect, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { ALL_CHARACTERS, GAMES, getCharacterById } from '../data/games';
import { useArchive } from '../context/ArchiveContext';
import { soundEngine } from '../utils/soundEngine';
import { getCompactPortraitProps } from '../utils/portraitFraming';

const CROSSOVER_PRESETS: { label: string; ids: string[] }[] = [
  {
    label: 'Signature Quartet',
    ids: [
      'wuthering-waves__shorekeeper',
      'cyberpunk-2077__songbird',
      'a-space-for-the-unbound__raya',
      'valorant__jett',
    ],
  },
  {
    label: 'Blade Masters',
    ids: [
      'ff7-remake__cloud',
      'zenless-zone-zero__miyabi',
      'elden-ring__tarnished',
      'honkai-star-rail__acheron',
    ],
  },
  {
    label: 'Light Worlds',
    ids: [
      'a-space-for-the-unbound__atma',
      'valorant__jett',
      'monster-hunter-rise__hinoa',
      'roblox__headless',
    ],
  },
];

export function DirectorDialogs() {
  const {
    activeGame,
    directorDialog,
    setDirectorDialog,
    crossoverIds,
    setCrossoverIds,
    toggleCrossoverActive,
    customPngMap,
    setCustomPng,
    clearCustomPng,
  } = useArchive();

  const [draftIds, setDraftIds] = useState<string[]>(crossoverIds);
  const [filterGame, setFilterGame] = useState<string>('all');
  const [uploadError, setUploadError] = useState<string>('');

  // Sync draft state and lock page scroll while modal is open (WITHOUT Top Layer so CustomCursor z-250 stays visible!)
  useEffect(() => {
    if (!directorDialog) return;
    setDraftIds(crossoverIds);
    setUploadError('');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDirectorDialog(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [directorDialog, crossoverIds, setDirectorDialog]);

  if (!directorDialog) return null;

  const close = () => setDirectorDialog(null);

  const toggleDraftChar = (id: string) => {
    soundEngine.playHover(activeGame.soundProfile.baseFreq * 1.15);
    setDraftIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleFilePick = (characterId: string, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG or WebP image file with a transparent background.');
      return;
    }
    setUploadError('');
    setCustomPng(characterId, file);
  };

  const visibleRoster =
    filterGame === 'all'
      ? ALL_CHARACTERS
      : ALL_CHARACTERS.filter((c) => c.gameSlug === filterGame);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-[#05070C]/80 backdrop-blur-md"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="director-dialog-title"
        className="flex max-h-[88dvh] w-full max-w-[58rem] flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: '#0D1017',
          borderColor: 'rgba(229, 193, 88, 0.35)',
          color: '#F7F4EE',
        }}
      >
        {directorDialog === 'crossover' && (
          <>
            {/* AAA Game Party-Select Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2536] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#E5C158] uppercase">
                  STAGE DIRECTOR // AAA PARTY SELECT
                </p>
                <h2 id="director-dialog-title" className="mt-0.5 font-brand text-2xl font-bold text-[#FAF7F0]">
                  Crossover Squad Mixer
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="hidden sm:inline-flex items-center rounded-md border border-[#E5C158]/60 bg-[#161C2B] px-3 py-1.5 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#E5C158]">
                  {draftIds.length} / 4 LOCKED
                </span>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close Crossover Squad Mixer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#364159] bg-[#161C2B] text-[#F5F3EE] transition-colors hover:border-[#E5C158]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              {/* Live 4-Slot Squad Dock matching PairDraw B3 v2 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg border border-[#222B3D] bg-[#080A0F] p-2.5">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const id = draftIds[slotIdx];
                  const char = id ? getCharacterById(id) : undefined;
                  const world = char ? GAMES.find((g) => g.slug === char.gameSlug) : undefined;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      disabled={!char}
                      onClick={() => char && toggleDraftChar(char.id)}
                      className="flex min-h-[44px] items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: world ? `${world.theme.accent}18` : '#10141F',
                        borderColor: world ? world.theme.accent : '#1E2536',
                      }}
                    >
                      <span
                        className="font-mono-tech text-[10px] font-bold"
                        style={{ color: world ? world.theme.accent : '#6E7A90' }}
                      >
                        0{slotIdx + 1}
                      </span>
                      <span className="truncate font-sans text-xs font-bold text-[#FAF7F0]">
                        {char ? char.name : 'Empty slot'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Preset Chips + World Filter */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {CROSSOVER_PRESETS.map((preset) => {
                    const isExact =
                      preset.ids.length === draftIds.length &&
                      preset.ids.every((pid) => draftIds.includes(pid));
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setDraftIds(preset.ids)}
                        className="min-h-[40px] rounded-xs border px-3 py-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-[0.12em] transition-colors"
                        style={{
                          backgroundColor: isExact ? '#E5C158' : '#141926',
                          borderColor: isExact ? '#E5C158' : '#283145',
                          color: isExact ? '#0A0B0F' : '#C7CDD9',
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="crossover-game-filter" className="sr-only">
                    Filter by game world
                  </label>
                  <select
                    id="crossover-game-filter"
                    value={filterGame}
                    onChange={(e) => setFilterGame(e.target.value)}
                    className="min-h-[44px] rounded-md border border-[#364159] bg-[#080A0F] px-3 font-mono-tech text-xs text-[#F5F3EE]"
                  >
                    <option value="all">ALL 13 WORLDS ({ALL_CHARACTERS.length} PNGs)</option>
                    {GAMES.map((g) => (
                      <option key={g.slug} value={g.slug}>
                        {g.slotNumber} · {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Full-Bleed Dramatic Close-Up Portrait Crop Grid (PairDraw B3 v2!) */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {visibleRoster.map((char) => {
                  const selectedIdx = draftIds.indexOf(char.id);
                  const selected = selectedIdx >= 0;
                  const world = GAMES.find((g) => g.slug === char.gameSlug);
                  const src = customPngMap[char.id] ?? char.pngPath;
                  const isLightWorld = world?.polarity === 'light';
                  const portrait = getCompactPortraitProps(char);

                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-cursor="inspect"
                      aria-pressed={selected}
                      onClick={() => toggleDraftChar(char.id)}
                      className="group relative h-[182px] overflow-hidden rounded-xl border text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1"
                      style={{
                        backgroundColor: world?.theme.bgCanvas ?? '#121622',
                        borderColor: selected
                          ? world?.theme.accent ?? '#E5C158'
                          : isLightWorld
                            ? 'rgba(15,23,42,0.22)'
                            : '#283145',
                        borderWidth: selected ? '2px' : '1px',
                        boxShadow: selected
                          ? `0 0 0 1px ${world?.theme.accent ?? '#E5C158'}, 0 14px 28px rgba(0,0,0,0.45)`
                          : 'none',
                      }}
                    >
                      {/* Subtle top directional vignette so native palette frames the portrait cleanly */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-25"
                        style={{
                          background: `linear-gradient(180deg, ${world?.theme.accentSoft ?? 'rgba(92,225,230,0.22)'}, transparent)`,
                        }}
                      />

                      {/* Full-Headroom Adaptive Character Portrait */}
                      <img
                        src={src}
                        alt={char.name}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={portrait.imgClass}
                        style={portrait.imgStyle}
                      />

                      {/* Corner Slot Badge when selected */}
                      {selected && (
                        <span
                          className="absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-md font-mono-tech text-xs font-bold shadow-md"
                          style={{
                            backgroundColor: world?.theme.accent ?? '#E5C158',
                            color: world?.theme.accentFg ?? '#0A0B0F',
                          }}
                        >
                          0{selectedIdx + 1}
                        </span>
                      )}

                      {/* Crisp Glass Nameplate Scrim */}
                      <div
                        className="absolute inset-x-0 bottom-0 z-10 px-3 pb-2.5 pt-7"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(8, 10, 16, 0.94) 55%, rgba(8, 10, 16, 0) 100%)',
                        }}
                      >
                        <p className="truncate font-sans text-xs font-bold uppercase tracking-[0.04em] text-[#FAF7F0]">
                          {char.name}
                        </p>
                        <p
                          className="truncate font-mono-tech text-[9px] font-bold tracking-[0.1em] uppercase"
                          style={{ color: world?.theme.accent ?? '#E5C158' }}
                        >
                          {world?.slotNumber} · {world?.shortTitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E2536] bg-[#090C12] px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  toggleCrossoverActive(false);
                  close();
                }}
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#2E374C] bg-[#141926] px-4 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#C7CDD9] uppercase transition-colors hover:border-[#E5C158]"
              >
                EXIT CROSSOVER
              </button>
              <button
                type="button"
                data-cursor="open"
                onClick={() => {
                  setCrossoverIds(draftIds);
                  close();
                }}
                className="inline-flex min-h-[44px] items-center rounded-md bg-[#E5C158] px-6 font-mono-tech text-[11px] font-bold tracking-[0.15em] text-[#0A0B0F] uppercase transition-[filter,transform] hover:brightness-110"
              >
                STAGE {draftIds.length}-CHAR SQUAD ↗
              </button>
            </div>
          </>
        )}

        {directorDialog === 'png-tester' && (
          <>
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2536] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#5CE1E6] uppercase">
                  LOCAL PNG RIG INJECTOR // 1-CHAR-1-PNG
                </p>
                <h2 id="director-dialog-title" className="mt-0.5 font-brand text-2xl font-bold text-[#FAF7F0]">
                  Inject Transparent PNGs for {activeGame.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close local PNG rig injector"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#364159] bg-[#161C2B] text-[#F5F3EE] transition-colors hover:border-[#5CE1E6]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              <p className="text-sm text-[#B8C0D0]">
                Drop any isolated transparent PNG from your computer onto a slot below to test live 3D parallax and pixel-alpha hover immediately. To keep it permanently, replace the file inside{' '}
                <code className="font-mono-tech text-xs text-[#5CE1E6]">public/characters/{activeGame.slug}/</code>.
              </p>

              {uploadError && (
                <p
                  role="alert"
                  className="rounded-md border border-[#E5C158] bg-[#E5C158]/15 px-3 py-2 text-sm font-medium text-[#FAF7F0]"
                >
                  {uploadError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeGame.characters.map((char) => {
                  const hasOverride = Boolean(customPngMap[char.id]);
                  const src = customPngMap[char.id] ?? char.pngPath;
                  const inputId = `png-upload-${char.id}`;
                  return (
                    <div
                      key={char.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleFilePick(char.id, e.dataTransfer.files[0]);
                      }}
                      className="flex items-center gap-4 rounded-xl border p-3.5 transition-colors"
                      style={{
                        backgroundColor: '#121622',
                        borderColor: hasOverride ? '#5CE1E6' : '#283145',
                      }}
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#080A0F] p-1">
                        <img
                          src={src}
                          alt={char.name}
                          className="h-full w-full object-contain object-bottom"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div>
                          <p className="truncate font-display text-base font-bold text-[#FAF7F0]">{char.name}</p>
                          <p className="truncate font-mono-tech text-[10px] text-[#8D97AB]">
                            /{activeGame.slug}/{char.slug}.png
                          </p>
                          <p className="mt-0.5 font-mono-tech text-[10px] font-bold text-[#5CE1E6]">
                            {hasOverride ? 'LIVE LOCAL PREVIEW ACTIVE' : 'OFFICIAL TRANSPARENT PNG'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={inputId}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#F7F4EE] px-3 font-mono-tech text-[10px] font-bold tracking-[0.12em] text-[#08090D] uppercase transition-[filter,transform] hover:brightness-95"
                          >
                            <Upload size={13} aria-hidden="true" />
                            <span>LOAD .PNG</span>
                          </label>
                          <input
                            id={inputId}
                            type="file"
                            accept="image/png,image/webp"
                            className="sr-only"
                            onChange={(e) => handleFilePick(char.id, e.target.files?.[0])}
                          />
                          {hasOverride && (
                            <button
                              type="button"
                              onClick={() => clearCustomPng(char.id)}
                              aria-label={`Reset ${char.name} local preview`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#364159] bg-[#181E2E] text-[#F5F3EE]"
                            >
                              <Trash2 size={14} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end border-t border-[#1E2536] bg-[#090C12] px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={close}
                className="inline-flex min-h-[44px] items-center rounded-md bg-[#5CE1E6] px-6 font-mono-tech text-[11px] font-bold tracking-[0.14em] text-[#08090D] uppercase"
              >
                RETURN TO STAGE
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
