import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { CharacterClass, AbilityTier } from '../../types/game';
import { TagBadge } from '../common/TagBadge';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton, SpireCard, SpireModalShell, SpireTabs } from '@/components/ui';

interface ClassModalProps {
  characterClass: CharacterClass;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const ClassModal: React.FC<ClassModalProps> = ({
  characterClass,
  onClose,
  onPrev,
  onNext,
}) => {
  const { isGoingDark } = useTheme();
  const [activeTier, setActiveTier] = useState<AbilityTier | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'traits' | 'abilities'>('overview');
  const [selectedEquipmentChoices, setSelectedEquipmentChoices] = useState<Record<number, number>>({
    0: 0,
    1: 0,
  });
  const bodyScrollRef = React.useRef<HTMLDivElement>(null);
  const sidebarScrollRef = React.useRef<HTMLDivElement>(null);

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
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
    if (sidebarScrollRef.current) {
      sidebarScrollRef.current.scrollTop = 0;
    }
  }, [characterClass.id]);

  const handleTabSelect = (tab: 'overview' | 'traits' | 'abilities') => {
    setActiveTab(tab);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  };

  const abilities = characterClass.abilities || [];
  const coreCount = abilities.filter(a => a.tier === 'core').length;
  const lowCount = abilities.filter(a => a.tier === 'low').length;
  const mediumCount = abilities.filter(a => a.tier === 'medium').length;
  const highCount = abilities.filter(a => a.tier === 'high').length;

  const filteredAbilities = abilities.filter(ab => activeTier === 'all' || ab.tier === activeTier);

  const tierFilterOptions: Array<{ id: AbilityTier | 'all'; label: string; count: number }> = [
    { id: 'all', label: 'Все способности', count: abilities.length },
    ...(coreCount > 0 ? [{ id: 'core' as const, label: 'Ключевые', count: coreCount }] : []),
    ...(lowCount > 0 ? [{ id: 'low' as const, label: 'Малые', count: lowCount }] : []),
    ...(mediumCount > 0 ? [{ id: 'medium' as const, label: 'Средние', count: mediumCount }] : []),
    ...(highCount > 0 ? [{ id: 'high' as const, label: 'Высокого уровня', count: highCount }] : []),
  ];

  const tabItems: Array<{ id: 'overview' | 'traits' | 'abilities'; mobileLabel: string; desktopLabel: string }> = [
    { id: 'overview', mobileLabel: '1. Обзор', desktopLabel: '1. Обзор и Лор' },
    { id: 'traits', mobileLabel: '2. Черты и лут', desktopLabel: '2. Черты и лут' },
    { id: 'abilities', mobileLabel: `3. Способности (${abilities.length})`, desktopLabel: `3. Способности (${abilities.length})` },
  ];

  const boxClass = isGoingDark
    ? 'bg-[#0a1224] border-2 border-black shadow-[4px_4px_0_#000000]'
    : 'bg-ink-void border-2 border-stone-slate ink-shadow';

  const renderStatPills = (marginClass = 'mt-3') => (
    <div className={`flex flex-wrap gap-1.5 ${marginClass}`}>
      {characterClass.resistances?.map((res, i) => (
        <span
          key={i}
          className="chamfer-tag px-2.5 py-1 bg-hellboy-crimson text-pure-white font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums"
        >
          {res}
        </span>
      ))}
      {characterClass.skills?.map((sk, i) => (
        <span
          key={i}
          className={`px-2.5 py-1 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums border-2 ${
            isGoingDark
              ? 'bg-[#03050b] text-[#7dd3fc] border-black shadow-[2px_2px_0_#000000]'
              : 'bg-ink-void text-bone-parchment border-stone-slate'
          }`}
        >
          Навык: {sk}
        </span>
      ))}
      {characterClass.domains?.map((dom, i) => (
        <span
          key={i}
          className={`px-2.5 py-1 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums border-2 ${
            isGoingDark
              ? 'bg-[#03050b] text-[#38bdf8] border-black shadow-[2px_2px_0_#000000]'
              : 'bg-ink-void text-spire-gold border-spire-gold'
          }`}
        >
          Сфера: {dom}
        </span>
      ))}
    </div>
  );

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
              {characterClass.nameRu}
            </h2>
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase block truncate text-ash-muted">
              {characterClass.nameEn}
            </span>
          </div>
          <SpireButton
            variant="clear"
            size="sm"
            onClick={onClose}
            aria-label="Закрыть"
            title="Закрыть"
            className="w-11 h-11 min-w-[44px] min-h-[44px] !px-0 flex-shrink-0"
          >
            <X size={18} />
          </SpireButton>
        </div>

        <SpireTabs<'overview' | 'traits' | 'abilities'>
          aria-label="Разделы класса"
          value={activeTab}
          onValueChange={handleTabSelect}
          mobileLayout="grid"
          size="sm"
          buttonClassName="min-h-[44px] !px-2 !font-condensed !text-[12px] !tracking-wide"
          options={tabItems.map(tab => ({
            value: tab.id,
            label: tab.mobileLabel,
          }))}
        />
      </div>

      {/* Unified Compact Desktop Top Bar (~56px) */}
      <div
        className={`hidden sm:flex flex-shrink-0 px-5 md:px-6 py-2.5 min-h-[56px] border-b-2 items-center justify-between gap-4 ${
          isGoingDark ? 'spire-modal-header border-black' : 'bg-ink-void border-stone-slate'
        }`}
      >
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2
            className={`font-condensed text-xl md:text-2xl leading-none font-bold uppercase tracking-wide truncate ${
              isGoingDark ? 'text-bone-parchment' : 'text-spire-gold'
            }`}
          >
            {characterClass.nameRu}
          </h2>
          <span
            className={`hidden lg:inline flex-shrink-0 font-mono text-[11px] font-bold uppercase tracking-widest ${
              isGoingDark ? 'text-[#7DD3FC]' : 'text-ash-muted'
            }`}
          >
            {characterClass.nameEn}
          </span>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <SpireTabs<'overview' | 'traits' | 'abilities'>
            aria-label="Разделы класса"
            value={activeTab}
            onValueChange={handleTabSelect}
            size="sm"
            options={tabItems.map(tab => ({
              value: tab.id,
              label: tab.desktopLabel,
            }))}
          />

          <SpireButton
            variant="clear"
            size="md"
            onClick={onClose}
            aria-label="Закрыть"
            title="Закрыть"
            className="w-10 h-10 !px-0 flex-shrink-0"
          >
            <X size={18} />
          </SpireButton>
        </div>
      </div>

      {/* Modal Content Area: Left Sidebar on Desktop Overview + Scrollable Body */}
      <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
        {activeTab === 'overview' && (
          <aside
            ref={sidebarScrollRef}
            className={`hidden sm:flex flex-col gap-4 w-[240px] md:w-[275px] flex-shrink-0 border-r-2 p-5 overflow-y-auto overscroll-contain ${
              isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
            }`}
          >
            {characterClass.image && (
              <div
                className={`aspect-[4/5] w-full overflow-hidden flex-shrink-0 border-2 ink-shadow ${
                  isGoingDark ? 'border-[#38BDF8] bg-[#0D1322]' : 'border-spire-gold bg-ink-charcoal'
                }`}
              >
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
              </div>
            )}

            <div>
              <span className="chamfer-tag inline-block px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                ДОСЬЕ КЛАССА
              </span>
            </div>

            <div
              className={`pt-3 border-t space-y-2 ${
                isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
              }`}
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ash-muted">
                Стартовые параметры
              </div>
              {renderStatPills('mt-0')}
            </div>
          </aside>
        )}

        {/* Modal Body */}
        <div
          ref={bodyScrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 md:p-6 space-y-5 md:space-y-6"
        >
          {/* TAB 1: OVERVIEW & LORE */}
          {activeTab === 'overview' && (
            <div className="space-y-5 md:space-y-6">
              {/* Mobile-only Scrollable Dossier Header */}
              <div
                className={`sm:hidden pb-5 border-b-2 space-y-3 ${
                  isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {characterClass.image && (
                    <div
                      className={`w-20 h-28 overflow-hidden flex-shrink-0 border-2 ink-shadow ${
                        isGoingDark ? 'border-[#38BDF8] bg-[#05070E]' : 'border-spire-gold bg-ink-void'
                      }`}
                    >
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
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-2">
                    {characterClass.quote && (
                      <blockquote
                        className={`border-l-2 pl-3 font-flavor text-[16px] leading-relaxed ${
                          isGoingDark ? 'border-[#38BDF8] text-[#E6DFD3]' : 'border-hellboy-crimson text-bone-parchment'
                        }`}
                      >
                        {characterClass.quote}
                      </blockquote>
                    )}
                    {characterClass.whoIs && (
                      <div
                        className={`font-mono text-[11px] font-bold leading-snug ${
                          isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                        }`}
                      >
                        {characterClass.whoIs}
                      </div>
                    )}
                  </div>
                </div>
                {renderStatPills('mt-3')}
              </div>

              {/* Desktop Class Identity Banner (whoIs) */}
              {characterClass.whoIs && (
                <div
                  className={`hidden sm:block p-4 border-2 border-l-4 ink-shadow ${
                    isGoingDark
                      ? 'bg-[#05070E] border-black border-l-[#38BDF8]'
                      : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
                  }`}
                >
                  <div
                    className={`font-mono text-[12px] font-bold uppercase tracking-wider leading-relaxed ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    {characterClass.whoIs}
                  </div>
                </div>
              )}

              {/* In a nutshell */}
              {characterClass.inANutshell && (
                <div className={`${boxClass} p-4 md:p-5 space-y-2`}>
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    В двух словах
                  </h4>
                  <p className="font-body text-[14px] md:text-[15px] leading-relaxed text-bone-parchment">
                    {characterClass.inANutshell}
                  </p>
                </div>
              )}

              {/* Key Mechanics Container (Single container with horizontal bullets) */}
              {characterClass.keyMechanics && characterClass.keyMechanics.length > 0 && (
                <div className={`${boxClass} p-4 md:p-5 space-y-3`}>
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    Ключевая механика
                  </h4>
                  <ul className="space-y-2.5">
                    {characterClass.keyMechanics.map((km, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment"
                      >
                        <span
                          className={`w-1.5 h-1.5 mt-2 flex-shrink-0 ${
                            isGoingDark ? 'bg-[#38BDF8]' : 'bg-hellboy-crimson'
                          }`}
                        />
                        <span>{km}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Class-specific Rule Block (e.g. Blood-Witchery) */}
              {characterClass.specialRule && (
                <div
                  className={`p-4 md:p-5 space-y-2.5 border-2 border-l-4 ink-shadow ${
                    isGoingDark
                      ? 'bg-[#0a1224] border-black border-l-[#38BDF8]'
                      : 'bg-ink-void border-stone-slate border-l-spire-gold'
                  }`}
                >
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    {characterClass.specialRule.title}
                  </h4>
                  <div className="space-y-2.5 max-w-[75ch]">
                    {characterClass.specialRule.paragraphs.map((paragraph, i) => (
                      <p key={i} className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}

            {/* What will you do */}
            {characterClass.whatWillYouDo && characterClass.whatWillYouDo.length > 0 && (
              <div className={`${boxClass} p-4 md:p-5 space-y-3`}>
                <h4
                  className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  Что вы будете делать в игре?
                </h4>
                <ul className="space-y-2">
                  {characterClass.whatWillYouDo.map((wd, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment"
                    >
                      <span className={`font-mono font-bold flex-shrink-0 ${isGoingDark ? 'text-[#38BDF8]' : 'text-spire-gold'}`}>
                        ›
                      </span>
                      <span>{wd}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Summary */}
            {characterClass.summary && (
              <div
                className={`p-4 md:p-5 space-y-2 border-2 border-l-4 ink-shadow ${
                  isGoingDark
                    ? 'bg-[#05070E] border-[#1E293B] border-l-[#38BDF8]'
                    : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
                }`}
              >
                <h4
                  className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  Итог: Кому подходит этот класс
                </h4>
                <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
                  {characterClass.summary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRAITS, BONDS & EQUIPMENT */}
        {activeTab === 'traits' && (
          <div className="space-y-5 md:space-y-6">
            {characterClass.refresh && (
              <div
                className={`p-4 md:p-5 border-2 border-l-4 ink-shadow ${
                  isGoingDark
                    ? 'bg-[#05070E] border-[#1E293B] border-l-hellboy-crimson'
                    : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
                }`}
              >
                <h4
                  className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  Отдушина (Refresh)
                </h4>
                <p className="font-body text-[13px] md:text-[14px] mt-1 leading-relaxed text-bone-parchment">
                  {characterClass.refresh}
                </p>
              </div>
            )}

            {characterClass.bonds && characterClass.bonds.length > 0 && (
              <div className={`${boxClass} p-4 md:p-5 space-y-3`}>
                <h4
                  className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  Связи персонажа (Bonds)
                </h4>
                <p className="font-body text-[13px] text-ash-muted">
                  При создании персонажа ответьте на эти сюжетные вопросы, чтобы вплести героя в мир Шпиля и команду:
                </p>
                <ul className="space-y-2.5">
                  {characterClass.bonds.map((bond, i) => (
                    <li
                      key={i}
                      className={`p-3.5 border font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment ${
                        isGoingDark ? 'bg-[#0D1322] border-[#1E293B]' : 'bg-ink-charcoal border-stone-slate'
                      }`}
                    >
                      {bond}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {characterClass.equipment ? (
              <div className={`${boxClass} p-4 md:p-5 space-y-5`}>
                <div
                  className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b-2 ${
                    isGoingDark ? 'border-[#1E293B]' : 'border-stone-slate'
                  }`}
                >
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    Стартовая Экипировка (Equipment)
                  </h4>
                  {characterClass.equipment.choiceGroups && characterClass.equipment.choiceGroups.length > 0 && (
                    <span className="font-mono text-[11px] font-bold uppercase text-ash-muted">
                      Выберите подходящий стартовый комплект
                    </span>
                  )}
                </div>

                {characterClass.equipment.fixed && characterClass.equipment.fixed.length > 0 && (
                  <div className="space-y-2">
                    <div
                      className={`font-mono text-[11px] font-bold uppercase tracking-wider ${
                        isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                      }`}
                    >
                      Гарантированная базовая экипировка
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {characterClass.equipment.fixed.map((item, i) => (
                        <li
                          key={i}
                          className={`p-3 border font-body text-[12px] md:text-[13px] flex items-center gap-2 text-bone-parchment ${
                            isGoingDark ? 'bg-[#0D1322] border-[#1E293B]' : 'bg-ink-charcoal border-stone-slate'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 flex-shrink-0 bg-spire-gold" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {characterClass.equipment.choiceGroups &&
                  characterClass.equipment.choiceGroups.map((group, groupIdx) => (
                    <div key={groupIdx} className="space-y-3 pt-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-hellboy-crimson" />
                          <h5
                            className={`font-mono text-[12px] font-bold uppercase tracking-wider ${
                              isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                            }`}
                          >
                            {group.name}
                          </h5>
                        </div>
                        <span className="chamfer-tag px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider">
                          1 из {group.options.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.options.map((opt, optIdx) => {
                          const isSelected = (selectedEquipmentChoices[groupIdx] ?? 0) === optIdx;
                          return (
                            <div
                              key={optIdx}
                              onClick={() =>
                                setSelectedEquipmentChoices(prev => ({ ...prev, [groupIdx]: optIdx }))
                              }
                              className={`p-4 border-2 transition-colors cursor-pointer flex flex-col justify-between space-y-3 ${
                                isSelected
                                  ? isGoingDark
                                    ? 'bg-[#0D1322] border-[#38BDF8] crimson-shadow'
                                    : 'bg-ink-charcoal border-spire-gold crimson-shadow'
                                  : isGoingDark
                                    ? 'bg-[#05070E] border-[#1E293B] hover:border-[#38BDF8]'
                                    : 'bg-ink-void border-stone-slate hover:border-spire-gold'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`font-mono text-[12px] font-bold uppercase ${
                                      isSelected
                                        ? isGoingDark
                                          ? 'text-[#7DD3FC]'
                                          : 'text-spire-gold'
                                        : 'text-ash-muted'
                                    }`}
                                  >
                                    {opt.label}
                                  </span>
                                  <div
                                    className={`w-4 h-4 border-2 flex items-center justify-center flex-shrink-0 ${
                                      isSelected
                                        ? isGoingDark
                                          ? 'border-[#38BDF8] bg-[#38BDF8] text-[#05070E]'
                                          : 'border-spire-gold bg-spire-gold text-ink-void'
                                        : 'border-stone-slate'
                                    }`}
                                  >
                                    {isSelected && <span className="w-1.5 h-1.5 bg-ink-void" />}
                                  </div>
                                </div>

                                <ul className="space-y-1.5">
                                  {opt.items.map((it, itemIdx) => (
                                    <li
                                      key={itemIdx}
                                      className="font-body text-[12px] md:text-[13px] leading-relaxed flex items-start gap-1.5 text-bone-parchment"
                                    >
                                      <span className="text-spire-gold mt-0.5">›</span>
                                      <span>{it}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {opt.note && (
                                <p className="text-[11px] italic pt-2 border-t border-stone-slate leading-tight text-ash-muted">
                                  {opt.note}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              characterClass.startingEquipment &&
              characterClass.startingEquipment.length > 0 && (
                <div className={`${boxClass} p-4 md:p-5 space-y-3`}>
                  <h4
                    className={`font-condensed text-[15px] font-bold uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    Стартовая Экипировка (Equipment)
                  </h4>
                  <ul className="space-y-2">
                    {characterClass.startingEquipment.map((eq, i) => (
                      <li
                        key={i}
                        className={`p-3.5 border font-body text-[12px] md:text-[14px] leading-relaxed text-bone-parchment ${
                          isGoingDark ? 'bg-[#0D1322] border-[#1E293B]' : 'bg-ink-charcoal border-stone-slate'
                        }`}
                      >
                        {eq}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            )}
          </div>
        )}

        {/* TAB 3: ABILITIES */}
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
                mobileLayout="wrap"
                size="sm"
                buttonClassName="min-h-[44px] sm:min-h-0"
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAbilities.map(ab => (
                  <SpireCard key={ab.id} className="p-4 md:p-5 flex flex-col justify-between space-y-2">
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
                                  : 'bg-ink-void text-bone-parchment border border-stone-slate'
                            }`}
                          >
                            {ab.tier === 'core'
                              ? 'Ключевое'
                              : ab.tier === 'low'
                                ? 'Малое'
                                : ab.tier === 'medium'
                                  ? 'Среднее'
                                  : 'Высокого уровня'}
                          </span>
                        </div>
                      </div>
                      <p className="font-body text-[12px] md:text-[14px] leading-relaxed text-bone-parchment whitespace-pre-line">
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
                className="min-h-[44px] sm:min-h-0"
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
                className="min-h-[44px] sm:min-h-0"
              >
                Следующий
              </SpireButton>
            )}
          </div>

          <SpireButton
            variant="crimson"
            size="md"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-0"
          >
            Закрыть справочник класса
          </SpireButton>
        </div>
    </SpireModalShell>
  );
};
