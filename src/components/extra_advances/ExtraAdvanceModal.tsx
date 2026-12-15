import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ExtraAdvance, AbilityTier } from '../../types/game';
import { TagBadge } from '../common/TagBadge';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton, SpireCard, SpireModalShell, SpireTabs } from '@/components/ui';

interface ExtraAdvanceModalProps {
  advance: ExtraAdvance;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const ExtraAdvanceModal: React.FC<ExtraAdvanceModalProps> = ({
  advance,
  onClose,
  onPrev,
  onNext,
}) => {
  const { isGoingDark } = useTheme();
  const [activeTier, setActiveTier] = useState<AbilityTier | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'abilities'>('overview');
  const bodyScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    setActiveTier('all');
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [advance.id]);

  const handleTabSelect = (tab: 'overview' | 'abilities') => {
    setActiveTab(tab);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  };

  const abilities = advance.abilities || [];
  const lowCount = abilities.filter(a => a.tier === 'low').length;
  const mediumCount = abilities.filter(a => a.tier === 'medium').length;
  const highCount = abilities.filter(a => a.tier === 'high').length;

  const filteredAbilities = abilities.filter(ab => activeTier === 'all' || ab.tier === activeTier);

  const tierFilterOptions: Array<{ id: AbilityTier | 'all'; label: string; count: number }> = [
    { id: 'all', label: 'Все продвижения', count: abilities.length },
    ...(lowCount > 0 ? [{ id: 'low' as const, label: 'Малые', count: lowCount }] : []),
    ...(mediumCount > 0 ? [{ id: 'medium' as const, label: 'Средние', count: mediumCount }] : []),
    ...(highCount > 0 ? [{ id: 'high' as const, label: 'Высокого уровня', count: highCount }] : []),
  ];

  const tabItems: Array<{ id: 'overview' | 'abilities'; mobileLabel: string; desktopLabel: string }> = [
    { id: 'overview', mobileLabel: '1. Обзор', desktopLabel: '1. Обзор и Требования' },
    { id: 'abilities', mobileLabel: `2. Способности (${abilities.length})`, desktopLabel: `2. Древо Способностей (${abilities.length})` },
  ];

  const boxClass = isGoingDark
    ? 'bg-[#0a1224] border-2 border-black shadow-[4px_4px_0_#000000]'
    : 'bg-ink-void border-2 border-stone-slate ink-shadow';

