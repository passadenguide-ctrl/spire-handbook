import React, { useRef } from 'react';
import { flushSync } from 'react-dom';
import { GlassLayer, sweepFrom, sweepPage } from '@/components/liquid-glass';
import { TO_CLASSIC_WAVE, TO_GOING_DARK_WAVE, SPIRE_WAVE_TUNE } from '@/components/ui/wavePresets';
import { MainTab } from '@/router/router';
import { preloadTabChunk } from '@/router/preloadTab';

interface LandingGlassButtonProps {
  tab: Extract<MainTab, 'classes' | 'map' | 'lore' | 'rules'>;
  label: string;
  href: string;
  isGoingDark: boolean;
  onNavigate: (tab: MainTab) => void;
}

const LANDING_GLASS_OPTICS = {
  bevel: 1.35,
  rim: 1.35,
  reflection: 1.25,
  borderWidth: 2,
  borderAlpha: 1,
  cursorLight: true,
  shadow: 0,
} as const;

/**
 * Chamfered Liquid Glass navigation button for the Landing Poster (#/).
 * Uses `material="tinted"` with `swell={false}` (no hover float/scale),
 * preserves the 45-degree chamfered silhouette and `.metal-sheen-btn` cursor shimmer,
 * and launches a radial WebGL Distortion Wave (`sweepPage`) in the active theme palette.
 */
export const LandingGlassButton: React.FC<LandingGlassButtonProps> = ({
  tab,
  label,
  href,
  isGoingDark,
  onNavigate,
}) => {
  const clickedRef = useRef(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      return;
    }

    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pct = rect.width > 0 ? Math.max(0, Math.min(100, (x / rect.width) * 100)) : 50;

    btn.style.setProperty('--mx', `${x}px`);
    btn.style.setProperty('--my', `${y}px`);
    btn.style.setProperty('--mx-pct', `${pct.toFixed(1)}%`);
  };

  const handlePrefetch = () => {
    void preloadTabChunk(tab);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();

    if (clickedRef.current) return;
    clickedRef.current = true;

    const host = e.currentTarget;
    const work = preloadTabChunk(tab);
    const change = () => {
      flushSync(() => {
        onNavigate(tab);
      });
    };

    const from = sweepFrom(host, 'center');
    const started = sweepPage({
      ...from,
      colors: isGoingDark ? TO_GOING_DARK_WAVE : TO_CLASSIC_WAVE,
      tune: { wave: SPIRE_WAVE_TUNE },
      work,
      change,
    });

    if (!started) {
      void work.then(change, change).finally(() => {
        clickedRef.current = false;
      });
    }
  };

  return (
    <a
      href={href}
      data-glass-host=""
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      className={`landing-chamfer-btn metal-sheen-btn group px-5 py-3.5 md:px-6 md:py-4 border-2 flex items-center justify-center text-center ink-shadow transition-colors duration-150 cursor-pointer ${
        isGoingDark
          ? 'bg-[#0a1224] hover:bg-[#111d38] active:bg-[#38bdf8] border-[#38bdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]'
          : 'bg-ink-charcoal hover:bg-[#1f1b16] active:bg-spire-gold border-spire-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spire-gold'
      }`}
    >
      <GlassLayer
        material="tinted"
        droplet="none"
        swell={false}
        pull={false}
        optics={LANDING_GLASS_OPTICS}
      />
      <span
        className={`relative z-10 font-condensed font-bold text-lg md:text-2xl uppercase tracking-wider leading-none transition-colors ${
          isGoingDark
            ? 'text-[#e2e8f0] group-hover:text-[#7dd3fc] group-active:text-[#03050b]'
            : 'text-bone-parchment group-hover:text-spire-gold group-active:text-ink-void'
        }`}
      >
        {label}
      </span>
    </a>
  );
};
