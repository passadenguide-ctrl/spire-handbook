import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface SpireCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Enable crimson hard shadow + gold border on hover. */
  interactive?: boolean;
  /** Kept for API compatibility; SVG leadwork lattice removed under Mignola & Stone. */
  lattice?: boolean;
  /** Kept for API compatibility; blur removed under Mignola & Stone. */
  blur?: boolean;
}

/**
 * Mignola & Adrian Stone surface container:
 * Strict 0px geometry, ink-charcoal `#16161A` fill, `border-2 border-stone-slate`,
 * hard offset ink shadow, and optional hover crimson shadow.
 */
export const SpireCard: React.FC<SpireCardProps> = ({
  children,
  interactive = true,
  lattice: _lattice,
  blur: _blur,
  className = '',
  ...rest
}) => {
  const { isGoingDark } = useTheme();
  const hoverClass = interactive
    ? isGoingDark
      ? 'hover:border-[#38bdf8] hover:shadow-[8px_8px_0px_#000000] transition-colors duration-100'
      : 'hover:border-spire-gold hover:crimson-shadow transition-colors duration-100'
    : '';

  return (
    <div
      className={`relative rounded-none border-2 ${
        isGoingDark
          ? 'bg-gradient-to-b from-[#0d1730] via-[#081022] to-[#040812] border-black shadow-[5px_5px_0px_#000000] text-[#e2e8f0]'
          : 'bg-ink-charcoal border-stone-slate ink-shadow text-bone-parchment'
      } ${hoverClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export const SpireGlassSurface = SpireCard;
export default SpireCard;
