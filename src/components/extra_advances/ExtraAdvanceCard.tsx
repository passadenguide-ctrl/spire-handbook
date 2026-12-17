import React from 'react';
import { ExtraAdvance } from '../../types/game';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard } from '@/components/ui';

interface ExtraAdvanceCardProps {
  advance: ExtraAdvance;
  onSelect: (advance: ExtraAdvance) => void;
}

function pluralizeAbilities(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod10 === 1 && mod100 !== 11) return `${count} способность`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} способности`;
  return `${count} способностей`;
}

export const ExtraAdvanceCard: React.FC<ExtraAdvanceCardProps> = ({ advance, onSelect }) => {
  const { isGoingDark } = useTheme();
  const abilities = advance.abilities || [];
  const displayName = advance.previewName || advance.nameRu;

  return (
    <SpireCard
      onClick={() => onSelect(advance)}
      className="group flex flex-col cursor-pointer rounded-none"
    >
      {/* Top Order Header Strip: Order Code + Counter */}
      <div
        className={`px-4 py-3 border-b-2 flex items-center justify-between gap-3 ${
          isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <div className="min-w-0">
          {advance.nameEn && (
            <span
              className={`font-mono text-[11px] font-bold uppercase tracking-wider truncate block ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              {isGoingDark ? `ПРОТОКОЛ • ${advance.nameEn}` : advance.nameEn}
            </span>
          )}
        </div>

        <span
          className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0 ${
            isGoingDark
              ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
              : 'chamfer-tag bg-hellboy-crimson text-pure-white'
          }`}
        >
          {pluralizeAbilities(abilities.length)}
        </span>
      </div>

      {/* Artwork Frame (0px, 2/3 aspect ratio crop) */}
      {advance.image && (
        <div
          className={`relative aspect-[2/3] w-full overflow-hidden border-b-2 ${
            isGoingDark ? 'bg-[#040812] border-black' : 'bg-ink-void border-stone-slate'
          }`}
        >
          <img
            src={advance.image}
            alt={advance.nameRu}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
            onError={e => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Black Title Band */}
      <div
        className={`px-4 py-2.5 md:px-5 md:py-3 border-b-2 ${
          isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <h2
          className={`font-condensed text-[21px] md:text-[24px] leading-tight font-bold uppercase tracking-wide transition-colors ${
            isGoingDark
              ? 'text-[#f8fafc] group-hover:text-[#7dd3fc]'
              : 'text-bone-parchment group-hover:text-spire-gold'
          }`}
        >
          {displayName}
        </h2>
        {advance.previewName && advance.previewName !== advance.nameRu && (
          <div className="font-mono text-[10px] uppercase tracking-wider text-ash-muted mt-0.5 truncate">
            {advance.nameRu}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 md:p-5 flex-1 flex flex-col justify-between gap-3.5">
        {advance.quote && (
          <blockquote
            className={`border-l-2 md:border-l-4 pl-3 md:pl-4 py-0.5 font-flavor text-[17px] md:text-[18px] leading-relaxed line-clamp-4 ${
              isGoingDark
                ? 'border-[#38bdf8] text-[#cbd5e1]'
                : 'border-hellboy-crimson text-bone-parchment'
            }`}
          >
            {advance.quote}
          </blockquote>
        )}

        {/* Requirement Box */}
        <div
          className={`p-3 border space-y-1 ${
            isGoingDark
              ? 'bg-[#03050b] border-2 border-black shadow-[3px_3px_0px_#000000] group-hover:border-[#38bdf8]'
              : 'bg-ink-void border-stone-slate group-hover:border-spire-gold'
          }`}
        >
          <div
            className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
              isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
            }`}
          >
            Требование для вступления
          </div>
          <p className={`font-body text-[13px] md:text-[14px] leading-relaxed line-clamp-2 ${isGoingDark ? 'text-[#e2e8f0]' : 'text-bone-parchment'}`}>
            {advance.requirement}
          </p>
        </div>

        {/* Refresh Box */}
        {advance.refresh && (
          <div
            className={`p-3 border border-l-4 space-y-1 ${
              isGoingDark
                ? 'bg-[#03050b] border-2 border-black border-l-[#b91c1c] shadow-[3px_3px_0px_#000000]'
                : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
            }`}
          >
            <div
              className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              Отдушина (Refresh)
            </div>
            <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-ash-muted line-clamp-2">
              {advance.refresh}
            </p>
          </div>
        )}

        {/* Footer CTA */}
        <div
          className={`pt-3 border-t flex items-center justify-between gap-2 ${
            isGoingDark ? 'border-[#1e315c]' : 'border-stone-slate'
          }`}
        >
          <span
            className={`font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider transition-colors ${
              isGoingDark
                ? 'text-[#7dd3fc] group-hover:text-white'
                : 'text-spire-gold group-hover:text-bone-parchment'
            }`}
          >
            Изучить продвижения
          </span>
          <span
            aria-hidden="true"
            className={`w-8 h-8 flex items-center justify-center border-2 font-mono text-sm font-bold transition-colors ${
              isGoingDark
                ? 'bg-[#03050b] border-black text-[#38bdf8] shadow-[2px_2px_0px_#000000] group-hover:bg-[#b91c1c] group-hover:text-white'
                : 'chamfer-btn bg-ink-void border-stone-slate text-spire-gold group-hover:bg-hellboy-crimson group-hover:border-hellboy-crimson group-hover:text-pure-white'
            }`}
          >
            →
          </span>
        </div>
      </div>
    </SpireCard>
  );
};
