import React from 'react';
import { LoreArticleLayout } from './LoreArticleLayout';
import godsDataRaw from '../../data/lore/gods.json';
import { ReligionsData } from '../../types/lore';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';

export const GodsView: React.FC = () => {
  const { route } = useRouter();
  const { isGoingDark } = useTheme();
  const data = godsDataRaw as ReligionsData;
  const subsections = data.subsections;

  const selectedSubId = route.godSubsectionId || 'damnu';
  const currentSubsection = subsections.find(s => s.id === selectedSubId) || subsections[0];

  const faces = currentSubsection.faces || [];
  const selectedFaceId =
    (route.godFaceId && faces.some(f => f.id === route.godFaceId) ? route.godFaceId : undefined) ||
    faces[0]?.id ||
    'limye';
  const currentFace = faces.find(f => f.id === selectedFaceId) || faces[0];

  return (
    <div className="space-y-6">
      {faces.length > 0 && (
        <div className="space-y-5">
          {/* Frameless Pantheon Intro Block */}
          <section className="py-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chamfer-tag px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider">
                  {currentSubsection.badge}
                </span>
                <span
                  className={`font-mono text-xs font-bold uppercase tracking-wider ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  {currentSubsection.titleEn}
                </span>
              </div>
              <p className="font-body text-sm sm:text-base mt-2 leading-relaxed text-bone-parchment">
                {currentSubsection.description}
              </p>
            </div>
          </section>

          {currentFace && currentFace.sections && currentFace.sections.length > 0 ? (
            <LoreArticleLayout
              id={`face-${currentFace.id}`}
              title={currentFace.nameRu}
              subtitle={[currentFace.nameEn, currentFace.aspect, currentFace.status].filter(Boolean).join(' • ')}
              quote={currentFace.quote}
              image={
                currentFace.image
                  ? {
                      url: currentFace.image,
                      caption: `Иллюстрация: ${currentFace.nameRu}`,
                      alt: currentFace.nameRu,
                    }
                  : undefined
              }
              lead={currentFace.overview}
              sections={currentFace.sections}
            />
          ) : (
            <section className="p-8 sm:p-14 text-center space-y-4 max-w-2xl mx-auto my-8">
              <div>
                <h2
                  className={`font-condensed text-2xl sm:text-3xl font-bold uppercase ${
                    isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                  }`}
                >
                  {currentFace.nameRu}
                </h2>
                <p className="font-mono text-xs font-bold tracking-widest uppercase mt-1 text-ash-muted">
                  {currentFace.nameEn} • {currentFace.aspect}
                </p>
              </div>

              {currentFace.quote && (
                <blockquote className="p-4 border-l-4 border-hellboy-crimson bg-ink-void italic font-display text-[16px] md:text-[17px] max-w-lg mx-auto text-left text-bone-parchment">
                  {currentFace.quote}
                </blockquote>
              )}

              <p className="font-body text-sm sm:text-base leading-relaxed max-w-md mx-auto pt-2 text-bone-parchment">
                {currentFace.overview}
              </p>

              <div className="pt-4">
                <span className="chamfer-tag inline-block px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider bg-hellboy-crimson text-pure-white">
                  Глава находится в процессе перевода и адаптации
                </span>
              </div>
            </section>
          )}
        </div>
      )}

      {faces.length === 0 &&
        (!currentSubsection.isPlaceholder &&
        currentSubsection.sections &&
        currentSubsection.sections.length > 0 ? (
          <LoreArticleLayout
            id={`god-${currentSubsection.id}`}
            title={currentSubsection.title}
            subtitle={[currentSubsection.titleEn, currentSubsection.badge].filter(Boolean).join(' • ')}
            quote={currentSubsection.quote}
            image={
              currentSubsection.image
                ? {
                    url: currentSubsection.image,
                    caption: `Иллюстрация: ${currentSubsection.title}`,
                    alt: currentSubsection.title,
                  }
                : undefined
            }
            lead={currentSubsection.overview}
            sections={currentSubsection.sections}
          />
        ) : (
          <section className="p-8 sm:p-14 text-center space-y-4 max-w-2xl mx-auto my-8">
            <div>
              <h2
                className={`font-condensed text-2xl sm:text-3xl font-bold uppercase ${
                  isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                }`}
              >
                {currentSubsection.title}
              </h2>
              <p className="font-mono text-xs font-bold tracking-widest uppercase mt-1 text-ash-muted">
                {currentSubsection.titleEn}
              </p>
            </div>
            <p className="font-body text-sm sm:text-base leading-relaxed max-w-md mx-auto text-bone-parchment">
              {currentSubsection.description}
            </p>
            <div className="pt-4">
              <span className="chamfer-tag inline-block px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider bg-hellboy-crimson text-pure-white">
                Ожидает адаптации из Google Docs кампании
              </span>
            </div>
          </section>
        ))}
    </div>
  );
};
