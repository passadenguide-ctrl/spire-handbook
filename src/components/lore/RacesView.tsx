import React from 'react';
import { LoreArticleLayout } from './LoreArticleLayout';
import racesData from '../../data/lore/races.json';
import { RaceInfo } from '../../types/lore';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';

export const RacesView: React.FC = () => {
  const { route } = useRouter();
  const { isGoingDark } = useTheme();
  const races: RaceInfo[] = racesData as RaceInfo[];
  const selectedRaceId = route.raceId || 'drow';

  const currentRace = races.find(r => r.id === selectedRaceId) || races[0];
  const hasContent = currentRace.sections && currentRace.sections.length > 0;

  return (
    <div className="space-y-6">
      {hasContent ? (
        <LoreArticleLayout
          id={`race-${currentRace.id}`}
          title={currentRace.nameRu}
          subtitle={`${currentRace.nameEn} • ${currentRace.status}`}
          quote={currentRace.quote}
          image={
            currentRace.image
              ? {
                  url: currentRace.image,
                  caption: `Иллюстрация: ${currentRace.nameRu}`,
                  alt: currentRace.nameRu,
                }
              : undefined
          }
          lead={currentRace.overview}
          sections={currentRace.sections}
        />
      ) : (
        <section className="p-8 sm:p-14 text-center space-y-4 max-w-2xl mx-auto my-8">
          <div>
            <h2
              className={`font-condensed text-2xl sm:text-3xl font-bold uppercase ${
                isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
              }`}
            >
              {currentRace.nameRu}
            </h2>
            <span className="font-mono text-xs font-bold tracking-widest uppercase text-ash-muted">
              {currentRace.nameEn}
            </span>
          </div>
          <p className="font-body text-sm sm:text-base leading-relaxed max-w-lg mx-auto text-bone-parchment">
            Материалы по этому разделу лора находятся в подготовке и будут добавлены из документов кампании.
          </p>
          <div className="pt-2">
            <span className="chamfer-tag inline-block px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider bg-hellboy-crimson text-pure-white">
              Ожидает адаптации из Google Docs кампании
            </span>
          </div>
        </section>
      )}
    </div>
  );
};
