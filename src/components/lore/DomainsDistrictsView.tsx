import React from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton } from '@/components/ui';

interface DomainsDistrictsViewProps {
  onNavigateToMap: (districtId: string) => void;
  initialDistrictId?: string;
}

export const DomainsDistrictsView: React.FC<DomainsDistrictsViewProps> = ({
  onNavigateToMap,
}) => {
  const { isGoingDark } = useTheme();

  return (
    <section className="p-8 sm:p-14 text-center space-y-5 max-w-3xl mx-auto my-8">
      <div>
        <h2
          className={`font-condensed text-2xl sm:text-3xl font-bold uppercase ${
            isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
          }`}
        >
          Районы и 9 Доменов Шпиля
        </h2>
        <p className="font-mono text-xs font-bold tracking-widest uppercase mt-1 text-ash-muted">
          DISTRICTS & DOMAINS OF SPIRE
        </p>
      </div>
      <p className="font-body text-sm sm:text-base leading-relaxed max-w-xl mx-auto text-bone-parchment">
        Подробные статьи и адаптированный лор по районам и доменам Шпиля будут добавлены из документов кампании.
      </p>
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        <span className="px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider bg-ink-void text-spire-gold border border-stone-slate">
          Ожидает адаптации из Google Docs
        </span>
        <SpireButton
          variant="crimson"
          size="sm"
          onClick={() => onNavigateToMap('derelictus')}
        >
          Перейти к интерактивной карте
        </SpireButton>
      </div>
    </section>
  );
};
