import React from 'react';
import { LoreArticleLayout } from './LoreArticleLayout';
import introData from '../../data/lore/intro.json';
import { SpireButton } from '@/components/ui';

interface IntroViewProps {
  onNavigateToMap: () => void;
}

export const IntroView: React.FC<IntroViewProps> = ({
  onNavigateToMap
}) => {
  const sections = [
    {
      id: 'intro-chronicles',
      title: 'Хроники Падения и Восстания',
      paragraphs: introData.paragraphs,
      callout: {
        type: 'warning' as const,
        title: 'Тайный Орден Министерства',
        text: 'Вы не герои в сверкающих доспехах. Вы — ячейка мятежников, действующая из темных подвалов и чердаков. Каждое ваше действие может повлечь репрессии против всего квартала. Будьте осторожны в выборе врагов и друзей.'
      }
    }
  ];

  const quickNavActions = (
    <div className="flex flex-wrap items-center gap-2">
      <SpireButton
        variant="crimson"
        size="sm"
        onClick={onNavigateToMap}
      >
        Открыть Карту
      </SpireButton>
    </div>
  );

  return (
    <div className="w-full">
      <LoreArticleLayout
        id="intro"
        title={introData.title}
        subtitle={introData.titleEn}
        quote={introData.quote}
        quoteAuthor={introData.quoteAuthor}
        image={introData.image}
        lead={introData.lead}
        sections={sections}
        actions={quickNavActions}
      />
    </div>
  );
};
