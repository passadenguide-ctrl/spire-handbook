import React, { useState } from 'react';
import { MoonStar } from 'lucide-react';
import { GlassActionButton } from '@/components/liquid-glass';
import { useTheme } from '@/theme/ThemeContext';

const TO_GOING_DARK_WAVE = ['#020617', '#1d4ed8', '#38bdf8', '#e0f2fe'] as const;
const TO_CLASSIC_WAVE = ['#09090B', '#C82829', '#C99A3B', '#E6DFD3'] as const;

/**
 * Square-edged Liquid Glass Action Button (`GlassActionButton`) for the `GOING DARK` theme switch.
 * Preserves sharp 0px corners, crimson/cyan indicator pip, crisp 2px gold/cyan border,
 * gooey square droplet merge animation, and screen-wide WebGL Distortion Wave (`sweepPage`).
 */
export const GoingDarkButton: React.FC = () => {
  const { isGoingDark, toggleTheme } = useTheme();
  const [pendingTargetDark, setPendingTargetDark] = useState<boolean>(!isGoingDark);

  const nextToDark = !isGoingDark;

  const title = isGoingDark
    ? 'Вернуться в классическую палитру Mignola & Stone'
    : 'Активировать режим шпионского архива (Indigo / Mignola Noir)';

  const handleAction = async () => {
    setPendingTargetDark(!isGoingDark);
    // Let the detached glass square glide and melt into the rectangular body before the wave blooms.
    await new Promise<void>(resolve => {
      window.setTimeout(resolve, 160);
    });
  };

  const pip = (
    <span
      aria-hidden="true"
      className={`w-2 h-2 shrink-0 ${
        isGoingDark
          ? 'rounded-none bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'
          : 'rounded-none bg-hellboy-crimson'
      }`}
    />
  );

  const labelContent = (text: string) => (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      {pip}
      <span>{text}</span>
    </span>
  );

  return (
    <GlassActionButton
      id="going-dark-btn"
      material="tinted"
      size="sm"
      optics={{
        bevel: 1.35,
        rim: 1.35,
        reflection: 1.25,
        borderWidth: 2,
        borderAlpha: 1,
      }}
      onAction={handleAction}
      resetAfter={1150}
      aria-pressed={isGoingDark}
      title={title}
      pendingLabel={labelContent(pendingTargetDark ? 'Во тьму' : 'К Шпилю')}
      successLabel={labelContent(pendingTargetDark ? 'Архив' : 'Шпиль')}
      icon={
        <MoonStar
          size={14}
          className={
            isGoingDark
              ? 'text-[#38bdf8] drop-shadow-[0_0_6px_rgba(56,189,248,0.85)]'
              : 'text-[#C99A3B] drop-shadow-[0_0_4px_rgba(201,154,59,0.55)]'
          }
        />
      }
      sweep={{
        from: 'center',
        colors: nextToDark ? TO_GOING_DARK_WAVE : TO_CLASSIC_WAVE,
        change: toggleTheme,
        tune: {
          wave: {
            amplitude: 32,
            lensWidth: 135,
            aberration: 0.85,
            swell: 22,
            strength: 0.92,
            rimStrength: 0.85,
            gatherGlow: 0.28,
            gatherDots: 0.8,
            travel: 2.3,
            particleCount: 84,
            particleLife: 2.1,
            hairlineFade: 1.8,
          },
        },
      }}
      className={`!rounded-none [&>[data-glass-drop]]:!rounded-none font-mono !pl-3 text-[11px] xl:text-[12px] font-bold uppercase tracking-wider transition-colors ${
        isGoingDark
          ? 'bg-[#0f1b38] text-[#f8fafc] border-2 border-[#38bdf8] hover:bg-[#16274f] hover:text-white'
          : 'bg-[#16161A] text-[#E6DFD3] border-2 border-[#C99A3B] hover:bg-[#221a12] hover:text-white'
      }`}
    >
      {labelContent('GOING DARK')}
    </GlassActionButton>
  );
};

export default GoingDarkButton;
