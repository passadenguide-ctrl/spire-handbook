import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  mobileLayout?: 'scroll' | 'wrap' | 'grid';
  size?: 'sm' | 'md' | 'lg';
  highlightClassName?: string;
  className?: string;
  wrapperClassName?: string;
  buttonClassName?: string;
  'aria-label'?: string;
}

const TAB_SIZES = {
  sm: 'px-3 py-1.5 text-[11px] md:text-[12px] gap-1.5',
  md: 'px-3.5 py-2 text-[12px] gap-1.5',
  lg: 'px-4 py-2.5 text-[13px] gap-2',
};

/**
 * Mignola & Adrian Stone angular tab strip (0px border-radius, ink-charcoal track, hellboy-crimson active state).
 * Exposes WAI-ARIA tablist/tab semantics with arrow-key navigation and overflow fade cues on scrollable strips.
 */
export function SpireTabs<T extends string>({
  options,
  value,
  onValueChange,
  orientation = 'horizontal',
  mobileLayout = 'scroll',
  size = 'sm',
  highlightClassName,
  className = '',
  wrapperClassName = '',
  buttonClassName = '',
  ...rest
}: SpireTabsProps<T>) {
  const { isGoingDark } = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [overflowState, setOverflowState] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const isScrollMode = mobileLayout === 'scroll' && orientation === 'horizontal';

  const updateOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !isScrollMode) {
      setOverflowState(prev => (prev.left || prev.right ? { left: false, right: false } : prev));
      return;
    }
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setOverflowState(prev => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, [isScrollMode]);

  useEffect(() => {
    updateOverflow();
    const el = scrollRef.current;
    if (!el || !isScrollMode || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateOverflow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateOverflow, isScrollMode, options.length, size]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

    if (![prevKey, nextKey, 'Home', 'End'].includes(e.key)) return;

    const enabledIndices = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter(idx => idx !== -1);
    if (enabledIndices.length === 0) return;

    e.preventDefault();
    let targetIndex = currentIndex;

    if (e.key === 'Home') {
      targetIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    } else {
      const pos = enabledIndices.indexOf(currentIndex);
      const delta = e.key === nextKey ? 1 : -1;
      const nextPos = pos === -1 ? 0 : (pos + delta + enabledIndices.length) % enabledIndices.length;
      targetIndex = enabledIndices[nextPos];
    }

    const targetOption = options[targetIndex];
    if (targetOption && !targetOption.disabled) {
      tabRefs.current[targetIndex]?.focus();
      onValueChange(targetOption.value);
    }
  };

  const containerStyle = isGoingDark
    ? 'bg-[#03060e] border-2 border-black shadow-[3px_3px_0_#000000]'
    : 'bg-ink-charcoal border-2 border-stone-slate ink-shadow';

  const layoutClasses =
    orientation === 'vertical'
      ? 'inline-flex flex-col items-stretch'
      : mobileLayout === 'grid'
        ? 'flex w-full items-stretch [&>button]:flex-auto sm:inline-flex sm:w-auto sm:items-center sm:[&>button]:flex-initial'
        : mobileLayout === 'wrap'
          ? 'flex flex-wrap items-center sm:inline-flex sm:flex-nowrap'
          : 'inline-flex items-center';

  const fadeFromColor = isGoingDark ? 'from-[#03060e]' : 'from-ink-charcoal';

  return (
    <div className={`relative max-w-full ${mobileLayout === 'grid' ? 'w-full sm:w-auto' : ''} ${wrapperClassName}`}>
      <div
        ref={scrollRef}
        onScroll={isScrollMode ? updateOverflow : undefined}
        className={`max-w-full py-0.5 ${isScrollMode ? 'overflow-x-auto no-scrollbar' : ''}`}
      >
        <div
          role="tablist"
          aria-orientation={orientation}
          aria-label={rest['aria-label']}
          className={`rounded-none ${layoutClasses} gap-1 p-1 ${containerStyle} ${className}`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={el => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                aria-label={opt['aria-label']}
                disabled={opt.disabled}
                onKeyDown={e => handleKeyDown(e, idx)}
                onClick={() => onValueChange(opt.value)}
                className={`inline-flex shrink-0 items-center justify-center rounded-none whitespace-nowrap font-mono uppercase tracking-wider transition-colors duration-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spire-gold disabled:opacity-40 disabled:cursor-not-allowed ${TAB_SIZES[size]} ${
                  isSelected
                    ? highlightClassName ??
                      (isGoingDark
                        ? 'bg-[#b91c1c] text-white font-bold border border-black shadow-[2px_2px_0_#000000]'
                        : 'bg-hellboy-crimson text-pure-white font-bold')
                    : isGoingDark
                      ? 'text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#111d38] border border-transparent'
                      : 'text-ash-muted hover:text-bone-parchment hover:bg-stone-slate'
                } ${buttonClassName}`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isScrollMode && overflowState.left && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-6 bg-gradient-to-r ${fadeFromColor} to-transparent z-10`}
        />
      )}
      {isScrollMode && overflowState.right && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0.5 bottom-0.5 right-0.5 w-7 bg-gradient-to-l ${fadeFromColor} to-transparent z-10 flex items-center justify-end pr-0.5`}
        >
          <span
            className={`font-mono text-[10px] font-bold leading-none ${
              isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
            }`}
          >
            ›
          </span>
        </div>
      )}
    </div>
  );
}

export default SpireTabs;
