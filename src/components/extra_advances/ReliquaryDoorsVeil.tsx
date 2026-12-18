import React from 'react';

interface ReliquaryDoorsVeilProps {
  /** Whether the double iron doors are closed over the artwork. */
  isCovered: boolean;
  /** Incremented whenever the doors crack open to replay seal break + seam flash. */
  openTrigger: number;
  /** Theme flag (true = Going Dark indigo/cyan, false = Classic crimson/gold). */
  isGoingDark: boolean;
  /** Primary stamp label centered on the closed seal. */
  stampText?: string;
  /** Secondary bracketed tag under the seal. */
  subtitleText?: string;
  /** Hint below the tag. */
  hintText?: string;
}

export const ReliquaryDoorsVeil: React.FC<ReliquaryDoorsVeilProps> = ({
  isCovered,
  openTrigger,
  isGoingDark,
  stampText = 'СОВЕРШЕННО СЕКРЕТНО',
  subtitleText = '[ЗАТВОР ЗАКРЫТ]',
  hintText = 'НАЖМИТЕ ДЛЯ ВВОДА КОДОВОГО СЛОВА',
}) => {
  const doorHatch = isGoingDark
    ? 'repeating-linear-gradient(-45deg, rgba(148,163,184,0.04) 0px, rgba(148,163,184,0.04) 4px, transparent 4px, transparent 10px)'
    : 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 4px, transparent 4px, transparent 10px)';

  const rivetClass = isGoingDark ? 'bg-[#38bdf8]/75' : 'bg-spire-gold/75';
  const doorBgClass = isGoingDark ? 'bg-[#081226]' : 'bg-[#121216]';
  const seamBorderLeft = isGoingDark ? 'border-r-[#38bdf8]' : 'border-r-spire-gold';
  const seamBorderRight = isGoingDark ? 'border-l-[#38bdf8]' : 'border-l-spire-gold';

  return (
    <div
      className={`absolute inset-0 z-10 overflow-hidden select-none ${
        isCovered ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Left Heavy Iron Door */}
      <div
        aria-hidden="true"
        className={`absolute top-0 bottom-0 left-0 w-1/2 border-r-2 flex flex-col justify-between p-3 ${doorBgClass} ${seamBorderLeft}`}
        style={{
          backgroundImage: doorHatch,
          transform: isCovered ? 'translateX(0%)' : 'translateX(-104%)',
          transition: isCovered
            ? 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 700ms cubic-bezier(0.76, 0, 0.24, 1) 170ms',
          willChange: 'transform',
        }}
      >
        <div className="flex items-center justify-between">
          <span className={`w-2 h-2 ${rivetClass}`} />
          <span className={`w-1.5 h-1.5 ${rivetClass} opacity-60`} />
        </div>
        <div
          className={`my-auto h-32 border-l border-t border-b ml-1 ${
            isGoingDark ? 'border-[#1e315c]' : 'border-stone-slate'
          }`}
        />
        <div className="flex items-center justify-between">
          <span className={`w-2 h-2 ${rivetClass}`} />
          <span className={`w-1.5 h-1.5 ${rivetClass} opacity-60`} />
        </div>
      </div>

      {/* Right Heavy Iron Door */}
      <div
        aria-hidden="true"
        className={`absolute top-0 bottom-0 right-0 w-1/2 border-l-2 flex flex-col justify-between p-3 ${doorBgClass} ${seamBorderRight}`}
        style={{
          backgroundImage: doorHatch,
          transform: isCovered ? 'translateX(0%)' : 'translateX(104%)',
          transition: isCovered
            ? 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 700ms cubic-bezier(0.76, 0, 0.24, 1) 170ms',
          willChange: 'transform',
        }}
      >
        <div className="flex items-center justify-between">
          <span className={`w-1.5 h-1.5 ${rivetClass} opacity-60`} />
          <span className={`w-2 h-2 ${rivetClass}`} />
        </div>
        <div
          className={`my-auto h-32 border-r border-t border-b mr-1 ${
            isGoingDark ? 'border-[#1e315c]' : 'border-stone-slate'
          }`}
        />
        <div className="flex items-center justify-between">
          <span className={`w-1.5 h-1.5 ${rivetClass} opacity-60`} />
          <span className={`w-2 h-2 ${rivetClass}`} />
        </div>
      </div>

      {/* Vertical Center Seam Flash (fires when breaking open) */}
      {openTrigger > 0 && !isCovered && (
        <div
          key={`seam-${openTrigger}`}
          aria-hidden="true"
          className="spire-seam-flash"
        />
      )}

      {/* Center Wax / Brass Seal & Stamp */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center p-5 text-center pointer-events-none ${
          isCovered ? 'opacity-100 scale-100' : 'spire-seal-break'
        }`}
        style={{
          transition: isCovered
            ? 'opacity 320ms ease 260ms, transform 380ms cubic-bezier(0.22, 1, 0.36, 1) 260ms'
            : undefined,
        }}
      >
        {/* Octagonal Seal Sigil */}
        <svg
          viewBox="0 0 72 72"
          className="w-16 h-16 mb-3"
          aria-hidden="true"
        >
          <polygon
            points="36,3 63,19 63,53 36,69 9,53 9,19"
            fill={isGoingDark ? '#0a1530' : '#7A1415'}
            stroke={isGoingDark ? '#38bdf8' : '#C99A3B'}
            strokeWidth="2.5"
          />
          <polygon
            points="36,12 54,23 54,49 36,60 18,49 18,23"
            fill="none"
            stroke={isGoingDark ? '#7dd3fc' : '#E6DFD3'}
            strokeWidth="1.2"
            opacity="0.65"
          />
          <path
            d="M25 44 L29 27 L36 37 L43 27 L47 44 Z"
            fill={isGoingDark ? '#7dd3fc' : '#C99A3B'}
          />
        </svg>

        <div
          className={`px-3.5 py-1.5 border-2 font-condensed text-lg sm:text-xl font-bold uppercase tracking-[0.14em] whitespace-nowrap -rotate-3 ${
            isGoingDark
              ? 'bg-[#03050b]/95 border-[#38bdf8] text-[#f2f7ff] shadow-[4px_4px_0px_#000000]'
              : 'bg-ink-void/95 border-hellboy-crimson text-hellboy-crimson ink-shadow'
          }`}
        >
          {stampText}
        </div>

        <div
          className={`mt-3 px-2.5 py-1 border font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
            isGoingDark
              ? 'bg-[#03050b]/95 border-[#1e315c] text-[#7dd3fc]'
              : 'bg-ink-charcoal/95 border-stone-slate text-ash-muted'
          }`}
        >
          {subtitleText}
        </div>

        <span
          className={`mt-2 font-mono text-[10px] uppercase tracking-wider ${
            isGoingDark ? 'text-[#e2efff]/85' : 'text-spire-gold'
          }`}
        >
          {hintText}
        </span>
      </div>
    </div>
  );
};
