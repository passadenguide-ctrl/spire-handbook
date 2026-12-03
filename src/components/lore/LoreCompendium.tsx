import React, { useEffect, useRef, useState, useCallback } from 'react';
import { IntroView } from './IntroView';
import { RacesView } from './RacesView';
import { DomainsDistrictsView } from './DomainsDistrictsView';
import { GodsView } from './GodsView';
import { BookOpen, Users, Compass, Sparkles, Moon, Sun, Eye, Skull, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from '../../router/RouterContext';
import { LoreCategory } from '../../router/router';
import { useTheme } from '../../theme/ThemeContext';
import racesData from '../../data/lore/races.json';
import godsDataRaw from '../../data/lore/gods.json';
import { RaceInfo, ReligionsData } from '../../types/lore';

export type LoreTab = LoreCategory;

interface LoreCompendiumProps {
  onNavigateToMap: (districtId?: string) => void;
  initialDistrictId?: string;
  initialTab?: LoreTab;
}

// Top fixed stack height: Navbar (64px)
const UPPER_CHROME_HEIGHT = 64;

interface LoreSliderRowProps {
  children: React.ReactNode;
  isGoingDark: boolean;
  compact?: boolean;
}

/** Horizontal slider bar with left/right scroll buttons when lore tabs overflow */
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
    `shrink-0 flex items-center justify-center transition-all ${
      compact ? 'w-7 h-7' : 'w-8 h-8'
    } ${
      isGoingDark
        ? enabled
          ? 'bg-[#0b1733] text-[#7dd3fc] border border-[#1e315c] hover:border-[#38bdf8] hover:text-white'
          : 'bg-[#040812] text-[#334155] border border-[#0f172a] cursor-default'
        : enabled
          ? 'rounded-lg bg-[#141724] text-[#e5b83b] border border-[#3e2d14] hover:bg-[#1f2437]'
          : 'rounded-lg bg-[#090b11] text-[#423c31] border border-transparent cursor-default'
    }`;

  return (
    <div
      className={`flex items-center gap-1.5 p-1.5 backdrop-blur-md ${
        isGoingDark
          ? compact
            ? 'bg-[#050a18]/95 border-2 border-black shadow-[3px_3px_0px_#000000]'
            : 'bg-[#081022]/95 border-2 border-black shadow-[4px_4px_0px_#000000]'
          : compact
            ? 'rounded-xl bg-[#0d0f17]/95 border border-[#2b2518] shadow-sm'
            : 'rounded-2xl bg-[#090b11]/95 border border-[#3e2d14] shadow-md'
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
        className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-1 min-w-0"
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
}) => {
  const { route, navigate } = useRouter();
  const { isGoingDark } = useTheme();
  const currentTab: LoreTab = route.loreTab || 'intro';

  const stickyNavRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [stickyNavHeight, setStickyNavHeight] = useState<number>(68);

  const races = racesData as RaceInfo[];
  const selectedRaceId = route.raceId || 'drow';

  const godsData = godsDataRaw as ReligionsData;
  const godSubsections = godsData.subsections;
  const selectedGodSubId = route.godSubsectionId || 'damnu';
  const currentGodSub = godSubsections.find(s => s.id === selectedGodSubId) || godSubsections[0];
  const godFaces = currentGodSub.faces || [];
  const selectedGodFaceId =
    (route.godFaceId && godFaces.some(f => f.id === route.godFaceId) ? route.godFaceId : undefined) ||
    godFaces[0]?.id ||
    'limye';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const el = stickyNavRef.current;
    if (!el) return;

    const updateHeight = () => {
      setStickyNavHeight(el.offsetHeight);
    };

    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [currentTab, selectedGodSubId]);

  const scrollToTopIfNeeded = () => {
    if (window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const tabs: Array<{ id: LoreTab; label: string; icon: React.ReactNode }> = [
    { id: 'intro', label: 'Введение в Шпиль', icon: <BookOpen size={16} /> },
    { id: 'races', label: 'Народы Шпиля', icon: <Users size={16} /> },
    { id: 'domains', label: 'Районы и Домены', icon: <Compass size={16} /> },
    { id: 'gods', label: 'Религии и Пантеон', icon: <Sparkles size={16} /> },
  ];

  const handleTabChange = (tabId: LoreTab) => {
    navigate({
      tab: 'lore',
      loreTab: tabId,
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
    const firstFaceId = targetSub?.faces && targetSub.faces.length > 0 ? targetSub.faces[0].id : undefined;
    navigate({
      tab: 'lore',
      loreTab: 'gods',
      godSubsectionId: subId,
      godFaceId: firstFaceId,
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

  const getGodSubIcon = (id: string, isSelected: boolean) => {
    const color = isSelected
      ? isGoingDark
        ? 'text-[#7dd3fc]'
        : 'text-[#e5b83b]'
      : isGoingDark
        ? 'text-[#64748b]'
        : 'text-[#6e685c]';
    switch (id) {
      case 'damnu':
        return <Moon size={16} className={color} />;
      case 'charnel':
        return <Skull size={16} className={color} />;
      case 'solar-pantheon':
        return <Sun size={16} className={color} />;
      case 'forbidden-cults':
        return <Eye size={16} className={color} />;
      default:
        return <Sparkles size={16} className={color} />;
    }
  };

  const stickyBottomPx = UPPER_CHROME_HEIGHT + stickyNavHeight;

  return (
    <div
      className="space-y-4 w-full"
      style={{ '--lore-sticky-bottom': `${stickyBottomPx}px` } as React.CSSProperties}
    >
      {/* Unified Sticky Top Navigation Stack for Lore & Sub-Categories */}
      <div
        ref={stickyNavRef}
        className={`sticky top-16 z-20 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10 pt-2.5 pb-3 space-y-2.5 transition-all duration-200 ${
          isScrolled
            ? isGoingDark
              ? 'bg-[#03050b]/95 backdrop-blur-md border-b-2 border-black shadow-[0_8px_0px_rgba(0,0,0,0.85)]'
              : 'bg-[#06080d]/95 backdrop-blur-md border-b border-[#302310]/90 shadow-[0_12px_32px_rgba(0,0,0,0.9)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        {/* Row 1: Category Tabs Bar */}
        <LoreSliderRow isGoingDark={isGoingDark}>
            {tabs.map(tab => {
              const isSelected = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-heading font-semibold transition-all ${
                    isGoingDark
                      ? isSelected
                        ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                        : 'text-[#94a3b8] hover:text-white hover:bg-[#111d38] border border-transparent'
                      : isSelected
                        ? 'rounded-xl bg-[#780016] text-white shadow-md border border-[#c59b27]/40'
                        : 'rounded-xl text-[#9c9587] hover:text-[#e0dacf] hover:bg-[#141724] border border-transparent'
                  }`}
                >
                  <span
                    className={
                      isSelected
                        ? isGoingDark
                          ? 'text-[#7dd3fc]'
                          : 'text-[#f0ca5b]'
                        : isGoingDark
                          ? 'text-[#64748b]'
                          : 'text-[#6e685c]'
                    }
                  >
                    {tab.icon}
                  </span>
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
        </LoreSliderRow>

        {/* Row 2 (Races): Race Selector Pill Tabs */}
        {currentTab === 'races' && (
          <LoreSliderRow isGoingDark={isGoingDark}>
            {races.map(race => {
              const isSelected = race.id === selectedRaceId;
              return (
                <button
                  key={race.id}
                  onClick={() => handleSelectRace(race.id)}
                  className={`shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-heading font-semibold transition-all ${
                    isGoingDark
                      ? isSelected
                        ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                        : 'text-[#94a3b8] hover:text-white hover:bg-[#111d38] border border-transparent'
                      : isSelected
                        ? 'rounded-xl bg-[#780016] text-[#ffffff] shadow-md border border-[#c59b27]/40'
                        : 'rounded-xl text-[#9c9587] hover:text-[#e0dacf] hover:bg-[#141724] border border-transparent'
                  }`}
                >
                  <Users
                    size={15}
                    className={
                      isSelected
                        ? isGoingDark
                          ? 'text-[#7dd3fc]'
                          : 'text-[#e5b83b]'
                        : isGoingDark
                          ? 'text-[#64748b]'
                          : 'text-[#6e685c]'
                    }
                  />
                  <span className="whitespace-nowrap">{race.nameRu}</span>
                </button>
              );
            })}
          </LoreSliderRow>
        )}

        {/* Row 2 & 3 (Gods): Religion Subsection & Three Faces Navigation */}
        {currentTab === 'gods' && (
          <>
            <LoreSliderRow isGoingDark={isGoingDark}>
              {godSubsections.map(sub => {
                const isSelected = sub.id === selectedGodSubId;
                return (
                  <button
                    key={sub.id}
                    onClick={() => handleSelectGodSub(sub.id)}
                    className={`shrink-0 flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-heading font-semibold transition-all ${
                      isGoingDark
                        ? isSelected
                          ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                          : 'text-[#94a3b8] hover:text-white hover:bg-[#111d38] border border-transparent'
                        : isSelected
                          ? 'rounded-xl bg-[#780016] text-[#ffffff] shadow-md border border-[#c59b27]/40'
                          : 'rounded-xl text-[#9c9587] hover:text-[#e0dacf] hover:bg-[#141724] border border-transparent'
                    }`}
                  >
                    {getGodSubIcon(sub.id, isSelected)}
                    <span className="whitespace-nowrap">{sub.title}</span>
                  </button>
                );
              })}
            </LoreSliderRow>

            {godFaces.length > 0 && (
              <LoreSliderRow isGoingDark={isGoingDark} compact>
                {godFaces.map(face => {
                  const isSelected = face.id === selectedGodFaceId;
                  const isPlaceholder = face.isPlaceholder;

                  return (
                    <button
                      key={face.id}
                      onClick={() => handleSelectGodFace(face.id)}
                      className={`shrink-0 flex items-center gap-2 px-3 py-1.5 text-xs font-heading font-medium transition-all ${
                        isGoingDark
                          ? isSelected
                            ? 'bg-[#0b1c3d] text-[#7dd3fc] border-2 border-[#38bdf8] shadow-[2px_2px_0px_#000000] font-semibold'
                            : 'text-[#94a3b8] hover:text-white hover:bg-[#111d38] border border-transparent'
                          : isSelected
                            ? 'rounded-lg bg-[#231418] text-[#f5d061] border border-[#780016] shadow-sm font-semibold'
                            : 'rounded-lg text-[#8c8577] hover:text-[#d4cebf] hover:bg-[#141724] border border-transparent'
                      }`}
                    >
                      {currentGodSub.id === 'solar-pantheon' ? (
                        <Sun
                          size={13}
                          className={
                            isSelected
                              ? isGoingDark
                                ? 'text-[#38bdf8]'
                                : 'text-[#f5d061]'
                              : isGoingDark
                                ? 'text-[#64748b]'
                                : 'text-[#5e584c]'
                          }
                        />
                      ) : (
                        <Moon
                          size={13}
                          className={
                            isSelected
                              ? isGoingDark
                                ? 'text-[#38bdf8]'
                                : 'text-[#f5d061]'
                              : isGoingDark
                                ? 'text-[#64748b]'
                                : 'text-[#5e584c]'
                          }
                        />
                      )}
                      <span className="whitespace-nowrap">{face.nameRu}</span>
                      {isPlaceholder && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 ${
                            isGoingDark
                              ? 'bg-[#03050b] text-[#7dd3fc] border border-black font-mono'
                              : 'rounded bg-[#1f1b14] text-[#a89260] border border-[#3d321c]'
                          }`}
                        >
                          Скоро
                        </span>
                      )}
                    </button>
                  );
                })}
              </LoreSliderRow>
            )}
          </>
        )}
      </div>

      {/* Main Tab Content */}
      <main className="min-h-[60vh]">
        {currentTab === 'intro' && (
          <IntroView
            onNavigateToMap={() => onNavigateToMap()}
          />
        )}
        {currentTab === 'races' && <RacesView />}
        {currentTab === 'domains' && (
          <DomainsDistrictsView
            onNavigateToMap={(distId) => onNavigateToMap(distId)}
            initialDistrictId={initialDistrictId}
          />
        )}
        {currentTab === 'gods' && <GodsView />}
      </main>
    </div>
  );
};
