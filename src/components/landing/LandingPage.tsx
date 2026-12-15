import React from 'react';
import { useRouter } from '../../router/RouterContext';
import { MainTab } from '../../router/router';
import { useTheme } from '../../theme/ThemeContext';
import { LandingGlassButton } from './LandingGlassButton';

interface LandingNavLink {
  tab: Extract<MainTab, 'classes' | 'map' | 'lore' | 'rules'>;
  label: string;
  href: string;
}

const LANDING_LINKS: LandingNavLink[] = [
  { tab: 'classes', label: 'Классы', href: '#/classes' },
  { tab: 'map', label: 'Карта', href: '#/map' },
  { tab: 'lore', label: 'Хроники', href: '#/lore' },
  { tab: 'rules', label: 'Механики', href: '#/rules' },
];

export const LandingPage: React.FC = () => {
  const { navigate } = useRouter();
  const { isGoingDark } = useTheme();

  return (
    <main className="flex-1 flex flex-col p-3 md:items-center md:justify-center md:px-6 md:py-6 w-full">
      <section
        aria-label="ШПИЛЬ: Город Должен Пасть"
        className={`relative flex-1 md:flex-none w-full max-w-[820px] min-h-[760px] md:min-h-[960px] border-2 landing-double-frame overflow-hidden flex flex-col justify-between ink-shadow ${
          isGoingDark
            ? 'bg-[#040711] border-black'
            : 'bg-ink-void border-stone-slate'
        }`}
      >
        {/* Gothic Arches Background Artwork */}
        <img
          src="./assets/images/landing-poster-bg.jpg"
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none ${
            isGoingDark ? 'brightness-90 contrast-110 saturate-75' : ''
          }`}
        />

        {/* Going Dark Cool Indigo Wash */}
        {isGoingDark && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#040711]/30 pointer-events-none"
          />
        )}

        {/* Top & Bottom Scrims (Leaving Central Black Cleft Clear) */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-52 md:h-72 pointer-events-none bg-gradient-to-b to-transparent ${
            isGoingDark
              ? 'from-[#040711] via-[#040711]/80'
              : 'from-ink-void via-ink-void/75'
          }`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-52 md:h-56 pointer-events-none bg-gradient-to-t to-transparent ${
            isGoingDark
              ? 'from-[#040711] via-[#040711]/92'
              : 'from-ink-void via-ink-void/90'
          }`}
        />

        {/* Poster Header (No top red badge — Title & Subtitle only) */}
        <div className="relative z-10 pt-8 px-4 md:pt-12 md:px-10 flex flex-col items-center text-center">
          <h1
            className={`font-display text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-widest leading-none ink-text-shadow mt-1 ${
              isGoingDark ? 'text-[#f8fafc]' : 'text-bone-parchment'
            }`}
          >
            ШПИЛЬ
          </h1>

          <div className="mt-3 md:mt-4 w-full max-w-[260px] md:max-w-[440px] flex items-center gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className={`h-px flex-1 ${
                isGoingDark ? 'bg-[#38bdf8]/70' : 'bg-spire-gold/70'
              }`}
            />
            <span
              className={`font-condensed text-sm md:text-xl font-bold uppercase tracking-widest whitespace-nowrap ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              ГОРОД ДОЛЖЕН ПАСТЬ
            </span>
            <span
              aria-hidden="true"
              className={`h-px flex-1 ${
                isGoingDark ? 'bg-[#38bdf8]/70' : 'bg-spire-gold/70'
              }`}
            />
          </div>
        </div>

        {/* Central Cleft: 4 Liquid Glass Navigation Buttons (Text-Only, No Icons) */}
        <nav
          aria-label="Разделы справочника"
          className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 md:px-10 md:py-10"
        >
          <div className="w-full max-w-[260px] md:max-w-[500px] grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            {LANDING_LINKS.map(link => (
              <LandingGlassButton
                key={link.tab}
                tab={link.tab}
                label={link.label}
                href={link.href}
                isGoingDark={isGoingDark}
                onNavigate={tab => navigate({ tab })}
              />
            ))}
          </div>
        </nav>

        {/* Bottom Lore Fluff Block */}
        <div className="relative z-10 px-4 pb-5 md:px-10 md:pb-8">
          <div
            className={`border-2 border-l-4 p-3.5 md:p-5 ink-shadow ${
              isGoingDark
                ? 'bg-[#03050b]/95 border-[#1e315c] border-l-[#b91c1c]'
                : 'bg-ink-void/95 border-stone-slate border-l-hellboy-crimson'
            }`}
          >
            <p
              className={`font-display italic text-[15px] md:text-[19px] leading-relaxed ${
                isGoingDark ? 'text-[#e2e8f0]' : 'text-bone-parchment'
              }`}
            >
              «Богиня даровала нам тьму не в наказание. Она укрыла нас плащом, пока мы точим ножи»
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
