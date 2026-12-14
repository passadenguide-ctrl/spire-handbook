import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

export interface SpireTabOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  'aria-label'?: string;
}

export interface SpireTabsProps<T extends string> {
  options: SpireTabOption<T>[];
  value: T;
  onValueChange: (val: T) => void;
  orientation?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  highlightClassName?: string;
  className?: string;
  wrapperClassName?: string;
  'aria-label'?: string;
}

const TAB_SIZES = {
  sm: 'px-3 py-1.5 text-[11px] md:text-[12px] gap-1.5',
  md: 'px-3.5 py-2 text-[12px] gap-1.5',
  lg: 'px-4 py-2.5 text-[13px] gap-2',
};

/**
 * Mignola & Adrian Stone angular tab strip (0px border-radius, ink-charcoal track, hellboy-crimson active state).
 */
export function SpireTabs<T extends string>({
  options,
  value,
  onValueChange,
  orientation = 'horizontal',
  size = 'sm',
  highlightClassName,
  className = '',
  wrapperClassName = '',
  ...rest
}: SpireTabsProps<T>) {
  const { isGoingDark } = useTheme();

  const containerStyle = isGoingDark
    ? 'bg-[#03060e] border-2 border-black shadow-[3px_3px_0_#000000]'
    : 'bg-ink-charcoal border-2 border-stone-slate ink-shadow';

  return (
    <div className={`max-w-full overflow-x-auto no-scrollbar py-0.5 ${wrapperClassName}`}>
      <div
        role="radiogroup"
        aria-label={rest['aria-label']}
        className={`inline-flex rounded-none ${
          orientation === 'vertical' ? 'flex-col items-stretch' : 'items-center'
        } gap-1 p-1 ${containerStyle} ${className}`}
      >
        {options.map(opt => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={opt['aria-label']}
              disabled={opt.disabled}
              onClick={() => onValueChange(opt.value)}
              className={`inline-flex shrink-0 items-center justify-center rounded-none whitespace-nowrap font-mono uppercase tracking-wider transition-colors duration-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${TAB_SIZES[size]} ${
                isSelected
                  ? highlightClassName ??
                    (isGoingDark
                      ? 'bg-[#b91c1c] text-white font-bold border border-black shadow-[2px_2px_0_#000000]'
                      : 'bg-hellboy-crimson text-pure-white font-bold')
                  : isGoingDark
                    ? 'text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#111d38] border border-transparent'
                    : 'text-ash-muted hover:text-bone-parchment hover:bg-stone-slate'
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default SpireTabs;
