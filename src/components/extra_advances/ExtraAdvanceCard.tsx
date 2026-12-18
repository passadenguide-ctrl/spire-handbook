import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ExtraAdvance } from '../../types/game';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton, SpireCard } from '@/components/ui';
import { RedactedField, RevealPhase } from './RedactedField';
import { ReliquaryDoorsVeil } from './ReliquaryDoorsVeil';
import { StainedGlassVeil } from './StainedGlassVeil';
import { hasSpoiler, verifyAdvanceCodeword } from '../../utils/extraAdvanceSpoiler';
import { gothicAudio } from '../../utils/gothicAudio';

interface ExtraAdvanceCardProps {
  advance: ExtraAdvance;
  isLocked: boolean;
  shouldFocusInput?: boolean;
  onFocusHandled?: () => void;
  onUnlock: (advanceId: string) => void;
  onSelect: (advance: ExtraAdvance) => void;
}

function pluralizeAbilities(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod10 === 1 && mod100 !== 11) return `${count} способность`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} способности`;
  return `${count} способностей`;
}

function preloadImage(src: string | undefined, timeoutMs = 1200): Promise<void> {
  if (!src || typeof window === 'undefined') return Promise.resolve();
  return new Promise(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    const img = new Image();
    img.onload = finish;
    img.onerror = finish;
    img.src = src;
    if (img.complete) finish();
  });
}

export const ExtraAdvanceCard: React.FC<ExtraAdvanceCardProps> = ({
  advance,
  isLocked,
  shouldFocusInput = false,
  onFocusHandled,
  onUnlock,
  onSelect,
}) => {
  const { isGoingDark } = useTheme();
  const abilities = advance.abilities || [];
  const displayName = advance.previewName || advance.nameRu;

  const [revealPhase, setRevealPhase] = useState<RevealPhase>(() => (isLocked ? 'locked' : 'unlocked'));
  const [isConcealed, setIsConcealed] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [titleSweepKey, setTitleSweepKey] = useState(0);
  const [codeInput, setCodeInput] = useState('');
  const [statusText, setStatusText] = useState('ТРЕБУЕТСЯ КОД ДОПУСКА');
  const [statusType, setStatusType] = useState<'idle' | 'err' | 'ok'>('idle');
  const [isShakingError, setIsShakingError] = useState(false);
  const [errorFlash, setErrorFlash] = useState(false);
  const [keyPulse, setKeyPulse] = useState(false);

  const [stampDeclassified, setStampDeclassified] = useState(false);
  const [rgbBurstActive, setRgbBurstActive] = useState(false);
  const [scrubStep, setScrubStep] = useState(0);
  const [imageReady, setImageReady] = useState(!isLocked);
  const advanceHasSpoiler = hasSpoiler(advance);

  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const errorShakeTimerRef = useRef<number | null>(null);
  const errorFlashTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const registerTimer = useCallback((fn: () => void, delayMs: number): number => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter(t => t !== id);
      if (mountedRef.current) fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllAnimations = useCallback(() => {
    timersRef.current.forEach(id => window.clearTimeout(id));
    timersRef.current = [];
    if (errorShakeTimerRef.current !== null) {
      window.clearTimeout(errorShakeTimerRef.current);
      errorShakeTimerRef.current = null;
    }
    if (errorFlashTimerRef.current !== null) {
      window.clearTimeout(errorFlashTimerRef.current);
      errorFlashTimerRef.current = null;
    }
    rafsRef.current.forEach(id => cancelAnimationFrame(id));
    rafsRef.current = [];
    if (cardWrapperRef.current) {
      cardWrapperRef.current.style.transform = '';
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAllAnimations();
    };
  }, [clearAllAnimations]);

  // Sync external lock state changes (unless mid-declassification or manually concealed by authorized user)
  useEffect(() => {
    if (isLocked && (revealPhase !== 'locked' || isConcealed)) {
      clearAllAnimations();
      setIsConcealed(false);
      setRevealPhase('locked');
      setCodeInput('');
      setStampDeclassified(false);
      setRgbBurstActive(false);
      setScrubStep(0);
      setImageReady(false);
      setStatusType('idle');
      setStatusText('ТРЕБУЕТСЯ КОД ДОПУСКА');
    } else if (!isLocked && revealPhase === 'locked' && !isConcealed) {
      setRevealPhase('unlocked');
      setImageReady(true);
    }
  }, [isLocked, isConcealed, revealPhase, clearAllAnimations]);

  // Handle focus redirect when arriving via direct URL to a locked advance
  useEffect(() => {
    if (!shouldFocusInput || revealPhase !== 'locked') return;
    cardWrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = window.setTimeout(() => {
      if (!mountedRef.current) return;
      inputRef.current?.focus();
      onFocusHandled?.();
    }, 120);
    return () => window.clearTimeout(t);
  }, [shouldFocusInput, revealPhase, onFocusHandled]);

  const triggerKeyPulse = () => {
    setKeyPulse(true);
    registerTimer(() => setKeyPulse(false), 90);
  };

  const triggerMicroShake = (intensity = 4.6, duration = 200) => {
    const el = cardWrapperRef.current;
    if (!el) return;
    const start = performance.now();

    const step = (now: number) => {
      if (!mountedRef.current) return;
      const elapsed = now - start;
      if (elapsed >= duration) {
        el.style.transform = '';
        return;
      }
      const progress = 1 - elapsed / duration;
      const dx = (Math.random() * 2 - 1) * intensity * progress;
      const dy = (Math.random() * 2 - 1) * intensity * progress;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      const id = requestAnimationFrame(step);
      rafsRef.current.push(id);
    };

    const id = requestAnimationFrame(step);
    rafsRef.current.push(id);
  };

  const startDeclassification = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isLocked) {
      onUnlock(advance.id);
    }
    setIsConcealed(false);

    if (prefersReducedMotion) {
      gothicAudio.playAccessGranted();
      setImageReady(true);
      setRevealPhase('unlocked');
      return;
    }

    // Phase 1: Crypt impact, shockwave, particle burst, stained-glass shatter, title glint
    gothicAudio.playUnlockImpact();
    setRevealPhase('unlocking');
    setStatusType('ok');
    setStatusText('ПОКРОВ РАСКРЫВАЕТСЯ...');
    setStampDeclassified(true);
    setBurstTrigger(prev => prev + 1);
    setTitleSweepKey(prev => prev + 1);
    setRgbBurstActive(true);
    registerTimer(() => setRgbBurstActive(false), 260);
    triggerMicroShake(4.2, 200);

    // Preload artwork immediately so shattered glass reveals the full image cleanly
    preloadImage(advance.image, 1200).then(() => {
      if (mountedRef.current) setImageReady(true);
    });

    // Phase 2 + 3: Cascading redact scrub & kinetic glyph decryption
    const staggerMs = 75;
    [1, 2, 3, 4, 5].forEach((stepIdx, idx) => {
      registerTimer(() => setScrubStep(stepIdx), 110 + idx * staggerMs);
    });

    // Phase 4: Finish unlock after doors open (Classic) or scan-beam clears stained glass (Going Dark)
    const finishDelayMs = isGoingDark ? 1280 : 1080;
    registerTimer(() => {
      gothicAudio.playAccessGranted();
      setStatusType('ok');
      setStatusText('ПОКРОВ РАСКРЫТ');
      registerTimer(() => {
        setRevealPhase('unlocked');
      }, 160);
    }, finishDelayMs);
  };

  const handleConceal = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearAllAnimations();
    gothicAudio.playKeyClick();
    setIsConcealed(true);
    setRevealPhase('locked');
    setStampDeclassified(false);
    setRgbBurstActive(false);
    setScrubStep(0);
    setStatusType('ok');
    setStatusText('ДОПУСК СОХРАНЁН');
  };

  const triggerAccessError = () => {
    gothicAudio.playError();
    setStatusType('err');
    setStatusText('ОТКАЗ В ДОСТУПЕ');
    setIsShakingError(false);
    setErrorFlash(true);

    if (errorShakeTimerRef.current !== null) {
      window.clearTimeout(errorShakeTimerRef.current);
    }
    if (errorFlashTimerRef.current !== null) {
      window.clearTimeout(errorFlashTimerRef.current);
    }

    const rafId = requestAnimationFrame(() => {
      if (!mountedRef.current) return;
      setIsShakingError(true);
    });
    rafsRef.current.push(rafId);

    errorShakeTimerRef.current = window.setTimeout(() => {
      errorShakeTimerRef.current = null;
      if (mountedRef.current) setIsShakingError(false);
    }, 380);
    errorFlashTimerRef.current = window.setTimeout(() => {
      errorFlashTimerRef.current = null;
      if (mountedRef.current) setErrorFlash(false);
    }, 480);
  };

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (revealPhase !== 'locked') return;

    if (verifyAdvanceCodeword(advance, codeInput)) {
      startDeclassification();
    } else {
      triggerAccessError();
    }
  };

  const handleCardClick = () => {
    if (revealPhase === 'locked') {
      if (isConcealed) {
        startDeclassification();
      } else {
        inputRef.current?.focus();
      }
      return;
    }
    if (revealPhase === 'unlocking') {
      return;
    }
    onSelect(advance);
  };

  const isSealed = revealPhase !== 'unlocked';
  const nameEnText = advance.nameEn
    ? isGoingDark
      ? `ПРОТОКОЛ • ${advance.nameEn}`
      : advance.nameEn
    : '';
  const abilityCountText = pluralizeAbilities(abilities.length);

  return (
    <div ref={cardWrapperRef} className="flex flex-col h-full">
      <SpireCard
        onClick={handleCardClick}
        className={`group flex flex-col flex-1 rounded-none overflow-hidden ${
          revealPhase === 'unlocked' ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {/* Isolated RGB Burst Overlay (stays inside SpireCard surface) */}
        {rgbBurstActive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 spire-rgb-burst-overlay"
          />
        )}

        {/* Top Order Header Strip: Order Code + Counter */}
        <div
          className={`px-4 py-3 border-b-2 flex items-center justify-between gap-3 ${
            isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
          }`}
        >
          <div className="min-w-0 flex-1">
            {advance.nameEn && (
              isSealed ? (
                <RedactedField
                  text={nameEnText}
                  phase={revealPhase}
                  scrubStarted={scrubStep >= 1}
                  placeholderLabel="[ЗАСЕКРЕЧЕНО]"
                  lockedClassName="h-4 w-36 max-w-full"
                  textClassName={`font-mono text-[11px] font-bold uppercase tracking-wider truncate ${
                    isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                  }`}
                />
              ) : (
                <span
                  className={`font-mono text-[11px] font-bold uppercase tracking-wider truncate block ${
                    isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                  }`}
                >
                  {nameEnText}
                </span>
              )
            )}
          </div>

          {isSealed ? (
            <RedactedField
              text={abilityCountText}
              phase={revealPhase}
              scrubStarted={scrubStep >= 2}
              placeholderLabel="[████]"
              lockedClassName="h-6 w-24 shrink-0"
              inline
              textClassName={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0 ${
                isGoingDark
                  ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                  : 'chamfer-tag bg-hellboy-crimson text-pure-white'
              }`}
            />
          ) : (
            <span
              className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider lining-nums shrink-0 ${
                isGoingDark
                  ? 'bg-[#b91c1c] text-white border-2 border-black shadow-[2px_2px_0px_#000000]'
                  : 'chamfer-tag bg-hellboy-crimson text-pure-white'
              }`}
            >
              {abilityCountText}
            </span>
          )}
        </div>

        {/* Artwork Frame (0px, 2/3 aspect ratio crop) + Iron Reliquary Double Doors */}
        {advance.image ? (
          <div
            className={`relative aspect-[2/3] w-full overflow-hidden border-b-2 ${
              isGoingDark ? 'bg-[#040812] border-black' : 'bg-ink-void border-stone-slate'
            }`}
          >
            {(!isSealed || (revealPhase === 'unlocking' && imageReady)) && (
              <img
                src={advance.image}
                alt={advance.nameRu}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
                onError={e => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}

            {advanceHasSpoiler && (
              isGoingDark ? (
                <StainedGlassVeil
                  mode="scan"
                  isCovered={revealPhase === 'locked'}
                  burstTrigger={burstTrigger}
                  isGoingDark={isGoingDark}
                  stampText={isConcealed ? 'СОКРЫТО' : 'СОВЕРШЕННО СЕКРЕТНО'}
                  subtitleText={
                    isConcealed ? '[ДОПУСК СОХРАНЁН]' : '[ПОКРОВ ЛОМБРЕ АКТИВЕН]'
                  }
                  hintText={
                    isConcealed
                      ? 'НАЖМИТЕ ДЛЯ РАСКРЫТИЯ БЕЗ ПАРОЛЯ'
                      : 'НАЖМИТЕ ДЛЯ ВВОДА КОДОВОГО СЛОВА'
                  }
                />
              ) : (
                <ReliquaryDoorsVeil
                  isCovered={revealPhase === 'locked'}
                  openTrigger={burstTrigger}
                  isGoingDark={isGoingDark}
                  stampText={isConcealed ? 'СОКРЫТО' : 'СОВЕРШЕННО СЕКРЕТНО'}
                  subtitleText={
                    isConcealed ? '[ДОПУСК СОХРАНЁН]' : '[ЗАТВОР ЗАКРЫТ]'
                  }
                  hintText={
                    isConcealed
                      ? 'НАЖМИТЕ ДЛЯ РАСКРЫТИЯ БЕЗ ПАРОЛЯ'
                      : 'НАЖМИТЕ ДЛЯ ВВОДА КОДОВОГО СЛОВА'
                  }
                />
              )
            )}
          </div>
        ) : isSealed ? (
          <div
            className={`px-4 py-4 border-b-2 flex flex-col items-center justify-center gap-2 text-center select-none spire-ink-hatch ${
              isGoingDark ? 'bg-[#03060f] border-black' : 'bg-[#09090B] border-stone-slate'
            }`}
          >
            <div
              key={stampDeclassified ? 'declassified' : 'classified'}
              className={`px-3 py-1 border-2 font-condensed text-base font-bold uppercase tracking-[0.14em] whitespace-nowrap -rotate-4 ${
                stampDeclassified ? 'spire-stamp-slam' : ''
              } ${
                stampDeclassified
                  ? isGoingDark
                    ? 'border-[#38bdf8] text-[#7dd3fc] bg-[#03050b] shadow-[3px_3px_0px_#000000]'
                    : 'border-spire-gold text-spire-gold bg-ink-void ink-shadow'
                  : isGoingDark
                    ? 'border-[#b91c1c] text-[#fda4af] bg-[#03050b] shadow-[3px_3px_0px_#000000]'
                    : 'border-hellboy-crimson text-hellboy-crimson bg-ink-void ink-shadow'
              }`}
            >
              {stampDeclassified ? 'РАССЕКРЕЧЕНО' : 'СОВЕРШЕННО СЕКРЕТНО'}
            </div>
          </div>
        ) : null}

        {/* Black Title Band (Always visible even when locked) */}
        <div
          className={`relative overflow-hidden px-4 py-2.5 md:px-5 md:py-3 border-b-2 ${
            isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
          }`}
        >
          {titleSweepKey > 0 && (
            <div key={titleSweepKey} aria-hidden="true" className="spire-title-sweep" />
          )}
          <h2
            className={`font-condensed text-[21px] md:text-[24px] leading-tight font-bold uppercase tracking-wide transition-colors ${
              isGoingDark
                ? 'text-[#f8fafc] group-hover:text-[#7dd3fc]'
                : 'text-bone-parchment group-hover:text-spire-gold'
            }`}
          >
            {displayName}
          </h2>
          {!isSealed && advance.previewName && advance.previewName !== advance.nameRu && (
            <div className="font-mono text-[10px] uppercase tracking-wider text-ash-muted mt-0.5 truncate">
              {advance.nameRu}
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 md:p-5 flex-1 flex flex-col justify-between gap-3.5">
          {advance.quote && (
            <blockquote
              className={`border-l-2 md:border-l-4 pl-3 md:pl-4 py-0.5 font-flavor text-[17px] md:text-[18px] leading-relaxed ${
                isGoingDark
                  ? 'border-[#38bdf8] text-[#cbd5e1]'
                  : 'border-hellboy-crimson text-bone-parchment'
              }`}
            >
              {isSealed ? (
                <RedactedField
                  text={advance.quote}
                  phase={revealPhase}
                  scrubStarted={scrubStep >= 3}
                  placeholderLabel="[ЦИТАТА ЗАСЕКРЕЧЕНА]"
                  lockedClassName="h-[72px] w-full"
                  textClassName="line-clamp-4"
                />
              ) : (
                <span className="line-clamp-4">{advance.quote}</span>
              )}
            </blockquote>
          )}

          {/* Requirement Box */}
          <div
            className={`p-3 border space-y-1 ${
              isGoingDark
                ? 'bg-[#03050b] border-2 border-black shadow-[3px_3px_0px_#000000] group-hover:border-[#38bdf8]'
                : 'bg-ink-void border-stone-slate group-hover:border-spire-gold'
            }`}
          >
            <div
              className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
              }`}
            >
              Требование для вступления
            </div>
            {isSealed ? (
              <RedactedField
                text={advance.requirement}
                phase={revealPhase}
                scrubStarted={scrubStep >= 4}
                placeholderLabel="[ЗАСЕКРЕЧЕНО]"
                lockedClassName="h-10 w-full"
                textClassName={`font-body text-[13px] md:text-[14px] leading-relaxed line-clamp-2 ${
                  isGoingDark ? 'text-[#e2e8f0]' : 'text-bone-parchment'
                }`}
              />
            ) : (
              <p
                className={`font-body text-[13px] md:text-[14px] leading-relaxed line-clamp-2 ${
                  isGoingDark ? 'text-[#e2e8f0]' : 'text-bone-parchment'
                }`}
              >
                {advance.requirement}
              </p>
            )}
          </div>

          {/* Refresh Box */}
          {advance.refresh && (
            <div
              className={`p-3 border border-l-4 space-y-1 ${
                isGoingDark
                  ? 'bg-[#03050b] border-2 border-black border-l-[#b91c1c] shadow-[3px_3px_0px_#000000]'
                  : 'bg-ink-void border-stone-slate border-l-hellboy-crimson'
              }`}
            >
              <div
                className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                Отдушина (Refresh)
              </div>
              {isSealed ? (
                <RedactedField
                  text={advance.refresh}
                  phase={revealPhase}
                  scrubStarted={scrubStep >= 5}
                  placeholderLabel="[ЗАСЕКРЕЧЕНО]"
                  lockedClassName="h-10 w-full"
                  textClassName="font-body text-[13px] md:text-[14px] leading-relaxed text-ash-muted line-clamp-2"
                />
              ) : (
                <p className="font-body text-[13px] md:text-[14px] leading-relaxed text-ash-muted line-clamp-2">
                  {advance.refresh}
                </p>
              )}
            </div>
          )}

          {/* Footer CTA, Unlocking Status Strip, Concealed Reveal Button, or Persistent Codeword Panel */}
          {!isSealed ? (
            <div
              className={`pt-3 border-t flex items-center justify-between gap-2 ${
                isGoingDark ? 'border-[#1e315c]' : 'border-stone-slate'
              }`}
            >
              <span
                className={`font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider transition-colors truncate ${
                  isGoingDark
                    ? 'text-[#7dd3fc] group-hover:text-white'
                    : 'text-spire-gold group-hover:text-bone-parchment'
                }`}
              >
                Изучить продвижения
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {advanceHasSpoiler && (
                  <button
                    type="button"
                    onClick={handleConceal}
                    className={`h-9 px-3 border-2 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      isGoingDark
                        ? 'bg-[#03050b] border-[#1e315c] text-[#a9c6e8] hover:border-[#38bdf8] hover:text-white shadow-[2px_2px_0px_#000000]'
                        : 'bg-ink-void border-stone-slate text-ash-muted hover:border-spire-gold hover:text-bone-parchment'
                    }`}
                  >
                    Сокрыть
                  </button>
                )}
                <span
                  aria-hidden="true"
                  className={`w-9 h-9 flex items-center justify-center border-2 font-mono text-sm font-bold transition-colors ${
                    isGoingDark
                      ? 'bg-[#03050b] border-black text-[#38bdf8] shadow-[2px_2px_0px_#000000] group-hover:bg-[#b91c1c] group-hover:text-white'
                      : 'chamfer-btn bg-ink-void border-stone-slate text-spire-gold group-hover:bg-hellboy-crimson group-hover:border-hellboy-crimson group-hover:text-pure-white'
                  }`}
                >
                  →
                </span>
              </div>
            </div>
          ) : isConcealed && revealPhase === 'locked' ? (
            <div
              onClick={e => e.stopPropagation()}
              className={`mt-auto p-3 border-2 flex items-center justify-between gap-3 ${
                isGoingDark
                  ? 'bg-[#03050b] border-black border-l-4 border-l-[#38bdf8] shadow-[4px_4px_0px_#000000]'
                  : 'bg-ink-void border-stone-slate border-l-4 border-l-spire-gold ink-shadow'
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
                    isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                  }`}
                >
                  ДОПУСК СОХРАНЁН
                </div>
                <div className="font-mono text-[10px] text-ash-muted">
                  Без повторного ввода пароля
                </div>
              </div>
              <SpireButton
                type="button"
                variant="crimson"
                size="sm"
                onClick={startDeclassification}
                className="h-9 px-3 shrink-0"
              >
                Раскрыть
              </SpireButton>
            </div>
          ) : revealPhase === 'unlocking' ? (
            <div
              className={`pt-3 border-t flex items-center justify-between gap-2 ${
                isGoingDark ? 'border-[#38bdf8]/60' : 'border-spire-gold/70'
              }`}
            >
              <span
                role="status"
                aria-live="polite"
                className={`font-mono text-[11px] md:text-[12px] font-bold uppercase tracking-wider truncate ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                {statusText}
              </span>
              <span
                aria-hidden="true"
                className={`w-8 h-8 flex items-center justify-center border-2 shrink-0 ${
                  isGoingDark
                    ? 'bg-[#03050b] border-[#38bdf8] shadow-[2px_2px_0px_#000000]'
                    : 'chamfer-btn bg-ink-void border-spire-gold'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 animate-pulse ${
                    isGoingDark ? 'bg-[#38bdf8]' : 'bg-spire-gold'
                  }`}
                />
              </span>
            </div>
          ) : (
            <div
              onClick={e => e.stopPropagation()}
              className={`mt-auto p-3 border-2 space-y-2 transition-colors ${
                errorFlash
                  ? isGoingDark
                    ? 'bg-[#1a0509] border-[#dc2626] shadow-[4px_4px_0px_#000000]'
                    : 'bg-[#1d0b0d] border-hellboy-crimson ink-shadow'
                  : isGoingDark
                    ? 'bg-[#03050b] border-black border-l-4 border-l-[#b91c1c] shadow-[4px_4px_0px_#000000]'
                    : 'bg-ink-void border-stone-slate border-l-4 border-l-hellboy-crimson ink-shadow'
              } ${isShakingError ? 'spire-shake-error' : ''}`}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-[0.12em] shrink-0 ${
                    isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                  }`}
                >
                  ДОПУСК
                </span>
                <span
                  role="status"
                  aria-live="polite"
                  className={`font-mono text-[10px] font-bold uppercase tracking-wider truncate ${
                    statusType === 'err'
                      ? isGoingDark
                        ? 'text-[#fda4af] spire-status-err'
                        : 'text-[#F2B5B5] spire-status-err'
                      : statusType === 'ok'
                        ? isGoingDark
                          ? 'text-[#7dd3fc]'
                          : 'text-spire-gold'
                        : 'text-ash-muted'
                  }`}
                >
                  {statusText}
                </span>
              </div>

              <form onSubmit={handleSubmitCode} className="flex items-stretch gap-2">
                <div
                  className={`relative flex items-center flex-1 min-w-0 border-2 transition-colors ${
                    errorFlash
                      ? 'border-hellboy-crimson'
                      : isGoingDark
                        ? 'bg-[#040812] border-[#1e315c] focus-within:border-[#38bdf8]'
                        : 'bg-ink-charcoal border-stone-slate focus-within:border-spire-gold'
                  } ${keyPulse ? (isGoingDark ? 'bg-[#0d1730]' : 'bg-[#222228]') : ''}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pl-2 pr-1 font-mono text-xs font-bold select-none pointer-events-none ${
                      isGoingDark ? 'text-[#38bdf8]' : 'text-spire-gold'
                    }`}
                  >
                    &gt;_
                  </span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={codeInput}
                    onChange={e => {
                      setCodeInput(e.target.value);
                      if (statusType === 'err') {
                        setStatusType('idle');
                        setStatusText('ТРЕБУЕТСЯ КОД ДОПУСКА');
                      }
                      gothicAudio.playKeyClick();
                      triggerKeyPulse();
                    }}
                    placeholder="КОДОВОЕ СЛОВО..."
                    aria-label={`Кодовое слово для ордена ${displayName}`}
                    autoComplete="off"
                    spellCheck={false}
                    className={`w-full min-w-0 h-9 pr-2 bg-transparent font-mono text-xs font-bold uppercase tracking-[0.1em] outline-none placeholder:tracking-normal placeholder:font-normal ${
                      isGoingDark
                        ? 'text-[#e2e8f0] placeholder:text-[#64748b]'
                        : 'text-bone-parchment placeholder:text-ash-muted'
                    }`}
                  />
                </div>

                <SpireButton
                  type="submit"
                  variant="crimson"
                  size="sm"
                  className="h-9 px-3 shrink-0"
                >
                  Открыть
                </SpireButton>
              </form>
            </div>
          )}
        </div>
      </SpireCard>
    </div>
  );
};
