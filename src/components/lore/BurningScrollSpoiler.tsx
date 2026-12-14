import React, { useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';

interface BurningScrollSpoilerProps {
  phrase: string;
  orderNumber?: number | string;
}

interface EmberSpark {
  id: number;
  dir: -1 | 1;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

export const BurningScrollSpoiler: React.FC<BurningScrollSpoilerProps> = ({ phrase }) => {
  const { isGoingDark } = useTheme();
  const [burned, setBurned] = useState<boolean>(false);
  const [isBurning, setIsBurning] = useState<boolean>(false);
  const [sparks, setSparks] = useState<EmberSpark[]>([]);

  const handleIgnite = () => {
    if (burned || isBurning) return;

    const colors = isGoingDark
      ? ['#38BDF8', '#7DD3FC', '#C82829', '#FFFFFF']
      : ['#C82829', '#C99A3B', '#E6DFD3', '#FFFFFF'];
    const newSparks: EmberSpark[] = Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      dir: i % 2 === 0 ? -1 : 1,
      x: Math.random() * 45 + 5,
      y: (Math.random() - 0.5) * 36,
      size: Math.random() * 4 + 3,
      duration: Math.random() * 0.4 + 0.55,
      delay: Math.random() * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    setSparks(newSparks);
    setIsBurning(true);

    setTimeout(() => {
      setIsBurning(false);
      setBurned(true);
    }, 950);
  };

  const handleToggle = () => {
    if (burned) {
      setBurned(false);
      setIsBurning(false);
      setSparks([]);
    } else {
      handleIgnite();
    }
  };

  return (
    <div className="my-4 w-full select-none">
      {!burned ? (
        <div
          onClick={handleIgnite}
          className={`relative group cursor-pointer overflow-hidden border-2 py-7 sm:py-8 px-4 flex items-center justify-center transition-colors ${
            isGoingDark
              ? isBurning
                ? 'bg-[#0a1224] border-[#38bdf8] shadow-[4px_4px_0_#000000]'
                : 'bg-[#03050b] border-black shadow-[4px_4px_0_#000000] hover:border-[#38bdf8]'
              : isBurning
                ? 'bg-ink-void border-hellboy-crimson ink-shadow'
                : 'bg-ink-charcoal border-stone-slate ink-shadow hover:border-spire-gold'
          }`}
        >
          {/* Seam Line */}
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 pointer-events-none">
            <div className="border-t-2 border-dashed border-stone-slate" />
          </div>

          <span className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.2em] text-ash-muted pointer-events-none">
            ЗАСЕКРЕЧЕНО
          </span>
          <span className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.2em] text-spire-gold pointer-events-none">
            СЛОМАТЬ ПЕЧАТЬ
          </span>

          {isBurning && (
            <>
              <div
                className="absolute top-1/2 -translate-y-1/2 h-full pointer-events-none animate-burnSpreadLeft"
                style={{
                  right: '50%',
                  backgroundColor: isGoingDark ? '#38BDF8' : '#C82829',
                }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 h-full pointer-events-none animate-burnSpreadRight"
                style={{
                  left: '50%',
                  backgroundColor: isGoingDark ? '#38BDF8' : '#C82829',
                }}
              />
            </>
          )}

          {isBurning &&
            sparks.map(s => (
              <span
                key={s.id}
                className="absolute top-1/2 pointer-events-none"
                style={{
                  left: `calc(50% + ${s.dir * s.x}%)`,
                  top: `calc(50% + ${s.y}px)`,
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  backgroundColor: s.color,
                  animation: `sparkPop ${s.duration}s ease-out ${s.delay}s forwards`,
                }}
              />
            ))}

          {/* Angular Wax/Ink Seal Button */}
          <div className="relative z-20 flex items-center justify-center">
            <button
              type="button"
              aria-label="Открыть засекреченную фразу"
              className={`chamfer-btn relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center border-2 font-condensed text-2xl font-bold transition-colors ${
                isBurning
                  ? 'bg-spire-gold border-bone-parchment text-ink-void'
                  : 'bg-hellboy-crimson border-bone-parchment text-pure-white group-hover:bg-spire-gold group-hover:text-ink-void'
              }`}
            >
              <span className={isBurning ? 'animate-spin inline-block' : ''}>◈</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={handleToggle}
          title="Нажмите, чтобы запечатать обратно"
          className={`relative border-2 py-6 px-6 cursor-pointer text-center ${
            isGoingDark
              ? 'bg-[#03050b] border-black shadow-[6px_6px_0px_#000000]'
              : 'double-frame crimson-shadow bg-ink-void border-spire-gold'
          }`}
        >
          <span
            className={`font-condensed text-2xl sm:text-3xl lg:text-4xl font-bold tracking-wider uppercase ${
              isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
            }`}
          >
            {phrase}
          </span>
        </div>
      )}

      <style>{`
        @keyframes burnSpreadLeft {
          0% { width: 0%; opacity: 0.9; }
          100% { width: 52%; opacity: 0; }
        }
        @keyframes burnSpreadRight {
          0% { width: 0%; opacity: 0.9; }
          100% { width: 52%; opacity: 0; }
        }
        @keyframes sparkPop {
          0% { transform: scale(1) translateY(0); opacity: 1; }
          100% { transform: scale(0.2) translateY(-28px); opacity: 0; }
        }
        .animate-burnSpreadLeft {
          animation: burnSpreadLeft 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
        .animate-burnSpreadRight {
          animation: burnSpreadRight 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }
      `}</style>
    </div>
  );
};
