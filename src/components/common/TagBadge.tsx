import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

interface TagBadgeProps {
  tagName: string;
  className?: string;
}

export const TagBadge: React.FC<TagBadgeProps> = ({ tagName, className = '' }) => {
  const { isGoingDark } = useTheme();
  const cleanName = tagName.trim();
  const isMystic = cleanName.includes('Сакральный') || cleanName.includes('Оккультный');

  return (
    <span
      className={`inline-flex items-center my-0.5 px-2 py-0.5 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums rounded-none ${
        isGoingDark
          ? isMystic
            ? 'bg-[#b91c1c] text-white border border-black'
            : 'bg-[#03050b] text-[#7dd3fc] border border-black'
          : isMystic
            ? 'chamfer-tag bg-hellboy-crimson text-pure-white'
            : 'chamfer-tag bg-ink-void text-spire-gold border border-stone-slate'
      } ${className}`}
    >
      {cleanName}
    </span>
  );
};
