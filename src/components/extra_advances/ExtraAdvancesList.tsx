import React, { useCallback, useEffect, useState } from 'react';
import { Search, Volume2, VolumeX } from 'lucide-react';
import { ExtraAdvance } from '../../types/game';
import { ExtraAdvanceCard } from './ExtraAdvanceCard';
import { ExtraAdvanceModal } from './ExtraAdvanceModal';
import extraData from '../../data/extra_advances.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard, SpireInput } from '@/components/ui';
import {
  clearUnlockedExtraAdvances,
  isAdvanceLocked,
  loadUnlockedExtraAdvances,
  unlockExtraAdvanceInStorage,
} from '../../utils/extraAdvanceSpoiler';
import { gothicAudio } from '../../utils/gothicAudio';

export const ExtraAdvancesList: React.FC = () => {
  const { route, navigate, openAdvanceModal, closeAdvanceModal } = useRouter();
  const { isGoingDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => loadUnlockedExtraAdvances());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => gothicAudio.isEnabled());
  const [focusAdvanceId, setFocusAdvanceId] = useState<string | null>(null);

  const advances: ExtraAdvance[] = extraData as ExtraAdvance[];

  const routeAdvance = route.advanceId
    ? advances.find(a => a.id === route.advanceId) ?? null
    : null;

  const selectedAdvance =
    routeAdvance && !isAdvanceLocked(routeAdvance, unlockedIds) ? routeAdvance : null;

  // Guard direct URL access (e.g. #/extra/faithful-of-king-teeth) while order is locked
  useEffect(() => {
    if (routeAdvance && isAdvanceLocked(routeAdvance, unlockedIds)) {
      setSearchQuery('');
      setFocusAdvanceId(routeAdvance.id);
      navigate({ tab: 'extra', advanceId: undefined }, { replace: true });
    }
  }, [routeAdvance, unlockedIds, navigate]);

  const unlockedAdvances = advances.filter(a => !isAdvanceLocked(a, unlockedIds));
  const selectedUnlockedIndex = selectedAdvance
    ? unlockedAdvances.findIndex(a => a.id === selectedAdvance.id)
    : -1;

  const handlePrevAdvance = () => {
    if (selectedUnlockedIndex < 0 || unlockedAdvances.length < 2) return;
    const prevIdx = (selectedUnlockedIndex - 1 + unlockedAdvances.length) % unlockedAdvances.length;
    openAdvanceModal(unlockedAdvances[prevIdx].id);
  };

  const handleNextAdvance = () => {
    if (selectedUnlockedIndex < 0 || unlockedAdvances.length < 2) return;
    const nextIdx = (selectedUnlockedIndex + 1) % unlockedAdvances.length;
    openAdvanceModal(unlockedAdvances[nextIdx].id);
  };

  const handleUnlockAdvance = useCallback((advanceId: string) => {
    setUnlockedIds(prev => unlockExtraAdvanceInStorage(advanceId, prev));
  }, []);

  const handleResetUnlocks = useCallback(() => {
    setUnlockedIds(clearUnlockedExtraAdvances());
    setFocusAdvanceId(null);
  }, []);

  const handleToggleSound = () => {
    const next = gothicAudio.toggle();
    setSoundEnabled(next);
  };

  const handleFocusHandled = useCallback(() => {
    setFocusAdvanceId(null);
  }, []);

  const filteredAdvances = advances.filter(a => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    if (isAdvanceLocked(a, unlockedIds)) {
      // Never leak hidden requirement/description/quote/nameEn or overridden nameRu via search
      const visibleTitle = (a.previewName || a.nameRu).toLowerCase();
      return visibleTitle.includes(query);
    }

    return (
      a.nameRu.toLowerCase().includes(query) ||
      (a.previewName && a.previewName.toLowerCase().includes(query)) ||
      (a.nameEn && a.nameEn.toLowerCase().includes(query)) ||
      a.requirement.toLowerCase().includes(query) ||
      (a.description && a.description.toLowerCase().includes(query)) ||
      (a.quote && a.quote.toLowerCase().includes(query))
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

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-center">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Выключить звук архива' : 'Включить звук архива'}
            title={soundEnabled ? 'Звук архива включён' : 'Звук архива выключен'}
            className={`inline-flex items-center gap-2 px-3 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider border-2 transition-colors cursor-pointer ${
              isGoingDark
                ? soundEnabled
                  ? 'bg-[#0a1224] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc] hover:border-[#38bdf8]'
                  : 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#94a3b8] hover:text-white'
                : soundEnabled
                  ? 'bg-ink-void border-spire-gold text-spire-gold hover:bg-ink-charcoal ink-shadow'
                  : 'bg-ink-void border-stone-slate text-ash-muted hover:text-bone-parchment ink-shadow'
            }`}
          >
            {soundEnabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
            <span>Звук: {soundEnabled ? 'ВКЛ' : 'ВЫКЛ'}</span>
          </button>

          {unlockedIds.size > 0 && (
            <button
              type="button"
              onClick={handleResetUnlocks}
              title="Сбросить сохранённый пароль (localStorage) для повторного теста"
              className={`inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider border-2 transition-colors cursor-pointer ${
                isGoingDark
                  ? 'bg-[#03050b] border-[#b91c1c] shadow-[3px_3px_0px_#000000] text-[#fda4af] hover:bg-[#1a0509]'
                  : 'bg-ink-void border-hellboy-crimson text-hellboy-crimson hover:bg-[#1d0b0d] ink-shadow'
              }`}
            >
              <span>↺ Сбросить допуск</span>
            </button>
          )}

          <div
            className={`px-3.5 py-2 font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider lining-nums border-2 ${
              isGoingDark
                ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc]'
                : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
            }`}
          >
            Всего орденов: <span className="text-pure-white">{advances.length}</span>
          </div>
        </div>
      </section>

      {/* Orders Grid (All preserved from build data) */}
      {filteredAdvances.length === 0 ? (
        <SpireCard interactive={false} className="text-center py-12 font-mono text-sm text-ash-muted">
          По вашему запросу продвижений не найдено.
        </SpireCard>
      ) : (
        <div className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
          {filteredAdvances.map(advance => {
            const locked = isAdvanceLocked(advance, unlockedIds);
            return (
              <ExtraAdvanceCard
                key={advance.id}
                advance={advance}
                isLocked={locked}
                shouldFocusInput={focusAdvanceId === advance.id}
                onFocusHandled={handleFocusHandled}
                onUnlock={handleUnlockAdvance}
                onSelect={adv => {
                  if (isAdvanceLocked(adv, unlockedIds)) {
                    setFocusAdvanceId(adv.id);
                    return;
                  }
                  openAdvanceModal(adv.id);
                }}
              />
            );
          })}
        </div>
      )}

      {/* Detailed Modal */}
      {selectedAdvance && (
        <ExtraAdvanceModal
          advance={selectedAdvance}
          onClose={closeAdvanceModal}
          onPrev={unlockedAdvances.length > 1 ? handlePrevAdvance : undefined}
          onNext={unlockedAdvances.length > 1 ? handleNextAdvance : undefined}
        />
      )}
    </div>
  );
};
