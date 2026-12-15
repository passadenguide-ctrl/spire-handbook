import React from 'react';
import { CharacterClass } from '../../types/game';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard } from '@/components/ui';

interface ClassCardProps {
  characterClass: CharacterClass;
  onSelect: (characterClass: CharacterClass) => void;
}

function pluralizeAbilities(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod10 === 1 && mod100 !== 11) return `${count} способность`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} способности`;
  return `${count} способностей`;
}

export const ClassCard: React.FC<ClassCardProps> = ({ characterClass, onSelect }) => {
  const { isGoingDark } = useTheme();
  const abilitiesCount = characterClass.abilities?.length || 0;

  return (
    <SpireCard
      onClick={() => onSelect(characterClass)}
      className="group flex flex-col cursor-pointer rounded-none"
    >
      {/* Top Artwork Frame (Strict 0px, aspect-[4/5] to reveal original portrait art) */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden border-b-2 ${
          isGoingDark ? 'bg-[#040812] border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        {characterClass.image ? (
          <img
            src={characterClass.image}
            alt={characterClass.nameRu}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
            onError={e => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-ink-void font-condensed text-2xl font-bold uppercase text-spire-gold">
            {characterClass.nameRu}
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start gap-2 pointer-events-none z-10">
          <span
            className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider lining-nums border-2 ${
              isGoingDark
                ? 'bg-[#03050b] text-[#7dd3fc] border-black shadow-[2px_2px_0px_#000000] group-hover:border-[#38bdf8]'
                : 'bg-ink-void text-spire-gold border-stone-slate ink-shadow'
            }`}
          >
            {isGoingDark ? `ДЕЛО • ${characterClass.nameEn}` : characterClass.nameEn}
          </span>
          <span
            className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0 ${
              isGoingDark
                ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                : 'chamfer-tag bg-hellboy-crimson text-pure-white'
            }`}
          >
            {pluralizeAbilities(abilitiesCount)}
          </span>
        </div>
      </div>

      {/* Black Title Bar (Oswald Heading) */}
      <div
        className={`px-5 py-3 md:px-6 md:py-3.5 border-b-2 ${
          isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <h2
          className={`font-condensed text-[22px] md:text-[26px] leading-tight font-bold uppercase tracking-wide transition-colors ${
            isGoingDark
              ? 'text-[#f8fafc] group-hover:text-[#7dd3fc]'
              : 'text-bone-parchment group-hover:text-spire-gold'
          }`}
        >
          {characterClass.nameRu}
        </h2>
      </div>

      {/* Card Body: Readable Fluff Quote + Footer CTA */}
      <div className="p-5 md:p-6 flex-1 flex flex-col justify-between gap-5">
        {characterClass.quote ? (
          <blockquote
            className={`border-l-2 md:border-l-4 pl-3.5 md:pl-4 py-0.5 font-flavor text-[17px] md:text-[18px] leading-relaxed line-clamp-5 ${
              isGoingDark
                ? 'border-[#38bdf8] text-[#cbd5e1]'
                : 'border-hellboy-crimson text-bone-parchment'
            }`}
          >
            {characterClass.quote}
          </blockquote>
        ) : (
          <p className={`font-body text-[14px] md:text-[15px] leading-relaxed line-clamp-5 ${isGoingDark ? 'text-[#cbd5e1]' : 'text-bone-parchment'}`}>
            {characterClass.inANutshell || characterClass.whoIs || characterClass.description}
          </p>
        )}

        {/* Footer CTA */}
        <div
          className={`pt-3.5 border-t flex items-center justify-between gap-2 ${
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
            Изучить досье класса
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
