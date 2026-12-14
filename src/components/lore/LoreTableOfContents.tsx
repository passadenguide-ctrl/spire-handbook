import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, ArrowUp, X } from 'lucide-react';
import { LoreTOCItem } from '../../types/lore';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton } from '@/components/ui';

interface LoreTableOfContentsProps {
  items: LoreTOCItem[];
  activeId?: string;
  onItemClick?: (id: string) => void;
}

export const LoreTableOfContents: React.FC<LoreTableOfContentsProps> = ({
  items,
  activeId: controlledActiveId,
  onItemClick,
}) => {
  const { isGoingDark } = useTheme();
  const [internalActiveId, setInternalActiveId] = useState<string>(items[0]?.id || '');
  const [mobileOpen, setMobileOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const stickyOffsetRef = useRef<number>(180);
  const activeId = controlledActiveId || internalActiveId;

  const refreshStickyOffset = (): number => {
    if (asideRef.current) {
      const raw = getComputedStyle(asideRef.current).getPropertyValue('--lore-sticky-bottom').trim();
      const parsed = parseFloat(raw);
      if (!Number.isNaN(parsed) && parsed > 0) {
        stickyOffsetRef.current = parsed;
        return parsed;
      }
    }
    return stickyOffsetRef.current;
  };

  useEffect(() => {
    refreshStickyOffset();
    window.addEventListener('resize', refreshStickyOffset, { passive: true });
    return () => window.removeEventListener('resize', refreshStickyOffset);
  }, [items]);

  useEffect(() => {
    if (controlledActiveId) return;

    let rafId: number | null = null;
    const updateActiveHeading = () => {
      rafId = null;
      const scrollPosition = window.scrollY + stickyOffsetRef.current + 60;

      for (let i = items.length - 1; i >= 0; i--) {
        const el = document.getElementById(items[i].id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPosition >= top) {
            setInternalActiveId(prev => (prev === items[i].id ? prev : items[i].id));
            break;
          }
        }
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActiveHeading);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActiveHeading();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [items, controlledActiveId]);

  const scrollToSection = (id: string) => {
    if (onItemClick) onItemClick(id);
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = refreshStickyOffset() + 20;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
    }
    setMobileOpen(false);
  };

  const scrollToArticleTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileOpen(false);
  };

  if (!items || items.length === 0) return null;

  const renderNavList = () => (
    <nav className="space-y-1">
      {items.map(item => {
        const isActive = activeId === item.id;
        const isSub = item.level && item.level > 1;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToSection(item.id)}
            className={`w-full text-left flex items-start gap-2 py-2 px-3 rounded-none font-body text-[12px] transition-colors cursor-pointer group ${
              isSub ? 'pl-6 text-[11px]' : ''
            } ${
              isGoingDark
                ? isActive
                  ? 'bg-[#b91c1c] text-white font-bold border border-black shadow-[2px_2px_0_#000000]'
                  : 'text-[#94a3b8] hover:text-[#e2e8f0] hover:bg-[#111d38]'
                : isActive
                  ? 'bg-hellboy-crimson text-pure-white font-bold'
                  : 'text-ash-muted hover:text-bone-parchment hover:bg-ink-void border-l-2 border-transparent hover:border-spire-gold'
            }`}
          >
            <ChevronRight
              size={13}
              className={`mt-0.5 shrink-0 transition-transform ${
                isActive
                  ? 'text-pure-white rotate-90'
                  : 'text-ash-muted group-hover:text-spire-gold'
              }`}
            />
            <span className="line-clamp-2 leading-relaxed">{item.title}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar (300px, Mignola double-frame ink-shadow) */}
      <aside ref={asideRef} className="hidden lg:block w-[300px] shrink-0 self-stretch relative">
        <div
          style={{
            top: 'calc(var(--lore-sticky-bottom, 180px) + 12px)',
            maxHeight: 'calc(100vh - var(--lore-sticky-bottom, 180px) - 24px)',
          }}
          className={`sticky p-5 overflow-y-auto rounded-none border-2 ${
            isGoingDark
              ? 'bg-[#0a1224] border-black shadow-[5px_5px_0px_#000000]'
              : 'double-frame ink-shadow bg-ink-charcoal border-stone-slate'
          }`}
        >
          <div
            className={`pb-3 mb-3 border-b-2 ${
              isGoingDark ? 'border-black text-[#7dd3fc]' : 'border-stone-slate text-spire-gold'
            }`}
          >
            <span className="font-condensed font-bold text-sm uppercase tracking-wider text-bone-parchment">
              Оглавление статьи
            </span>
          </div>

          {renderNavList()}

          <button
            type="button"
            onClick={scrollToArticleTop}
            className={`mt-4 pt-3 border-t-2 w-full flex items-center justify-center gap-1.5 font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
              isGoingDark
                ? 'border-black text-[#94a3b8] hover:text-[#7dd3fc]'
                : 'border-stone-slate text-ash-muted hover:text-spire-gold'
            }`}
          >
            <ArrowUp size={12} />
            <span>К началу статьи</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Floating TOC Button */}
      <div className="lg:hidden fixed bottom-6 right-6 z-40">
        <SpireButton
          variant="crimson"
          size="md"
          onClick={() => setMobileOpen(true)}
        >
          Оглавление
        </SpireButton>
      </div>

      {/* Mobile / Tablet Slide-over Drawer (strict 0px, no blur) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#09090B]/90"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className={`relative w-full max-w-xs h-full p-6 flex flex-col z-10 overflow-y-auto border-l-2 ${
              isGoingDark
                ? 'bg-[#0a1224] border-black shadow-[-5px_0_0_#000000]'
                : 'double-frame crimson-shadow bg-ink-charcoal border-spire-gold'
            }`}
          >
            <div
              className={`flex items-center justify-between pb-4 mb-4 border-b-2 ${
                isGoingDark ? 'border-black text-[#7dd3fc]' : 'border-stone-slate text-spire-gold'
              }`}
            >
              <span className="font-condensed font-bold text-base uppercase tracking-wider text-bone-parchment">
                Оглавление статьи
              </span>
              <SpireButton
                variant="clear"
                size="sm"
                onClick={() => setMobileOpen(false)}
                aria-label="Закрыть оглавление"
                className="w-8 h-8 !px-0"
              >
                <X size={16} />
              </SpireButton>
            </div>

            <div className="flex-1 overflow-y-auto">{renderNavList()}</div>

            <button
              type="button"
              onClick={scrollToArticleTop}
              className={`mt-6 pt-3 border-t-2 w-full flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                isGoingDark
                  ? 'border-black text-[#94a3b8] hover:text-[#7dd3fc]'
                  : 'border-stone-slate text-ash-muted hover:text-spire-gold'
              }`}
            >
              <ArrowUp size={14} />
              <span>К началу статьи</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
