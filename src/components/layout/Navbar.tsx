import React from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { GoingDarkButton } from '@/components/ui';
import { MainTab } from '../../router/router';

export type NavTab = Exclude<MainTab, 'landing'>;

interface NavbarProps {
  currentTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
}> = [
  { id: 'classes', label: 'Классы' },
  { id: 'extra', label: 'Доп. Продвижения' },
  { id: 'lore', label: 'Хроники' },
  { id: 'map', label: 'Карта' },
  { id: 'equipment', label: 'Снаряжение и Теги' },
  { id: 'rules', label: 'Механики и Последствия' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange }) => {
  const { isGoingDark } = useTheme();

  return (
    <header
      className={`sticky top-0 z-30 border-b-2 transition-colors duration-100 ${
        isGoingDark
          ? 'bg-[#04070f]/97 backdrop-blur-md border-black shadow-[0_4px_0_#000000]'
          : 'bg-ink-void border-stone-slate'
      }`}
    >
      {/* Top Bar: Brand + Desktop 6-Tab Nav + Going Dark Button */}
      <div className="max-w-[1440px] mx-auto px-4 py-3 xl:px-6 xl:py-3.5 flex items-center justify-between gap-3 xl:gap-6">
        {/* Brand Emblem (Button-Container linking back to Landing Poster #/) */}
        <a
          href="#/"
          onClick={e => {
            e.preventDefault();
            onTabChange('landing');
          }}
          aria-label="На главную страницу — Постер Шпиль"
          title="На главную страницу"
          className="flex items-center gap-2.5 xl:gap-3 shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spire-gold"
        >
          <div
            className={`w-8 h-8 xl:w-10 xl:h-10 flex items-center justify-center transition-transform duration-100 group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] ${
              isGoingDark
                ? 'border-2 border-black shadow-[3px_3px_0_#000000] bg-[linear-gradient(90deg,#000000_46%,#f8fafc_46%,#f8fafc_54%,#0a1224_54%)]'
                : 'bg-hellboy-crimson border-2 border-bone-parchment ink-shadow'
            }`}
          >
            <span
              className={`font-display text-lg xl:text-2xl font-bold leading-none ${
                isGoingDark ? 'text-[#38bdf8] drop-shadow-[0_0_4px_#000]' : 'text-pure-white'
              }`}
            >
              S
            </span>
          </div>
          <div className="flex flex-col">
            <span
              className={`font-condensed text-sm xl:text-lg font-bold tracking-widest uppercase leading-none transition-colors duration-100 ${
                isGoingDark
                  ? 'text-[#f8fafc] group-hover:text-[#7dd3fc]'
                  : 'text-bone-parchment group-hover:text-spire-gold'
              }`}
            >
              ШПИЛЬ
            </span>
            <span
              className={`font-mono text-[10px] xl:text-[11px] font-bold uppercase tracking-wider leading-tight ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              {isGoingDark ? 'АРХИВ // СЕКРЕТНО' : 'B.P.R.D. // АРХИВ'}
            </span>
          </div>
        </a>

        {/* Desktop 6-Tab Navigation (1280px+, overflow-safe) */}
        <nav
          aria-label="Основная навигация"
          className={`hidden xl:flex items-center gap-1 p-1 border-2 min-w-0 max-w-full overflow-x-auto no-scrollbar ${
            isGoingDark
              ? 'bg-[#03060e] border-black shadow-[3px_3px_0_#000000]'
              : 'bg-ink-charcoal border-stone-slate'
          }`}
        >
          {NAV_ITEMS.map(item => {
            const isSelected = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isSelected ? 'page' : undefined}
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center px-3 2xl:px-4 py-1.5 font-condensed font-semibold text-[13px] 2xl:text-[14px] uppercase tracking-wider whitespace-nowrap transition-colors duration-100 shrink-0 cursor-pointer rounded-none ${
                  isSelected
                    ? isGoingDark
                      ? 'bg-[#b91c1c] text-white border border-black shadow-[2px_2px_0_#000000]'
                      : 'bg-hellboy-crimson text-pure-white'
                    : isGoingDark
                      ? 'text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#111d38] border border-transparent'
                      : 'text-ash-muted hover:text-bone-parchment hover:bg-stone-slate'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Going Dark Trigger */}
        <GoingDarkButton />
      </div>

      {/* Mobile & Tablet Horizontal Scrollable Navigation (< 1280px, Stitch 390px Spec) */}
      <nav
        aria-label="Мобильная навигация"
        className="xl:hidden px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
      >
        {NAV_ITEMS.map(item => {
          const isSelected = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isSelected ? 'page' : undefined}
              onClick={() => onTabChange(item.id)}
              className={`inline-flex items-center px-3 py-1 font-condensed font-semibold text-[12px] uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer rounded-none transition-colors duration-100 ${
                isSelected
                  ? isGoingDark
                    ? 'bg-[#b91c1c] text-white border border-black shadow-[2px_2px_0_#000000]'
                    : 'bg-hellboy-crimson text-pure-white border border-hellboy-crimson'
                  : isGoingDark
                    ? 'bg-[#03060e] border border-black text-[#94a3b8] hover:text-[#e2e8f0]'
                    : 'bg-ink-charcoal border border-stone-slate text-ash-muted hover:text-bone-parchment'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
