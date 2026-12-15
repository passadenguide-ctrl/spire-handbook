import React, { Suspense, lazy } from 'react';
import { Navbar } from './components/layout/Navbar';
import { ClassesList } from './components/classes/ClassesList';
import { LandingPage } from './components/landing/LandingPage';
import { RouterProvider, useRouter } from './router/RouterContext';
import { ThemeProvider, useTheme } from './theme/ThemeContext';

// Code-split heavy tabs to reduce initial bundle and memory overhead
const ExtraAdvancesList = lazy(() =>
  import('./components/extra_advances/ExtraAdvancesList').then(m => ({ default: m.ExtraAdvancesList }))
);
const DistrictMap = lazy(() =>
  import('./components/districts/DistrictMap').then(m => ({ default: m.DistrictMap }))
);
const LoreCompendium = lazy(() =>
  import('./components/lore/LoreCompendium').then(m => ({ default: m.LoreCompendium }))
);
const EquipmentTable = lazy(() =>
  import('./components/equipment/EquipmentTable').then(m => ({ default: m.EquipmentTable }))
);
const RulesAndTools = lazy(() =>
  import('./components/rules/RulesAndTools').then(m => ({ default: m.RulesAndTools }))
);

const TabLoadingFallback: React.FC = () => {
  const { isGoingDark } = useTheme();
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div
        className={`w-10 h-10 border-2 flex items-center justify-center ${
          isGoingDark
            ? 'bg-[#0a1224] border-black shadow-[3px_3px_0_#000000] text-[#38bdf8]'
            : 'bg-ink-charcoal border-spire-gold text-spire-gold ink-shadow'
        }`}
      >
        <span className="w-3 h-3 bg-hellboy-crimson animate-pulse" aria-hidden="true" />
      </div>
      <span
        className={`text-[12px] font-mono font-bold tracking-widest uppercase ${
          isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
        }`}
      >
        {isGoingDark ? 'РАСШИФРОВКА АРХИВА МИНИСТЕРСТВА...' : 'ЗАГРУЗКА ДАННЫХ ШПИЛЯ...'}
      </span>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { route, navigate } = useRouter();
  const { isGoingDark } = useTheme();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToMap = (districtId?: string) => {
    navigate({
      tab: 'map',
      districtId: districtId || undefined,
    });
  };

  const handleNavigateToLore = (districtId?: string) => {
    navigate({
      tab: 'lore',
      loreTab: 'domains',
      districtId: districtId || undefined,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLanding = route.tab === 'landing';
  const isMapActive = route.tab === 'map';

  return (
    <div
      className={`min-h-screen flex flex-col bg-transparent text-[var(--spire-text)] transition-colors duration-200 relative ${
        isGoingDark
          ? 'selection:bg-[#b91c1c] selection:text-white'
          : 'selection:bg-hellboy-crimson selection:text-pure-white'
      }`}
    >
      {/* Flat Comic Ink Backdrop & Optional Going Dark Lumen */}
      <div className="spire-bg-layer" />
      <div className="spire-corebook-lumen" aria-hidden="true" />

      {isLanding ? (
        <LandingPage />
      ) : (
        <>
          {/* Top Navigation (Stitch Mignola & Adrian Stone Shell) */}
          <Navbar
            currentTab={route.tab}
            onTabChange={tab => navigate({ tab })}
          />

          {/* Main Content Area */}
          <main
            className={`flex-1 w-full mx-auto ${
              isMapActive
                ? 'max-w-[1440px] px-4 py-6 md:px-6 md:py-8 flex flex-col gap-6 md:gap-8'
                : route.tab === 'lore'
                  ? 'max-w-7xl px-4 py-6 md:px-6 md:py-10 flex flex-col gap-6 md:gap-8'
                  : 'max-w-7xl px-4 py-6 md:px-6 md:py-12 flex flex-col gap-6 md:gap-12'
            }`}
          >
            <Suspense fallback={<TabLoadingFallback />}>
              {route.tab === 'classes' && <ClassesList />}
              {route.tab === 'extra' && <ExtraAdvancesList />}
              {route.tab === 'lore' && (
                <LoreCompendium
                  onNavigateToMap={handleNavigateToMap}
                  initialDistrictId={route.districtId}
                  initialTab={route.loreTab}
                />
              )}
              {route.tab === 'map' && (
                <DistrictMap
                  isCompactScreen={true}
                  initialDistrictId={route.districtId}
                  onNavigateToLore={handleNavigateToLore}
                />
              )}
              {route.tab === 'equipment' && <EquipmentTable />}
              {route.tab === 'rules' && <RulesAndTools />}
            </Suspense>
          </main>

          {/* Atmospheric Comic-Ink Footer */}
          <footer
            className={`mt-12 md:mt-16 py-8 md:py-10 border-t-2 transition-colors ${
              isGoingDark
                ? 'bg-[#04070f] border-black text-[#94a3b8]'
                : 'bg-ink-charcoal border-stone-slate text-ash-muted'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`w-6 h-6 flex items-center justify-center font-display text-sm font-bold ${
                      isGoingDark
                        ? 'border-2 border-black shadow-[2px_2px_0_#000000] bg-[linear-gradient(90deg,#000000_46%,#f8fafc_46%,#f8fafc_54%,#0a1224_54%)] text-[#38bdf8]'
                        : 'bg-hellboy-crimson border border-bone-parchment text-pure-white ink-shadow'
                    }`}
                  >
                    S
                  </span>
                  <span
                    className={`font-condensed font-bold text-base md:text-lg uppercase tracking-wider ${
                      isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                    }`}
                  >
                    ШПИЛЬ: Город Должен Пасть
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ash-muted uppercase tracking-wider">
                    // SPIRE: THE CITY MUST FALL
                  </span>
                  {isGoingDark && <span className="spire-archive-stamp">СЕКРЕТНО</span>}
                </div>

                <blockquote
                  className={`border-l-2 md:border-l-4 pl-3 md:pl-4 py-0.5 font-display italic text-[16px] md:text-[17px] leading-relaxed ${
                    isGoingDark ? 'border-[#b91c1c] text-[#e2e8f0]' : 'border-hellboy-crimson text-bone-parchment'
                  }`}
                >
                  «Мы не выбирали эту войну. Но мы сделаем так, чтобы солнце наконец зашло над башней аэльфиров.»
                </blockquote>

                <p className={`font-mono text-[11px] uppercase tracking-wider ${isGoingDark ? 'text-[#64748b]' : 'text-ash-muted'}`}>
                  {isGoingDark
                    ? 'Засекреченный архив Министерства Нашей Сокрытой Госпожи.'
                    : 'Русскоязычный справочник игрока и Мастера по материалам официальных книг правил.'}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={scrollToTop}
                  className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-[12px] font-bold uppercase tracking-wider border-2 transition-colors duration-100 cursor-pointer ${
                    isGoingDark
                      ? 'bg-[#0a1224] hover:bg-[#b91c1c] text-[#e2e8f0] border-black shadow-[3px_3px_0_#000000]'
                      : 'chamfer-btn bg-ink-void text-bone-parchment border-spire-gold hover:bg-spire-gold hover:text-ink-void ink-shadow'
                  }`}
                >
                  <span>↑ Наверх</span>
                </button>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <RouterProvider>
        <AppContent />
      </RouterProvider>
    </ThemeProvider>
  );
};

export default App;
