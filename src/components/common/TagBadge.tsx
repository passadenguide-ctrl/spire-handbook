import React, { useState } from 'react';
import tagsData from '../../data/tags.json';
import { useTheme } from '../../theme/ThemeContext';

interface TagBadgeProps {
  tagName: string;
  className?: string;
}

export const TagBadge: React.FC<TagBadgeProps> = ({ tagName, className = '' }) => {
  const { isGoingDark } = useTheme();
  const [showTooltip, setShowTooltip] = useState(false);

  const cleanName = tagName.trim();
  const allTags = [...tagsData.weapons, ...tagsData.armor];
  const tagInfo = allTags.find(
    t =>
      t.nameRu.toLowerCase() === cleanName.toLowerCase() ||
      cleanName.toLowerCase().startsWith(t.nameRu.toLowerCase().split(' ')[0]) ||
      t.nameEn.toLowerCase() === cleanName.toLowerCase()
  );

  const isMystic = cleanName.includes('Сакральный') || cleanName.includes('Оккультный');

  return (
    <span className="relative inline-block my-0.5">
      <button
        type="button"
        onClick={() => setShowTooltip(!showTooltip)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`inline-flex items-center px-2 py-0.5 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums cursor-help transition-colors rounded-none ${
          isGoingDark
            ? isMystic
              ? 'bg-[#b91c1c] text-white border border-black'
              : 'bg-[#03050b] text-[#7dd3fc] border border-black hover:border-[#38bdf8]'
            : isMystic
              ? 'chamfer-tag bg-hellboy-crimson text-pure-white hover:bg-[#D93637]'
              : 'chamfer-tag bg-ink-void text-spire-gold border border-stone-slate hover:border-spire-gold'
        } ${className}`}
      >
        {cleanName}
      </button>

      {showTooltip && (
        <div
          className={`absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 text-xs pointer-events-none rounded-none border-2 ${
            isGoingDark
              ? 'bg-[#03050b] text-[#e2e8f0] border-black shadow-[4px_4px_0px_#000000]'
              : 'bg-ink-void text-bone-parchment border-spire-gold crimson-shadow'
          }`}
        >
          <div
            className={`font-mono text-[11px] font-bold uppercase tracking-wider lining-nums mb-1 flex justify-between gap-2 ${
              isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
            }`}
          >
            <span>{tagInfo ? tagInfo.nameRu : cleanName}</span>
            {tagInfo && (
              <span className="text-ash-muted font-bold">{tagInfo.nameEn}</span>
            )}
          </div>
          <p className="font-body text-[12px] leading-relaxed text-bone-parchment">
            {tagInfo ? tagInfo.desc : 'Особое свойство снаряжения или способности.'}
          </p>
        </div>
      )}
    </span>
  );
};
