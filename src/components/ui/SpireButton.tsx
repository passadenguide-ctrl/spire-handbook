import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export type SpireButtonVariant = 'crimson' | 'clear' | 'subtle' | 'gold';
export type SpireButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpireButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  children: React.ReactNode;
  variant?: SpireButtonVariant;
  active?: boolean;
  size?: SpireButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
  pull?: boolean;
  asChild?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

const SIZE_CLASSES: Record<SpireButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[11px] md:text-[12px] gap-1.5',
  md: 'px-4 py-2 text-[12px] gap-2',
  lg: 'px-5 py-2.5 text-[13px] gap-2',
  xl: 'px-6 py-3 text-sm gap-2.5',
};

/**
 * Mignola & Adrian Stone angular action button (0px / .chamfer-btn).
 * Strict ink-void/charcoal/crimson/gold contrast with zero glassmorphism or rounded edges.
 */
export const SpireButton: React.FC<SpireButtonProps> = ({
  children,
  variant = 'clear',
  active = false,
  size = 'sm',
  icon,
  iconPosition = 'start',
  className = '',
  pull: _pull,
  asChild: _asChild,
  type = 'button',
  onClick,
  disabled,
  ...rest
}) => {
  const { isGoingDark } = useTheme();
  const effectiveVariant: SpireButtonVariant = active ? 'crimson' : variant;

  const variantClasses: Record<SpireButtonVariant, string> = isGoingDark
    ? {
        crimson: 'bg-[#b91c1c] text-white border-2 border-black shadow-[3px_3px_0_#000000] hover:bg-[#dc2626]',
        clear: 'bg-[#03050b] text-[#e2e8f0] border-2 border-black shadow-[3px_3px_0_#000000] hover:border-[#38bdf8] hover:text-[#7dd3fc]',
        subtle: 'bg-[#0a1224] text-[#cbd5e1] border-2 border-black shadow-[3px_3px_0_#000000] hover:text-white hover:border-[#38bdf8]',
        gold: 'bg-[#0f1b38] text-[#7dd3fc] border-2 border-[#38bdf8] shadow-[3px_3px_0_#000000] hover:bg-[#16274f]',
      }
    : {
        crimson: 'chamfer-btn bg-hellboy-crimson text-pure-white border-2 border-bone-parchment ink-shadow hover:bg-[#D93637]',
        clear: 'bg-ink-void text-bone-parchment border-2 border-stone-slate hover:border-spire-gold hover:text-spire-gold',
        subtle: 'bg-ink-charcoal text-ash-muted border-2 border-stone-slate hover:text-bone-parchment hover:border-spire-gold',
        gold: 'chamfer-btn bg-ink-charcoal text-bone-parchment border-2 border-spire-gold hover:bg-spire-gold hover:text-ink-void',
      };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => onClick?.(e)}
      className={`inline-flex shrink-0 items-center justify-center rounded-none font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-colors duration-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${SIZE_CLASSES[size]} ${variantClasses[effectiveVariant]} ${className}`}
      {...rest}
    >
      {icon && iconPosition === 'start' && icon}
      {children}
      {icon && iconPosition === 'end' && icon}
    </button>
  );
};

export default SpireButton;
