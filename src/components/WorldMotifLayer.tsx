import type { CharacterSlot, GameWorld } from '../data/games';

interface WorldMotifLayerProps {
  world: GameWorld;
  activeCharacter: CharacterSlot | null;
}

export function WorldMotifLayer({ world, activeCharacter }: WorldMotifLayerProps) {
  const accent = world.theme.accent;

  switch (world.motifKind) {
    case 'wuwa-tacet':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[6%] top-[-4%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(232,198,122,0.23) 0%, rgba(201,151,70,0.08) 46%, transparent 72%)',
            }}
          />
          <div
            className="absolute left-[30%] top-[24%] w-[38vw] max-w-[540px] aspect-square rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(92,214,255,0.22) 0%, rgba(76,201,240,0.07) 48%, transparent 72%)',
            }}
          />

          <div className="absolute inset-y-0 left-6 lg:left-14 w-px bg-[#D4AF6A]/15" />
          <div className="absolute inset-y-0 right-6 lg:right-14 w-px bg-[#D4AF6A]/15" />
          <div className="absolute inset-x-6 lg:inset-x-14 top-[59%] h-px bg-[#E8C67A]/18" />

          <div className="hidden lg:flex absolute left-4 top-[24%] flex-col items-center gap-3 select-none">
            <span className="font-cjk text-lg font-bold leading-[1.2] text-[#E8C67A]/65 whitespace-pre-line text-center">
              {world.cjkStamp}
            </span>
            <span className="h-24 w-px bg-[#E8C67A]/30" />
            <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#93A0B5] whitespace-pre-line text-center">
              {world.freqStamp}
            </span>
          </div>

          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <g className="motif-spin-slow">
              <circle cx="994" cy="408" r="348" stroke="#D4AF6A" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="6 10" />
            </g>
            <g className="motif-spin-reverse">
              <path d="M1230 272 A270 270 0 1 1 760 544" stroke="#E8C67A" strokeOpacity="0.45" strokeWidth="1.6" />
              <circle cx="994" cy="408" r="180" stroke="#7EE8FA" strokeOpacity="0.22" strokeWidth="1" />
            </g>
            <path
              data-draw-path="true"
              d="M656 209 L802 209 L828 176 L854 209 L898 209 L932 150 L966 209 L996 110 L1026 209 L1060 150 L1094 209 L1138 209 L1164 176 L1190 209 L1336 209 M996 308 L966 209 L996 110 L1026 209 Z M932 268 L898 209 L932 150 L966 209 Z M1060 268 L1026 209 L1060 150 L1094 209 Z"
              stroke="#F0CE82"
              strokeOpacity="0.82"
              strokeWidth="2.1"
              fill="#E8C67A"
              fillOpacity="0.09"
            />
            <path
              data-draw-path="true"
              d="M56 534 L490 534 Q530 510 570 534 T650 534 T730 514 T810 534 T890 554 T970 534 T1050 518 T1130 534 L1384 534"
              stroke="#E8C67A"
              strokeOpacity="0.38"
              strokeWidth="1.5"
            />
            <path className="motif-sparkle" d="M996 90 L1000 104 L1014 108 L1000 112 L996 126 L992 112 L978 108 L992 104 Z" fill="#FFF0C4" />
            <path className="motif-sparkle motif-delay-1" d="M594 244 L597 255 L608 258 L597 261 L594 272 L591 261 L580 258 L591 255 Z" fill="#7EE8FA" />
            <path className="motif-sparkle motif-delay-2" d="M1326 210 L1329 220 L1339 223 L1329 226 L1326 236 L1323 226 L1313 223 L1323 220 Z" fill="#E8C67A" />
          </svg>
        </div>
      );

    case 'cyberpunk-kiroshi':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-[8%] top-[12%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(243,230,0,0.14) 0%, rgba(243,230,0,0.04) 48%, transparent 72%)' }}
          />
          <div
            className="absolute right-[18%] top-[6%] w-[38vw] max-w-[520px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(0,240,255,0.2) 0%, rgba(0,240,255,0.05) 48%, transparent 72%)' }}
          />
          <div
            className="absolute right-[-4%] top-[14%] w-[34vw] max-w-[460px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,42,75,0.22) 0%, rgba(255,42,75,0.06) 50%, transparent 72%)' }}
          />

          <span
            className="hidden md:block absolute right-[5%] top-[2%] select-none font-bold leading-[0.84] tracking-[0.02em] text-[#FF2A4B]/20"
            style={{ fontFamily: "'Saira Condensed', sans-serif", fontSize: 'clamp(10rem, 23vw, 21rem)' }}
          >
            2077
          </span>

          <div className="absolute left-0 top-[27%] h-1 w-[62%] bg-[#00F0FF]/28" />
          <div className="absolute right-0 top-[28.5%] h-2 w-[48%] bg-[#FF2A4B]/22" />
          <div className="absolute left-[10%] top-[49%] h-[3px] w-[36%] bg-[#F3E600]/32" />
          <div className="absolute right-0 top-[41%] h-[5px] w-[32%] bg-[#00F0FF]/20" />
          <div className="hidden lg:block absolute right-[6%] top-[13%] h-[48%] w-[20%] border border-dashed border-[#FF2A4B]/40 bg-[#FF2A4B]/[0.05]" />

          <div className="hidden lg:block absolute left-[52%] top-[10%] h-[58%] w-[26%] overflow-hidden opacity-60">
            <div className="motif-scan-sweep h-16 w-full bg-gradient-to-b from-transparent via-[#00F0FF]/30 to-transparent" />
          </div>

          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
            <path d="M36 110 L36 76 L70 76" stroke="#FF2A4B" strokeWidth="2" />
            <path d="M1370 76 L1404 76 L1404 110" stroke="#00F0FF" strokeWidth="2" />
            <path d="M36 810 L36 844 L70 844" stroke="#FF2A4B" strokeWidth="2" />
            <path d="M1370 844 L1404 844 L1404 810" stroke="#00F0FF" strokeWidth="2" />
          </svg>

          {/* Live Kiroshi Target Lock HUD dynamically synced with hovered/focused runner */}
          <div className="hidden lg:flex absolute left-[24%] top-[14%] items-center gap-2.5 z-20">
            <div className="relative flex h-8 w-8 items-center justify-center">
              <span className="motif-spin-slow absolute inset-0 rounded-full border border-dashed border-[#00F0FF]" />
              <span className="h-2 w-2 rounded-full bg-[#FF2A4B]" />
            </div>
            <div className="font-mono-tech leading-tight">
              <div className="text-[10px] font-bold tracking-[0.14em] text-[#00F0FF]">
                SCAN // {(activeCharacter?.name ?? 'V').toUpperCase()}
              </div>
              <div className="text-[9px] tracking-[0.1em] text-[#E6EAF2]/85">
                {(activeCharacter?.faction ?? 'AFTERLIFE').toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      );

    case 'asftu-storybook':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[-4%] top-[-10%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(242,168,87,0.34) 0%, rgba(239,169,95,0.12) 48%, transparent 72%)' }}
          />
          <div
            className="absolute left-[-8%] top-[-8%] w-[42vw] max-w-[600px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(140,174,212,0.16) 0%, transparent 70%)' }}
          />

          <div className="absolute inset-y-0 left-10 lg:left-[88px] w-[1.5px] bg-[#C84B31]/25" />
          <div className="absolute inset-y-0 left-11 lg:left-[94px] w-px bg-[#C84B31]/12" />
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 69px, rgba(122, 95, 78, 0.11) 69px, rgba(122, 95, 78, 0.11) 70px)',
              backgroundPositionY: '126px',
            }}
          />

          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <rect x="1346" y="76" width="12" height="760" fill="#4A362B" fillOpacity="0.16" />
            <rect x="1294" y="118" width="116" height="7" fill="#4A362B" fillOpacity="0.22" />
            <rect x="1304" y="156" width="96" height="6" fill="#4A362B" fillOpacity="0.18" />
            <path data-draw-path="true" d="M0 140 Q420 228 860 168 T1350 120" stroke="#4D372B" strokeOpacity="0.32" strokeWidth="1.5" />
            <path data-draw-path="true" d="M0 170 Q450 250 880 192 T1350 158" stroke="#4D372B" strokeOpacity="0.24" strokeWidth="1.3" />
            <g transform="translate(674, 154)">
              <path d="M8 24 C8 16 10 11 12 6 L15 11 L20 11 L23 6 C25 11 26 16 26 24 Z" fill="#4A352A" />
              <path className="motif-cat-tail" d="M23 23 Q31 28 28 38" stroke="#4A352A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </g>
            <path className="motif-sparkle" d="M844 92 L847 101 L856 104 L847 107 L844 116 L841 107 L832 104 L841 101 Z" fill="#D9822B" />
            <path className="motif-sparkle motif-delay-1" d="M1062 134 L1065 141 L1072 144 L1065 147 L1062 154 L1059 147 L1052 144 L1059 141 Z" fill="#B83227" />
          </svg>

          <div className="hidden lg:flex absolute left-[50%] top-[12%] flex-col items-center gap-1.5 z-10">
            <div
              className="motif-float-book relative flex h-[76px] w-[58px] items-center justify-center rounded-[5px] border-2 border-[#7A1D16] bg-[#B83227] shadow-lg"
              style={{ boxShadow: '0 10px 22px rgba(74,36,24,0.22)' }}
            >
              <span className="absolute inset-y-0 left-2 w-[5px] bg-[#8A1E17]" />
              <span className="h-[52px] w-[32px] rounded-[2px] border border-[#F4CF7B]/60 ml-2 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 20 20" fill="#F4CF7B">
                  <path d="M10 1 L12 8 L19 10 L12 12 L10 19 L8 12 L1 10 L8 8 Z" />
                </svg>
              </span>
              <span className="absolute -bottom-3 right-2 h-4 w-1.5 bg-[#F2C86B]" />
            </div>
            <span className="font-handwritten text-xl font-bold text-[#9E3121] -rotate-3">Raya&apos;s Red Book ↑</span>
          </div>
        </div>
      );

    case 'elden-rune':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[10%] top-[4%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(221,181,96,0.2) 0%, rgba(168,130,214,0.08) 46%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <g className="motif-spin-slow">
              <circle cx="990" cy="400" r="240" stroke="#DDB560" strokeOpacity="0.34" strokeWidth="2" />
              <circle cx="990" cy="300" r="145" stroke="#DDB560" strokeOpacity="0.28" strokeWidth="1.5" />
              <circle cx="910" cy="445" r="145" stroke="#DDB560" strokeOpacity="0.24" strokeWidth="1.5" />
              <circle cx="1070" cy="445" r="145" stroke="#DDB560" strokeOpacity="0.24" strokeWidth="1.5" />
            </g>
            <path data-draw-path="true" d="M990 120 L990 680" stroke="#DDB560" strokeOpacity="0.48" strokeWidth="2" />
            <path data-draw-path="true" d="M840 530 Q990 620 1140 530" stroke="#DDB560" strokeOpacity="0.45" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'hsr-express':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[8%] top-[2%] w-[52vw] max-w-[740px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.22) 0%, rgba(232,196,118,0.12) 48%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <line x1="560" y1="68" x2="560" y2="832" stroke="#E8C476" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="8 8" />
            <g className="motif-spin-slow">
              <ellipse cx="990" cy="420" rx="360" ry="165" transform="rotate(-18 990 420)" stroke="#E8C476" strokeOpacity="0.34" strokeWidth="1.4" />
              <ellipse cx="990" cy="420" rx="280" ry="280" stroke="#A288FF" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="5 9" />
            </g>
            <path className="motif-sparkle" d="M560 156 L566 178 L588 184 L566 190 L560 212 L554 190 L532 184 L554 178 Z" fill="#E8C476" />
          </svg>
        </div>
      );

    case 'valorant-protocol':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Crimson V-Wing Diagonal Architecture matching PairDraw 06 v2 */}
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <path d="M945 0 L1440 0 L1440 900 L710 900 Z" fill="#FF4655" fillOpacity="0.11" />
            <path
              data-draw-path="true"
              d="M780 84 L955 494 L1020 494 L845 84 Z M1190 84 L1010 384 L1082 384 L1262 84 Z"
              fill="#FF4655"
              fillOpacity="0.14"
              stroke="#FF4655"
              strokeOpacity="0.34"
              strokeWidth="1.5"
            />
          </svg>
          <span
            className="hidden lg:block absolute right-[10%] top-[6%] select-none font-bold leading-[0.85] text-[#0F1923]/[0.05]"
            style={{ fontFamily: "'Saira Condensed', sans-serif", fontSize: 'clamp(10rem, 20vw, 17rem)' }}
          >
            VLT
          </span>
        </div>
      );

    case 'limbus-clock':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-[#C8282E]" />
          <div
            className="absolute right-[10%] top-[4%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(200,40,46,0.22) 0%, rgba(224,166,62,0.08) 46%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <g className="motif-spin-slow">
              <circle cx="975" cy="416" r="320" stroke="#C8282E" strokeOpacity="0.38" strokeWidth="2" />
              <circle cx="975" cy="416" r="260" stroke="#E0A63E" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="10 8" />
            </g>
            <path data-draw-path="true" d="M975 416 L975 186 M975 416 L1075 352" stroke="#E0A63E" strokeOpacity="0.55" strokeWidth="3.5" />
            <path data-draw-path="true" d="M540 530 L800 430 L1080 375 L1400 220" stroke="#D6323A" strokeOpacity="0.44" strokeWidth="2" strokeDasharray="14 6" />
          </svg>
        </div>
      );

    case 'mhr-kamura':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#B83626]" />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <circle cx="995" cy="398" r="280" fill="#C83B2B" fillOpacity="0.17" />
            <circle cx="995" cy="398" r="316" stroke="#B83626" strokeOpacity="0.34" strokeWidth="1.5" strokeDasharray="12 8" className="motif-spin-slow" />
            <circle cx="995" cy="398" r="240" stroke="#A67C3E" strokeOpacity="0.28" strokeWidth="1" />
            <path data-draw-path="true" d="M560 196 Q970 86 1380 192" stroke="#2D251E" strokeOpacity="0.15" strokeWidth="2.4" />
          </svg>

          {/* Vertical Kamura Village Kanji Calligraphy on Right Margin */}
          <div className="hidden lg:flex absolute right-20 top-[20%] flex-col items-center gap-1 select-none font-cjk text-3xl font-bold text-[#8C281C]/22">
            <span>神</span>
            <span>火</span>
            <span>の</span>
            <span>里</span>
          </div>
        </div>
      );

    case 'zzz-vhs':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[8%] top-[6%] w-[42vw] max-w-[580px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(200,255,0,0.16) 0%, rgba(255,107,43,0.08) 46%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <g className="motif-spin-vhs">
              <circle cx="840" cy="400" r="145" stroke="#C8FF00" strokeOpacity="0.26" strokeWidth="3" />
              <circle cx="840" cy="400" r="62" stroke="#C8FF00" strokeOpacity="0.46" strokeWidth="3" strokeDasharray="12 12" />
            </g>
            <g className="motif-spin-vhs">
              <circle cx="1150" cy="400" r="145" stroke="#FF6B2B" strokeOpacity="0.26" strokeWidth="3" />
              <circle cx="1150" cy="400" r="62" stroke="#FF6B2B" strokeOpacity="0.46" strokeWidth="3" strokeDasharray="12 12" />
            </g>
            <path d="M680 230 L1320 230 L1320 570 L680 570 Z" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'ff7-materia':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-[10%] top-[8%] w-[44vw] max-w-[640px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(29,233,182,0.14) 0%, rgba(14,165,233,0.08) 48%, transparent 72%)' }}
          />
          <div
            className="absolute right-[2%] top-[8%] w-[38vw] max-w-[540px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.13) 0%, rgba(46,232,182,0.08) 48%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <path d="M580 0 L1440 0 L1440 900 L460 900 Z" fill="#07131E" fillOpacity="0.45" />
            <path d="M593 0 L565 900" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="200" cy="290" r="170" stroke="#2EE8B6" strokeOpacity="0.14" strokeWidth="1.5" />
            <path data-draw-path="true" d="M168 305 Q260 180 400 124" stroke="#38BDF8" strokeOpacity="0.24" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'warframe-orokin':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute right-[8%] top-[4%] w-[48vw] max-w-[680px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.16) 0%, rgba(92,225,230,0.08) 46%, transparent 72%)' }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <g className="motif-spin-slow">
              <circle cx="970" cy="420" r="295" stroke="#D4AF37" strokeOpacity="0.34" strokeWidth="1.5" />
              <circle cx="970" cy="420" r="235" stroke="#F3E2A9" strokeOpacity="0.22" strokeWidth="1" />
              <circle cx="970" cy="420" r="175" stroke="#5CE1E6" strokeOpacity="0.25" strokeWidth="1" />
            </g>
            <path
              data-draw-path="true"
              d="M970 172 L1012 300 L1135 260 L1040 365 L1100 460 L970 395 L840 460 L900 365 L805 260 L928 300 Z"
              stroke="#D4AF37"
              strokeOpacity="0.34"
              strokeWidth="1.6"
            />
          </svg>
        </div>
      );

    case 'fc26-pitch':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-[38%] top-[-14%] w-[52vw] max-w-[740px] aspect-square rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(181,255,0,0.14) 0%, rgba(0,230,118,0.06) 46%, transparent 72%)' }}
          />
          <span
            className="hidden md:block absolute right-[10%] top-[6%] select-none font-bold leading-[0.85] text-[#B5FF00]/[0.07]"
            style={{ fontFamily: "'Saira Condensed', sans-serif", fontSize: 'clamp(11rem, 22vw, 19rem)' }}
          >
            26
          </span>
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <path data-draw-path="true" d="M970 105 L1325 715 L615 715 Z" stroke="#B5FF00" strokeOpacity="0.32" strokeWidth="2" />
            <path d="M970 160 L1260 660 L680 660 Z" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="565" y1="445" x2="1385" y2="445" stroke="#B5FF00" strokeOpacity="0.16" strokeWidth="1" />
            <circle cx="975" cy="445" r="120" stroke="#B5FF00" strokeOpacity="0.18" strokeWidth="1" />
          </svg>
        </div>
      );

    case 'roblox-studio':
    default:
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(0, 116, 255, 0.24) 1.5px, transparent 1.5px)',
              backgroundSize: '36px 36px',
            }}
          />
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
            <rect
              x="760"
              y="158"
              width="410"
              height="410"
              rx="18"
              transform="rotate(16 965 363)"
              stroke="#0074FF"
              strokeOpacity="0.14"
              strokeWidth="48"
            />
            <rect
              x="800"
              y="198"
              width="330"
              height="330"
              rx="10"
              transform="rotate(16 965 363)"
              stroke={accent}
              strokeOpacity="0.22"
              strokeWidth="2"
            />
          </svg>
        </div>
      );
  }
}

