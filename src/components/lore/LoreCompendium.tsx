import React, { useEffect, useRef, useState, useCallback } from 'react';
import { IntroView } from './IntroView';
import { RacesView } from './RacesView';
import { DomainsDistrictsView } from './DomainsDistrictsView';
import { GodsView } from './GodsView';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from '../../router/RouterContext';
import { LoreCategory } from '../../router/router';
import { useTheme } from '../../theme/ThemeContext';
import racesData from '../../data/lore/races.json';
import godsDataRaw from '../../data/lore/gods.json';
import { RaceInfo, ReligionsData } from '../../types/lore';
import { SpireTabs } from '@/components/ui';

export type LoreTab = LoreCategory;

interface LoreCompendiumProps {
  onNavigateToMap: (districtId?: string) => void;
  initialDistrictId?: string;
  initialTab?: LoreTab;
}

interface LoreSliderRowProps {
  children: React.ReactNode;
  isGoingDark: boolean;
  compact?: boolean;
}

/** Horizontal slider bar with angular comic-ink scroll buttons when lore tabs overflow */
const LoreSliderRow: React.FC<LoreSliderRowProps> = ({ children, isGoingDark, compact = false }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }
    window.addEventListener('resize', updateScrollState);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, children]);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(220, Math.floor(el.clientWidth * 0.55));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const showControls = canLeft || canRight;
  const btnCls = (enabled: boolean) =>
    `shrink-0 flex items-center justify-center rounded-none transition-colors border ${
      compact ? 'w-7 h-7' : 'w-8 h-8'
    } ${
      isGoingDark
        ? enabled
          ? 'bg-[#03050b] text-[#7dd3fc] border-black hover:border-[#38bdf8] hover:bg-[#111d38]'
          : 'bg-[#03050b] text-[#334155] border-black/50 cursor-default'
        : enabled
          ? 'bg-ink-void text-spire-gold border-stone-slate hover:border-spire-gold hover:bg-hellboy-crimson hover:text-pure-white'
          : 'bg-ink-void text-stone-slate border-stone-slate/50 cursor-default'
    }`;

  return (
    <div
      className={`flex items-center gap-1.5 p-1 border-2 rounded-none ${
        isGoingDark
          ? 'bg-[#03060e] border-black shadow-[3px_3px_0_#000000]'
          : 'bg-ink-charcoal border-stone-slate ink-shadow'
      }`}
    >
      {showControls && (
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          disabled={!canLeft}
          aria-label="Прокрутить разделы влево"
          className={btnCls(canLeft)}
        >
          <ChevronLeft size={16} />
        </button>
      )}
      <div
        ref={scrollerRef}
        onScroll={updateScrollState}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth flex-1 min-w-0"
      >
        {children}
      </div>
      {showControls && (
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          disabled={!canRight}
          aria-label="Прокрутить разделы вправо"
          className={btnCls(canRight)}
        >
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
};

export const LoreCompendium: React.FC<LoreCompendiumProps> = ({
  onNavigateToMap,
  initialDistrictId,
  initialTab = 'intro',
}) => {
  const { route, navigate } = useRouter();
  const { isGoingDark } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const stickyNavRef = useRef<HTMLDivElement>(null);
  const [stickyNavHeight, setStickyNavHeight] = useState(112);
  const [headerHeight, setHeaderHeight] = useState(82);

  const currentTab: LoreTab = route.loreTab || initialTab;

  const tabs: Array<{ id: LoreTab; label: string }> = [
    { id: 'intro', label: 'Введение в Шпиль' },
    { id: 'races', label: 'Народы Шпиля' },
    { id: 'domains', label: 'Районы и Домены' },
    { id: 'gods', label: 'Религии и Пантеон' },
  ];

  const races: RaceInfo[] = racesData as RaceInfo[];
  const godsData = godsDataRaw as ReligionsData;
  const godSubsections = godsData.subsections;

  const selectedRaceId = route.raceId || 'drow';
  const selectedGodSubId = route.godSubsectionId || 'damnu';
  const currentGodSub = godSubsections.find(s => s.id === selectedGodSubId) || godSubsections[0];
  const godFaces = currentGodSub.faces || [];
  const selectedGodFaceId =
    (route.godFaceId && godFaces.some(f => f.id === route.godFaceId) ? route.godFaceId : undefined) ||
    godFaces[0]?.id ||
    '';

  // Measure both global header and sticky lore nav stack cleanly
  useEffect(() => {
    const headerEl = document.querySelector('header');
    const measureHeader = () => {
      if (headerEl) {
        setHeaderHeight(Math.round(headerEl.getBoundingClientRect().height));
      }
    };
    measureHeader();

    const navEl = stickyNavRef.current;
    const observers: ResizeObserver[] = [];

    if (typeof ResizeObserver !== 'undefined') {
      if (headerEl) {
        const roH = new ResizeObserver(measureHeader);
        roH.observe(headerEl);
        observers.push(roH);
      }
      if (navEl) {
        const roN = new ResizeObserver(entries => {
          for (const entry of entries) {
            setStickyNavHeight(Math.round(entry.contentRect.height) + 18);
          }
        });
        roN.observe(navEl);
        observers.push(roN);
      }
    }

    const onScroll = () => {
      const next = window.scrollY > 12;
      setIsScrolled(prev => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureHeader);
    return () => {
      observers.forEach(o => o.disconnect());
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureHeader);
    };
  }, [currentTab, selectedGodSubId]);

  const scrollToTopIfNeeded = () => {
    if (window.scrollY > 220) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleTabChange = (tabId: LoreTab) => {
    navigate({
      tab: 'lore',
      loreTab: tabId,
      districtId: initialDistrictId,
    });
    scrollToTopIfNeeded();
  };

  const handleSelectRace = (raceId: string) => {
    navigate({
      tab: 'lore',
      loreTab: 'races',
      raceId,
    });
    scrollToTopIfNeeded();
  };

  const handleSelectGodSub = (subId: string) => {
    const targetSub = godSubsections.find(s => s.id === subId);
    navigate({
      tab: 'lore',
      loreTab: 'gods',
      godSubsectionId: subId,
      godFaceId: targetSub?.faces?.[0]?.id,
    });
    scrollToTopIfNeeded();
  };

  const handleSelectGodFace = (faceId: string) => {
    navigate({
      tab: 'lore',
      loreTab: 'gods',
      godSubsectionId: selectedGodSubId,
      godFaceId: faceId,
    });
    scrollToTopIfNeeded();
  };

  const stickyBottomPx = headerHeight + stickyNavHeight;

  return (
    <div
      className="flex flex-col gap-6 w-full"
      style={{ '--lore-sticky-bottom': `${stickyBottomPx}px` } as React.CSSProperties}
    >
      {/* Unified Sticky Sub-Navigation Stack (pinned directly under global header) */}
      <div
        ref={stickyNavRef}
        style={{ top: `${headerHeight}px` }}
        className={`sticky z-20 -mx-4 px-4 md:-mx-6 md:px-6 pt-3 pb-3 space-y-2 transition-colors ${
          isScrolled
            ? isGoingDark
              ? 'bg-[#04070f]/96 backdrop-blur-md border-b-2 border-black shadow-[0_4px_0_#000000]'
              : 'bg-ink-void border-b-2 border-stone-slate ink-shadow'
            : 'bg-transparent border-b-2 border-transparent'
        }`}
      >
        {/* Row 1: Category Tabs Bar */}
        <LoreSliderRow isGoingDark={isGoingDark}>
          <SpireTabs<LoreTab>
            aria-label="Разделы хроник"
            value={currentTab}
            onValueChange={handleTabChange}
            size="md"
            wrapperClassName="overflow-visible py-0"
            className="!border-0 !shadow-none !bg-transparent !p-0"
            options={tabs.map(tab => ({
              value: tab.id,
              label: tab.label,
            }))}
          />
        </LoreSliderRow>

        {/* Row 2 (Races) */}
        {currentTab === 'races' && (
          <LoreSliderRow isGoingDark={isGoingDark}>
            <SpireTabs<string>
              aria-label="Народы Шпиля"
              value={selectedRaceId}
              onValueChange={handleSelectRace}
              size="md"
              wrapperClassName="overflow-visible py-0"
              className="!border-0 !shadow-none !bg-transparent !p-0"
              options={races.map(race => ({
                value: race.id,
                label: race.nameRu,
              }))}
            />
          </LoreSliderRow>
        )}

        {/* Row 2 & 3 (Gods) */}
        {currentTab === 'gods' && (
          <>
            <LoreSliderRow isGoingDark={isGoingDark}>
              <SpireTabs<string>
                aria-label="Пантеоны и культы"
                value={selectedGodSubId}
                onValueChange={handleSelectGodSub}
                size="md"
                wrapperClassName="overflow-visible py-0"
                className="!border-0 !shadow-none !bg-transparent !p-0"
                options={godSubsections.map(sub => ({
                  value: sub.id,
                  label: sub.title,
                }))}
              />
            </LoreSliderRow>

            {godFaces.length > 0 && (
              <LoreSliderRow isGoingDark={isGoingDark} compact>
                <SpireTabs<string>
                  aria-label="Божества и лики"
                  value={selectedGodFaceId}
                  onValueChange={handleSelectGodFace}
                  size="sm"
                  wrapperClassName="overflow-visible py-0"
                  className="!border-0 !shadow-none !bg-transparent !p-0"
                  options={godFaces.map(face => ({
                    value: face.id,
                    label: face.isPlaceholder ? `${face.nameRu} (Скоро)` : face.nameRu,
                  }))}
                />
              </LoreSliderRow>
            )}
          </>
        )}
      </div>

      {/* Main Article Content */}
      <section className="min-h-[60vh]">
        {currentTab === 'intro' && (
          <IntroView onNavigateToMap={() => onNavigateToMap()} />
        )}
        {currentTab === 'races' && <RacesView />}
        {currentTab === 'domains' && (
          <DomainsDistrictsView
            onNavigateToMap={distId => onNavigateToMap(distId)}
            initialDistrictId={initialDistrictId}
          />
        )}
        {currentTab === 'gods' && <GodsView />}
      </section>
    </div>
  );
};
