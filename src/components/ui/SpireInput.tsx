import React from 'react';
import { Search, X } from 'lucide-react';
import { useTheme } from '@/theme/ThemeContext';

export interface SpireInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'onChange'> {
  value: string;
  onValueChange: (val: string) => void;
  start?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  clearable?: boolean;
  clearLabel?: string;
}

const INPUT_SIZES = {
  sm: 'h-9 text-xs px-3',
  md: 'h-10 text-sm px-3.5',
  lg: 'h-12 text-base px-4',
};

/**
 * Mignola & Adrian Stone angular input field (0px, bg-ink-void, border-2 border-stone-slate, focus border-spire-gold).
 */
export const SpireInput: React.FC<SpireInputProps> = ({
  value,
  onValueChange,
  placeholder,
  start,
  size = 'md',
  clearable = true,
  clearLabel = 'Очистить',
  className = '',
  ...rest
}) => {
  const { isGoingDark } = useTheme();

  return (
    <div
      className={`relative flex items-center w-full rounded-none border-2 transition-colors ${INPUT_SIZES[size]} ${
        isGoingDark
          ? 'bg-[#03050b] border-black shadow-[3px_3px_0_#000000] text-[#e2e8f0] focus-within:border-[#38bdf8]'
          : 'bg-ink-void border-stone-slate ink-shadow text-bone-parchment focus-within:border-spire-gold'
      } ${className}`}
    >
      <span className="mr-2.5 shrink-0 text-spire-gold">
        {start ?? <Search size={15} />}
      </span>
      <input
        type="text"
        value={value}
        onChange={e => onValueChange(e.target.value)}
        placeholder={placeholder}
        aria-label={rest['aria-label'] || placeholder || 'Поиск'}
        className="w-full bg-transparent outline-none font-body placeholder-ash-muted text-bone-parchment focus-visible:outline-none"
        {...rest}
      />
      {clearable && value && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => onValueChange('')}
          className="ml-2 p-1 rounded-none text-ash-muted hover:text-pure-white hover:bg-hellboy-crimson transition-colors cursor-pointer"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};

export interface SpireSearchProps extends SpireInputProps {}

export const SpireSearch: React.FC<SpireSearchProps> = props => <SpireInput {...props} />;
