import React from 'react';
import { LoreTOCItem, LoreSectionBlock } from '../../types/lore';
import { LoreTableOfContents } from './LoreTableOfContents';
import { BurningScrollSpoiler } from './BurningScrollSpoiler';
import { useTheme } from '../../theme/ThemeContext';
import { SpireCard } from '@/components/ui';

interface LoreArticleLayoutProps {
  id: string;
  title: string;
  subtitle?: string;
  quote?: string;
  quoteAuthor?: string;
  image?: {
    url: string;
    caption?: string;
    alt?: string;
  };
  lead?: string;
  sections: LoreSectionBlock[];
  tocItems?: LoreTOCItem[];
  actions?: React.ReactNode;
}

export const LoreArticleLayout: React.FC<LoreArticleLayoutProps> = ({
  id,
  title,
  subtitle,
  quote,
  quoteAuthor,
  image,
  lead,
  sections,
  tocItems,
  actions,
}) => {
  const { isGoingDark } = useTheme();

  const items: LoreTOCItem[] = tocItems || [
    { id: `${id}-overview`, title: 'Введение' },
    ...sections.map(s => ({ id: s.id, title: s.title })),
  ];

  const renderCallout = (callout: NonNullable<LoreSectionBlock['callout']>) => {
    let accentBorder = 'border-l-[#38BDF8]';
    let titleClass = 'text-[#7DD3FC]';

    if (callout.type === 'secret') {
      accentBorder = 'border-l-[#A855F7]';
      titleClass = 'text-[#D8B4FE]';
    } else if (callout.type === 'warning' || callout.type === 'danger') {
      accentBorder = 'border-l-hellboy-crimson';
      titleClass = 'text-spire-gold';
    } else if (callout.type === 'quote') {
      accentBorder = isGoingDark ? 'border-l-[#38BDF8]' : 'border-l-spire-gold';
      titleClass = isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold';
    }

    return (
      <div
        className={`my-6 p-4 md:p-5 border-2 border-l-4 ${accentBorder} ${
          isGoingDark
            ? 'bg-[#0a1224] border-black shadow-[4px_4px_0px_#000000]'
            : 'bg-ink-void border-stone-slate ink-shadow'
        }`}
      >
        <div className="mb-2 font-condensed font-bold text-base uppercase tracking-wider">
          <span className={titleClass}>{callout.title}</span>
        </div>
        <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-bone-parchment">
          {callout.text}
        </p>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 w-full items-start">
      {/* Main Reading Column (Frameless first block editorial flow) */}
      <article className="w-full min-w-0 py-1 md:py-2">
        <header
          id={`${id}-overview`}
          style={{ scrollMarginTop: 'calc(var(--lore-sticky-bottom, 180px) + 20px)' }}
          className={`mb-8 pb-6 border-b-2 ${
            isGoingDark ? 'border-black' : 'border-stone-slate'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              {isGoingDark && (
                <span className="spire-archive-stamp">АРХИВНАЯ СПРАВКА</span>
              )}
              {subtitle && (
                <span
                  className={`px-3 py-1 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider lining-nums border-2 ${
                    isGoingDark
                      ? 'bg-[#03050b] border-black shadow-[2px_2px_0_#000000] text-[#7dd3fc]'
                      : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
                  }`}
                >
                  {subtitle}
                </span>
              )}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>

          <h1
            className={`font-condensed text-[30px] md:text-[44px] leading-tight md:leading-none font-bold uppercase tracking-wide mb-4 ${
              isGoingDark ? 'text-[#f0f6ff]' : 'text-spire-gold'
            }`}
          >
            {title}
          </h1>

          {quote && (
            <blockquote
              className={`my-5 p-4 md:p-5 border-2 border-l-4 italic font-display text-[17px] md:text-[20px] leading-relaxed ${
                isGoingDark
                  ? 'bg-[#03050b] border-black border-l-[#38bdf8] text-[#e2e8f0] shadow-[4px_4px_0_#000000]'
                  : 'bg-ink-void border-stone-slate border-l-hellboy-crimson text-bone-parchment ink-shadow'
              }`}
            >
              <p>{quote}</p>
              {quoteAuthor && (
                <footer className="text-right font-mono text-[11px] font-bold not-italic mt-2 uppercase tracking-wider text-spire-gold">
                  — {quoteAuthor}
                </footer>
              )}
            </blockquote>
          )}

          {image && (
            <figure
              className={`my-6 mx-auto w-fit max-w-full overflow-hidden border-2 flex flex-col items-center ${
                isGoingDark
                  ? 'bg-[#03050b] border-black shadow-[5px_5px_0_#000000]'
                  : id.includes('lekole')
                    ? 'bg-ink-void border-hellboy-crimson ink-shadow'
                    : id.includes('lombre')
                      ? 'bg-ink-void border-[#7E4EA3] ink-shadow'
                      : 'bg-ink-void border-spire-gold ink-shadow'
              }`}
            >
              <div className="relative overflow-hidden flex items-center justify-center">
                <img
                  src={image.url}
                  alt={image.alt || title}
                  className="max-w-full max-h-[540px] w-auto h-auto block object-contain"
                  loading="lazy"
                />
              </div>
              {image.caption && (
                <figcaption
                  className={`w-full px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-center border-t-2 ${
                    isGoingDark
                      ? 'bg-[#03050b] text-[#7dd3fc] border-black'
                      : 'bg-ink-void text-ash-muted border-stone-slate'
                  }`}
                >
                  {image.caption}
                </figcaption>
              )}
            </figure>
          )}

          {lead && (
            <p className="font-body text-[14px] md:text-[16px] leading-relaxed whitespace-pre-line text-bone-parchment">
              {lead}
            </p>
          )}
        </header>

        {/* Article Sections */}
        <div className="space-y-10">
          {sections.map(section => (
            <section
              key={section.id}
              id={section.id}
              style={{ scrollMarginTop: 'calc(var(--lore-sticky-bottom, 180px) + 20px)' }}
              className={`pt-6 border-t-2 first:border-t-0 first:pt-0 ${
                isGoingDark ? 'border-black' : 'border-stone-slate'
              }`}
            >
              <h2
                className={`font-condensed text-[24px] md:text-[30px] leading-tight font-bold uppercase tracking-wide mb-4 ${
                  isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                }`}
              >
                {section.title}
              </h2>

              {section.lead && (
                <p className="font-body text-[14px] md:text-[15px] font-medium leading-relaxed mb-4 text-bone-parchment">
                  {section.lead}
                </p>
              )}

              {section.paragraphs && section.paragraphs.length > 0 && (
                <div className="space-y-3.5 mb-5 font-body text-[13px] md:text-[15px] leading-relaxed text-bone-parchment">
                  {section.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>
              )}

              {/* Virtues Grid or Bullets List */}
              {section.layout === 'virtues' && section.bullets && section.bullets.length > 0 ? (
                <div className="my-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {section.bullets.map((bullet, bIdx) => {
                    const isLekole = id.includes('lekole');
                    const isLombre = id.includes('lombre');

                    let accentBorder = 'border-[#60A5FA]';
                    let badgeStyle = 'bg-ink-void border border-[#60A5FA] text-[#93C5FD]';
                    let titleColor = 'text-[#93C5FD]';
                    let quoteBorder = 'border-l-[#60A5FA]';
                    let defaultBadge = 'Священная добродетель I';

                    if (isLekole) {
                      if (bIdx === 0) {
                        accentBorder = 'border-[#F97316]';
                        badgeStyle = 'bg-ink-void border border-[#F97316] text-[#FDBA74]';
                        titleColor = 'text-[#FDBA74]';
                        quoteBorder = 'border-l-[#F97316]';
                        defaultBadge = 'Священная добродетель V';
                      } else {
                        accentBorder = 'border-hellboy-crimson';
                        badgeStyle = 'bg-hellboy-crimson text-pure-white';
                        titleColor = 'text-spire-gold';
                        quoteBorder = 'border-l-hellboy-crimson';
                        defaultBadge = 'Священная добродетель VI';
                      }
                    } else if (isLombre) {
                      if (bIdx === 0) {
                        accentBorder = 'border-[#A855F7]';
                        badgeStyle = 'bg-ink-void border border-[#A855F7] text-[#D8B4FE]';
                        titleColor = 'text-[#D8B4FE]';
                        quoteBorder = 'border-l-[#A855F7]';
                        defaultBadge = 'Священная добродетель III';
                      } else {
                        accentBorder = 'border-[#38BDF8]';
                        badgeStyle = 'bg-ink-void border border-[#38BDF8] text-[#7DD3FC]';
                        titleColor = 'text-[#7DD3FC]';
                        quoteBorder = 'border-l-[#38BDF8]';
                        defaultBadge = 'Священная добродетель IV';
                      }
                    } else if (bIdx === 1) {
                      accentBorder = 'border-spire-gold';
                      badgeStyle = 'bg-spire-gold text-ink-void';
                      titleColor = 'text-spire-gold';
                      quoteBorder = 'border-l-spire-gold';
                      defaultBadge = 'Священная добродетель II';
                    }

                    return (
                      <div
                        key={bIdx}
                        className={`p-5 border-2 ink-shadow flex flex-col justify-between bg-ink-void ${accentBorder}`}
                      >
                        <div>
                          <div className="mb-3">
                            <span
                              className={`chamfer-tag inline-block px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider lining-nums ${badgeStyle}`}
                            >
                              {bullet.badge || defaultBadge}
                            </span>
                          </div>

                          <h3 className={`font-condensed text-[22px] md:text-[24px] font-bold uppercase tracking-wide mb-2 ${titleColor}`}>
                            {bullet.term}
                          </h3>

                          {bullet.quote && (
                            <blockquote
                              className={`my-3 p-3 bg-ink-charcoal border border-stone-slate border-l-4 italic font-display text-[15px] md:text-[17px] leading-relaxed text-bone-parchment ${quoteBorder}`}
                            >
                              {bullet.quote}
                            </blockquote>
                          )}

                          <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-ash-muted mt-2">
                            {bullet.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : section.bullets && section.bullets.length > 0 ? (
                <div className="my-5 space-y-4">
                  {section.bullets.map((bullet, bIdx) => (
                    <SpireCard key={bIdx} className="p-4 md:p-5 bg-ink-void">
                      {bullet.term && (
                        <h3
                          className={`font-condensed text-xl md:text-2xl font-bold uppercase tracking-wide mb-1.5 ${
                            isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                          }`}
                        >
                          {bullet.term}
                        </h3>
                      )}
                      <div className="font-body text-[13px] md:text-[14px] leading-relaxed whitespace-pre-line text-bone-parchment">
                        {bullet.description}
                      </div>

                      {bullet.spoilerPhrase && (
                        <div className="pt-3">
                          <BurningScrollSpoiler
                            phrase={bullet.spoilerPhrase}
                            orderNumber={bIdx + 1}
                          />
                        </div>
                      )}
                    </SpireCard>
                  ))}
                </div>
              ) : null}

              {section.callout && renderCallout(section.callout)}
            </section>
          ))}
        </div>
      </article>

      {/* Sticky Table of Contents */}
      <LoreTableOfContents items={items} />
    </div>
  );
};
