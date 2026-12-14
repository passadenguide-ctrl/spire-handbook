import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

/**
 * Dual-mode `GOING DARK` switch:
 * - Default Mignola & Adrian Stone mode: sharp .chamfer-btn with ink-charcoal & spire-gold.
 * - Going Dark active: Original Spire Corebook Indigo button preserved from main branch.
 */
export const GoingDarkButton: React.FC = () => {
  const { isGoingDark, toggleTheme } = useTheme();

  const title = isGoingDark
    ? 'Вернуться в классическую палитру Mignola & Stone'
    : 'Активировать режим шпионского архива (Indigo / Mignola Noir)';

  return (
    <button
      id="going-dark-btn"
      type="button"
      onClick={toggleTheme}
      aria-pressed={isGoingDark}
      title={title}
      className={`inline-flex items-center gap-1.5 xl:gap-2 px-2.5 py-1.5 xl:px-4 xl:py-2 font-mono text-[10px] xl:text-[12px] font-bold uppercase tracking-wider transition-colors duration-100 shrink-0 cursor-pointer rounded-none ${
        isGoingDark
          ? 'bg-[#0f1b38] text-[#f8fafc] border-2 border-[#38bdf8] shadow-[3px_3px_0_#000000] hover:bg-[#16274f]'
          : 'chamfer-btn bg-ink-charcoal text-bone-parchment border border-spire-gold xl:border-2 hover:bg-spire-gold hover:text-ink-void'
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-2 h-2 shrink-0 ${
          isGoingDark
            ? 'rounded-full bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'
            : 'rounded-none bg-hellboy-crimson'
        }`}
      />
      <span>GOING DARK</span>
    </button>
  );
};

export default GoingDarkButton;
