import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ExtraAdvance } from '../../types/game';
import { ExtraAdvanceCard } from './ExtraAdvanceCard';
import { ExtraAdvanceModal } from './ExtraAdvanceModal';
import extraData from '../../data/extra_advances.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard, SpireInput } from '@/components/ui';

export const ExtraAdvancesList: React.FC = () => {
  const { route, openAdvanceModal, closeAdvanceModal } = useRouter();
  const { isGoingDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const advances: ExtraAdvance[] = extraData as ExtraAdvance[];

  const selectedIndex = route.advanceId
    ? advances.findIndex(a => a.id === route.advanceId)
    : -1;
  const selectedAdvance = selectedIndex >= 0 ? advances[selectedIndex] : null;

  const handlePrevAdvance = () => {
    if (selectedIndex < 0 || advances.length < 2) return;
    const prevIdx = (selectedIndex - 1 + advances.length) % advances.length;
    openAdvanceModal(advances[prevIdx].id);
  };

  const handleNextAdvance = () => {
    if (selectedIndex < 0 || advances.length < 2) return;
    const nextIdx = (selectedIndex + 1) % advances.length;
    openAdvanceModal(advances[nextIdx].id);
  };

  const filteredAdvances = advances.filter(a => {
    const query = searchQuery.toLowerCase();
    return (
      a.nameRu.toLowerCase().includes(query) ||
      (a.nameEn && a.nameEn.toLowerCase().includes(query)) ||
      a.requirement.toLowerCase().includes(query) ||
      (a.description && a.description.toLowerCase().includes(query))
    );
  });

  return (
    <div className="flex flex-col gap-6 md:gap-10">
      {/* First Block Header (Frameless per spec) */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 py-1 md:py-2">
        <div className="flex-1 space-y-2 md:space-y-3">
          {isGoingDark && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="spire-archive-stamp">СПЕЦПРОТОКОЛЫ</span>
              <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                ВНЕШТАТНЫЕ ОРГАНИЗАЦИИ
              </span>
            </div>
          )}

          <h1
            className={`font-condensed text-[24px] sm:text-[30px] md:text-[44px] leading-tight md:leading-none font-bold uppercase tracking-wide min-w-0 break-words ${
              isGoingDark ? 'text-[#f0f6ff]' : 'text-spire-gold'
            }`}
          >
            Дополнительные Продвижения
          </h1>

          <p className={`font-body text-[14px] md:text-[15px] max-w-3xl leading-relaxed ${isGoingDark ? 'text-[#cbd5e1]' : 'text-bone-parchment'}`}>
            В отличие от базовых классов, дополнительные продвижения представляют собой тайные культы, городские службы, пакты и военные формирования Шпиля (Городская Стража, Министры, Призывники, Хеллиониты, Сыщики Греймэнора, Верные Королю Зубов). К ним может примкнуть{' '}
            <strong className={isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'}>
              персонаж любого класса
            </strong>
            , выполнив сюжетное требование для вступления.
          </p>

          <div className="pt-2 max-w-md">
            <SpireInput
              size="md"
              start={<Search size={16} />}
              placeholder="Поиск по названию, культу или требованию..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              clearLabel="Очистить поиск"
            />
          </div>
        </div>

        <div
          className={`shrink-0 self-start lg:self-center px-3.5 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider lining-nums border-2 ${
            isGoingDark
              ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc]'
              : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
          }`}
        >
          Всего орденов: <span className="text-pure-white">{advances.length}</span>
        </div>
      </section>

      {/* Orders Grid (All preserved from build data) */}
      {filteredAdvances.length === 0 ? (
        <SpireCard interactive={false} className="text-center py-12 font-mono text-sm text-ash-muted">
          По вашему запросу продвижений не найдено.
        </SpireCard>
      ) : (
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {filteredAdvances.map(advance => (
            <ExtraAdvanceCard
              key={advance.id}
              advance={advance}
              onSelect={adv => openAdvanceModal(adv.id)}
            />
          ))}
        </div>
      )}

      {/* Detailed Modal */}
      {selectedAdvance && (
        <ExtraAdvanceModal
          advance={selectedAdvance}
          onClose={closeAdvanceModal}
          onPrev={advances.length > 1 ? handlePrevAdvance : undefined}
          onNext={advances.length > 1 ? handleNextAdvance : undefined}
        />
      )}
    </div>
  );
};