  return (
    <SpireModalShell onClose={onClose} heightClass="sm:h-[min(90dvh,860px)] sm:max-h-[92dvh]">
      {/* Mobile Sticky Compact Header */}
      <div
        className={`sm:hidden flex-shrink-0 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b-2 ${
          isGoingDark ? 'spire-modal-header border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="min-w-0">
            <h2
              className={`font-condensed text-xl font-bold uppercase truncate leading-tight ${
                isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
              }`}
            >
              {advance.nameRu}
            </h2>
            {advance.nameEn && (
              <span className="font-mono text-[10px] font-bold tracking-widest uppercase block truncate text-ash-muted">
                {advance.nameEn}
              </span>
            )}
          </div>
          <SpireButton
            variant="clear"
            size="sm"
            onClick={onClose}
            aria-label="Закрыть"
            title="Закрыть"
            className="w-10 h-10 !px-0 flex-shrink-0"
          >
            <X size={18} />
          </SpireButton>
        </div>

        <SpireTabs<'overview' | 'abilities'>
          aria-label="Разделы продвижения"
          value={activeTab}
          onValueChange={handleTabSelect}
          size="sm"
          options={tabItems.map(tab => ({
            value: tab.id,
            label: tab.mobileLabel,
          }))}
        />
      </div>

      {/* Desktop Top Header Banner */}
      <div
        className={`hidden sm:block relative flex-shrink-0 p-6 md:p-8 border-b-2 ${
          isGoingDark ? 'spire-modal-header border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <div className="sm:absolute top-5 right-5 z-20">
          <SpireButton
            variant="clear"
            size="md"
            onClick={onClose}
            aria-label="Закрыть"
            title="Закрыть"
            className="w-10 h-10 !px-0"
          >
            <X size={18} />
          </SpireButton>
        </div>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {advance.image && (
            <div
              className={`w-28 h-36 md:w-32 md:h-44 overflow-hidden flex-shrink-0 border-2 ink-shadow ${
                isGoingDark ? 'border-[#38BDF8] bg-[#0D1322]' : 'border-spire-gold bg-ink-charcoal'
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

          <div className="flex-1 pr-10">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="chamfer-tag px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                ДОП. ПРОДВИЖЕНИЕ
              </span>
              {advance.nameEn && (
                <span
                  className={`font-mono text-[11px] font-bold uppercase tracking-widest ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  {advance.nameEn}
                </span>
              )}
            </div>

            <h2
              className={`font-condensed text-3xl md:text-[40px] leading-none font-bold uppercase tracking-wide ${
                isGoingDark ? 'text-bone-parchment' : 'text-spire-gold'
              }`}
            >
              {advance.nameRu}
            </h2>

            {advance.quote && (
              <blockquote
                className={`mt-3 border-l-4 pl-4 py-0.5 font-flavor text-[18px] md:text-[20px] leading-relaxed ${
                  isGoingDark ? 'border-[#38BDF8] text-[#CBD5E1]' : 'border-hellboy-crimson text-bone-parchment'
                }`}
              >
                {advance.quote}
              </blockquote>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`px-2.5 py-1 border font-mono text-[11px] font-bold lining-nums inline-flex items-center gap-1.5 ${
                  isGoingDark
                    ? 'bg-[#0D1322] text-[#7DD3FC] border-[#38BDF8]'
                    : 'bg-ink-charcoal text-bone-parchment border-spire-gold'
                }`}
              >
                <span className="uppercase text-spire-gold">Требование:</span>
                <span>{advance.requirement}</span>
              </span>
              {advance.refresh && (
                <span className="chamfer-tag px-2.5 py-1 bg-hellboy-crimson text-pure-white font-mono text-[11px] font-bold lining-nums inline-flex items-center gap-1.5">
                  <span className="uppercase">Отдушина:</span>
                  <span>{advance.refresh}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Bar inside desktop modal */}
        <div
          className={`mt-6 pt-4 border-t-2 ${
            isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
          }`}
        >
          <SpireTabs<'overview' | 'abilities'>
            aria-label="Разделы продвижения"
            value={activeTab}
            onValueChange={handleTabSelect}
            size="md"
            options={tabItems.map(tab => ({
              value: tab.id,
              label: tab.desktopLabel,
            }))}
          />
        </div>
      </div>

      {/* Modal Body */}
      <div
        ref={bodyScrollRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-8 space-y-5 md:space-y-6"
      >
        {/* TAB 1: OVERVIEW & REQUIREMENTS */}
        {activeTab === 'overview' && (
          <div className="space-y-5 md:space-y-6">
            {(advance.image || advance.quote) && (
              <div
                className={`sm:hidden pb-4 border-b-2 flex items-start gap-3.5 ${
                  isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
                }`}
              >
                {advance.image && (
                  <div
                    className={`w-20 h-28 overflow-hidden flex-shrink-0 border-2 ink-shadow ${
                      isGoingDark ? 'border-[#38BDF8] bg-[#05070E]' : 'border-spire-gold bg-ink-void'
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
                {advance.quote && (
                  <blockquote
                    className={`flex-1 border-l-2 pl-3 font-flavor text-[16px] leading-relaxed ${
                      isGoingDark ? 'border-[#38BDF8] text-[#E6DFD3]' : 'border-hellboy-crimson text-bone-parchment'
                    }`}
                  >
                    {advance.quote}
                  </blockquote>
                )}
              </div>
            )}

            {/* Requirement Box */}
            <div className={`${boxClass} p-4 md:p-5 space-y-2`}>
              <h4
                className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                  isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                }`}
              >
                Требование для вступления
              </h4>
              <p className="font-body text-[13px] md:text-[15px] leading-relaxed text-bone-parchment">
                {advance.requirement}
              </p>
            </div>

            {/* Refresh Box */}
            {advance.refresh && (
              <div
                className={`p-4 md:p-5 border-2 border-l-4 ink-shadow ${
                  isGoingDark
                    ? 'bg-[#05070E] border-[#1E293B] border-l-hellboy-crimson'
                    : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
                }`}
              >
                <div className="space-y-1">
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    Отдушина (Refresh)
                  </h4>
                  <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                    {advance.refresh}
                  </p>
                </div>
              </div>
            )}

            {/* Organization Description */}
            {advance.description && (
              <div className={`${boxClass} p-4 md:p-5 space-y-2.5`}>
                <h4
                  className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  О фракции и продвижении
                </h4>
                <p className="font-body text-[13px] md:text-[15px] leading-relaxed text-bone-parchment">
                  {advance.description}
                </p>
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <SpireButton
                variant="gold"
                size="md"
                onClick={() => handleTabSelect('abilities')}
                icon={<ChevronRight size={15} />}
                iconPosition="end"
              >
                Изучить все {abilities.length} способностей
              </SpireButton>
            </div>
          </div>
        )}

        {/* TAB 2: ABILITIES */}
        {activeTab === 'abilities' && (
          <div className="space-y-5">
            <div
              className={`flex flex-wrap items-center gap-2 pb-3 border-b-2 ${
                isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
              }`}
            >
              <SpireTabs<AbilityTier | 'all'>
                aria-label="Фильтр уровня способностей"
                value={activeTier}
                onValueChange={setActiveTier}
                size="sm"
                options={tierFilterOptions.map(opt => ({
                  value: opt.id,
                  label: `${opt.label} (${opt.count})`,
                }))}
              />
            </div>

            {filteredAbilities.length === 0 ? (
              <p className="font-mono text-sm text-center py-8 text-ash-muted">
                В этой категории способностей не найдено.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredAbilities.map(ab => (
                  <SpireCard key={ab.id} className="p-4 flex flex-col justify-between space-y-2.5">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4
                          className={`font-condensed text-xl font-bold uppercase tracking-wide leading-tight ${
                            isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                          }`}
                        >
                          {ab.name}
                        </h4>
                        <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
                          {ab.tag && <TagBadge tagName={ab.tag} />}
                          <span
                            className={`chamfer-tag px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider font-bold lining-nums ${
                              ab.tier === 'high'
                                ? 'bg-spire-gold text-ink-void'
                                : ab.tier === 'medium' || ab.tier === 'core'
                                  ? 'bg-hellboy-crimson text-pure-white'
                                  : 'bg-ink-charcoal border border-stone-slate text-bone-parchment'
                            }`}
                          >
                            {ab.tier === 'low'
                              ? 'Малое'
                              : ab.tier === 'medium'
                                ? 'Среднее'
                                : ab.tier === 'high'
                                  ? 'Высокого уровня'
                                  : 'Ключевое'}
                          </span>
                        </div>
                      </div>
                      <p className="font-body text-[12px] md:text-[14px] leading-relaxed text-bone-parchment">
                        {ab.description}
                      </p>
                    </div>
                  </SpireCard>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer with Previous / Next Order Navigation + Close */}
      <div
        className={`flex-shrink-0 p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-2 border-t-2 ${
          isGoingDark ? 'bg-[#03060e] border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <div className="flex items-center gap-2">
          {onPrev && (
            <SpireButton
              variant="subtle"
              size="sm"
              onClick={onPrev}
              icon={<ChevronLeft size={14} />}
            >
              Предыдущий
            </SpireButton>
          )}
          {onNext && (
            <SpireButton
              variant="subtle"
              size="sm"
              onClick={onNext}
              icon={<ChevronRight size={14} />}
              iconPosition="end"
            >
              Следующий
            </SpireButton>
          )}
        </div>

        <SpireButton variant="crimson" size="md" onClick={onClose}>
          Закрыть продвижение
        </SpireButton>
      </div>
    </SpireModalShell>
  );
};