export function WorldHudLayer({ world }: { world: GameWorld }) {
  switch (world.motifKind) {
    case 'hsr-express':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute right-24 top-20 w-[196px] flex-col gap-1.5 font-mono-tech">
            <span className="text-[9px] font-bold tracking-[0.18em] text-[#E8C476] uppercase">ACTION ORDER</span>
            {[
              { name: 'ACHERON', av: '0 AV', active: true, color: '#A288FF' },
              { name: 'FIREFLY', av: '14 AV', active: false, color: '#5AF2C8' },
              { name: 'KAFKA', av: '28 AV', active: false, color: '#E8C476' },
            ].map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between rounded-xs border px-2.5 py-1.5 shadow-md"
                style={{
                  backgroundColor: row.active ? 'rgba(18, 15, 42, 0.94)' : 'rgba(10, 12, 26, 0.88)',
                  borderColor: row.active ? row.color : 'rgba(232,196,118,0.28)',
                }}
              >
                <span className="text-[10px] font-bold tracking-[0.12em] text-[#F8F3E8]">{row.name}</span>
                <span className="text-[10px] font-bold" style={{ color: row.color }}>
                  {row.av}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'valorant-protocol':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden md:flex absolute left-1/2 top-20 -translate-x-1/2 items-center overflow-hidden rounded-xs bg-[#0F1923] shadow-lg">
            <span className="bg-[#162432] px-3.5 py-1.5 font-display text-lg font-bold text-[#3CE8C5]">12</span>
            <span className="flex items-center gap-1.5 bg-[#FF4655] px-4 py-1.5 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-white">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                <path d="M5 0 L10 10 L0 10 Z" />
              </svg>
              SPIKE · 00:38
            </span>
            <span className="bg-[#162432] px-3.5 py-1.5 font-display text-lg font-bold text-[#FF8A93]">10</span>
          </div>
        </div>
      );

    case 'limbus-clock':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute left-[46%] top-20 items-center gap-2.5 rounded-xs border border-[#7A362F] bg-[#180D10]/95 px-3.5 py-1.5 shadow-lg">
            <span className="rounded-full border border-[#38BDF8] bg-[#0E304A] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#7DD3FC]">
              SP +45
            </span>
            <span className="flex items-center gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="h-2.5 w-2.5 rounded-full bg-[#F5B82E]" />
              ))}
            </span>
            <span className="font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#F5B82E]">
              DOMINATING · 24
            </span>
          </div>

          <div className="hidden xl:flex absolute right-24 bottom-6 items-center gap-3 rounded-xs border border-[#6E302F] bg-[#140B0D]/95 px-3.5 py-2 font-mono-tech shadow-lg">
            <span className="text-[9px] font-bold tracking-[0.14em] text-[#E0A63E]">E.G.O</span>
            <div className="flex items-center gap-1.5">
              {[
                { c: '#C92A2A', t: '#FFF', n: '4' },
                { c: '#E8590C', t: '#FFF', n: '3' },
                { c: '#D99100', t: '#0A0607', n: '2' },
                { c: '#2F9E44', t: '#FFF', n: '5' },
                { c: '#1098AD', t: '#FFF', n: '3' },
                { c: '#1971C2', t: '#FFF', n: '4' },
                { c: '#7048E8', t: '#FFF', n: '2' },
              ].map((sin, i) => (
                <span
                  key={i}
                  className="rounded-xs px-1.5 py-0.5 text-[9px] font-bold"
                  style={{ backgroundColor: sin.c, color: sin.t }}
                >
                  {sin.n}
                </span>
              ))}
            </div>
          </div>
        </div>
      );

    case 'mhr-kamura':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute left-1/2 top-20 -translate-x-1/2 items-center gap-4 rounded-sm border border-[#D5C6AB] bg-[#FAF6EC]/96 px-4 py-2 shadow-sm">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tech text-[8px] font-bold text-[#2B7A4B]">HP</span>
                <span className="h-1.5 w-20 rounded-xs bg-[#2F9E5B]" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tech text-[8px] font-bold text-[#B57B14]">ST</span>
                <span className="h-1.5 w-16 rounded-xs bg-[#E0A624]" />
              </div>
            </div>
            <span className="h-6 w-px bg-[#D5C6AB]" />
            <div className="flex flex-col gap-1">
              <span className="font-mono-tech text-[8px] font-bold tracking-[0.12em] text-[#4A4239]">SHARPNESS · WHITE</span>
              <div className="flex overflow-hidden rounded-xs border border-[#2D251E]">
                <span className="h-1.5 w-3.5 bg-[#D6323A]" />
                <span className="h-1.5 w-3.5 bg-[#EA7B2A]" />
                <span className="h-1.5 w-3.5 bg-[#EAB82A]" />
                <span className="h-1.5 w-4 bg-[#36A14D]" />
                <span className="h-1.5 w-4 bg-[#2B7CE0]" />
                <span className="h-1.5 w-4 bg-white" />
              </div>
            </div>
            <span className="h-6 w-px bg-[#D5C6AB]" />
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-[#18A3A8] bg-[#E6F7F7]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#18A3A8]" />
                </span>
              ))}
            </div>
          </div>
        </div>
      );

    case 'zzz-vhs':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute right-24 bottom-7 flex-col items-end gap-1.5 font-mono-tech">
            <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#F5F7FA]">
              <span className="motif-rec-blink h-2.5 w-2.5 rounded-full bg-[#FF3B30]" />
              <span>REC · 00:42:18</span>
            </div>
            <span className="rounded-xs bg-[#C8FF00] px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-[#0E1016] shadow-md">
              3000 dB MAXIMUM
            </span>
          </div>
        </div>
      );

    case 'ff7-materia':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute right-24 top-20 items-center gap-2.5 rounded-xs border border-[#2B6799] bg-[#0A1B2E]/95 px-3.5 py-1.5 shadow-md">
            <span className="font-mono-tech text-[9px] font-bold tracking-[0.16em] text-[#8FD6FF]">MATERIA</span>
            <span className="flex items-center">
              <span className="motif-mako-pulse h-3 w-3 rounded-full border border-[#A7FDE4] bg-[#2EE8B6]" />
              <span className="h-[3px] w-2 bg-[#7CA1B4]" />
              <span className="motif-mako-pulse motif-delay-1 h-3 w-3 rounded-full border border-[#BAE6FD] bg-[#38BDF8]" />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-[#E9D5FF] bg-[#C084FC]" />
              <span className="h-3 w-3 rounded-full border border-[#FDE68A] bg-[#F59E0B]" />
            </span>
          </div>

          <div className="hidden xl:flex absolute right-16 bottom-6 w-[294px] flex-col gap-1 rounded-xs border border-[#2D78B8] bg-[#071930]/96 px-3 py-1.5 shadow-xl">
            {[
              { name: 'CLOUD', hp: 'HP 4820', mp: 'MP 118', atb2: 100, limit: 88 },
              { name: 'TIFA', hp: 'HP 4190', mp: 'MP 096', atb2: 64, limit: 58 },
            ].map((member, idx) => (
              <div
                key={member.name}
                className={`flex items-center justify-between gap-1.5 ${idx === 1 ? 'border-t border-[#1B4673] pt-1' : ''}`}
              >
                <span className="font-display text-[11px] font-bold tracking-[0.08em] text-white">{member.name}</span>
                <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
                  <span className="font-bold text-[#3CF4BC]">{member.hp}</span>
                  <span className="text-[#7FD8FF]">{member.mp}</span>
                  <span className="flex items-center gap-0.5">
                    <span className="h-1.5 w-6 rounded-[1px] bg-[#38BDF8]" />
                    <span className="h-1.5 w-6 overflow-hidden rounded-[1px] bg-[#13395A]">
                      <span className="block h-full bg-[#38BDF8]" style={{ width: `${member.atb2}%` }} />
                    </span>
                  </span>
                  <span className="h-1.5 w-5 overflow-hidden rounded-[1px] bg-[#4A2506]">
                    <span className="block h-full bg-[#F59E0B]" style={{ width: `${member.limit}%` }} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'warframe-orokin':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute right-24 top-20 items-center gap-3 rounded-xs border border-[#D4AF37] bg-[#121420]/95 px-3.5 py-1.5 shadow-md">
            <span className="font-display text-xs font-bold tracking-[0.14em] text-[#F3E2A9]">MR 30</span>
            <div className="flex flex-col gap-1 font-mono-tech text-[9px]">
              <div className="flex items-center gap-1.5">
                <span className="h-1 w-12 rounded-xs bg-[#5CE1E6]" />
                <span className="text-[#5CE1E6]">1420</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1 w-10 rounded-xs bg-[#E04856]" />
                <span className="text-[#F2A7AE]">980</span>
              </div>
            </div>
          </div>

          <div className="hidden xl:flex absolute right-24 bottom-6 items-center gap-4 rounded-xs border border-[#363142] bg-[#0E101A]/96 px-3.5 py-2 shadow-xl">
            <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold">
              {['1', '2', '3', '4'].map((slot, i) => (
                <span
                  key={slot}
                  className="flex h-7 w-7 items-center justify-center rounded-xs border"
                  style={{
                    backgroundColor: i === 3 ? '#E5C158' : '#191D2E',
                    borderColor: i === 0 ? '#5CE1E6' : '#D4AF37',
                    color: i === 3 ? '#0A0B12' : i === 0 ? '#5CE1E6' : '#F3E2A9',
                  }}
                >
                  {slot}
                </span>
              ))}
            </div>
            <div className="flex flex-col items-end gap-1 font-mono-tech">
              <span className="text-[10px] font-bold tracking-[0.14em] text-[#5CE1E6]">REDLINE 100%</span>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-16 rounded-xs bg-[#5CE1E6]" />
                <span className="text-[10px] text-[#F7F2E4]">425</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'fc26-pitch':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:block absolute left-[68%] top-[13%] -translate-x-1/2 motif-float-book">
            <svg width="24" height="18" viewBox="0 0 26 20" fill="#B5FF00">
              <path d="M0 0 L26 0 L13 20 Z" />
            </svg>
          </div>

          <div className="hidden lg:flex absolute right-24 top-20 items-center overflow-hidden rounded-xs border border-[#294030] bg-[#0E1711]/95 shadow-lg">
            <span className="bg-[#B5FF00] px-2.5 py-1.5 font-display text-xs font-bold tracking-[0.12em] text-[#060B08]">
              LIVE
            </span>
            <span className="flex items-center gap-2.5 px-3 py-1.5">
              <span className="font-display text-sm font-bold tracking-[0.06em] text-white">KZU 3 - 1 PRO</span>
              <span className="font-mono-tech text-[11px] font-bold text-[#B5FF00]">90+2&apos;</span>
            </span>
          </div>

          <div className="hidden xl:flex absolute right-24 bottom-20 items-center gap-4 rounded-xs border border-[#28422F] bg-[#0D1610]/96 px-4 py-2 shadow-xl">
            <span className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#B5FF00]">
              <svg width="10" height="9" viewBox="0 0 10 9" fill="#B5FF00">
                <path d="M5 0 L10 9 L0 9 Z" />
              </svg>
              QUICK STEP+
            </span>
            <span className="flex items-center gap-3.5 font-display text-base font-bold text-white">
              <span>PAC 97</span>
              <span>SHO 90</span>
              <span>DRI 92</span>
              <span className="text-[#B5FF00]">OVR 91</span>
            </span>
            <span className="font-mono-tech text-[10px] text-[#8BA593]">4-3-3 · CHEM 33/33</span>
          </div>
        </div>
      );

    case 'roblox-studio':
      return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[26] overflow-hidden">
          <div className="hidden lg:flex absolute right-24 top-20 items-center gap-2.5 rounded-md border border-[#CBD5E1] bg-white/95 px-3.5 py-1.5 font-mono-tech text-[10px] shadow-xs">
            <span className="font-bold text-[#E11D48]">X</span>
            <span className="font-bold text-[#16A34A]">Y</span>
            <span className="font-bold text-[#0074FF]">Z</span>
            <span className="h-3 w-px bg-[#CBD5E1]" />
            <span className="font-bold text-[#334155]">R15 RIG · 60FPS</span>
          </div>

          <div className="hidden xl:flex absolute right-24 bottom-12 items-center gap-4 rounded-md border border-[#CBD5E1] bg-white/95 px-4 py-2 font-mono-tech text-[10px] shadow-xs">
            <span className="font-bold text-[#0F172A]">Anchored: true</span>
            <span className="text-[#0066E0]">CFrame.Angles(0, 16, 0)</span>
          </div>
        </div>
      );

    default:
      return null;
  }
}
