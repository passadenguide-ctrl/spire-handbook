import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { gothicAudio } from '../../utils/gothicAudio';

const GLYPHS = '█▓▒░@#$%&01ЖФЯΩΣ∆§≠';

export type RevealPhase = 'locked' | 'unlocking' | 'unlocked';

interface RedactedFieldProps {
  text: string;
  phase: RevealPhase;
  scrubStarted: boolean;
  placeholderLabel?: string;
  lockedClassName?: string;
  textClassName?: string;
  inline?: boolean;
}

export const RedactedField: React.FC<RedactedFieldProps> = ({
  text,
  phase,
  scrubStarted,
  placeholderLabel,
  lockedClassName = 'h-5 w-full',
  textClassName = '',
  inline = false,
}) => {
  const { isGoingDark } = useTheme();
  const [decrypted, setDecrypted] = useState(phase === 'unlocked');
  const [parts, setParts] = useState<{ fixed: string; front: string; tail: string }>({
    fixed: '',
    front: '',
    tail: '',
  });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase === 'locked') {
      setDecrypted(false);
      setParts({ fixed: '', front: '', tail: '' });
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    if (phase === 'unlocked') {
      setDecrypted(true);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    if (phase === 'unlocking' && scrubStarted) {
      setDecrypted(false);
      const duration = 560 + Math.min(text.length * 10, 320);
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const revealedCount = Math.floor(progress * text.length);

        const fixed = text.slice(0, revealedCount);
        const frontLen = Math.min(3, text.length - revealedCount);
        let front = '';
        let tail = '';

        for (let i = 0; i < frontLen; i++) {
          const ch = text[revealedCount + i];
          front += ch === ' ' || ch === '\n' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        for (let i = revealedCount + frontLen; i < text.length; i++) {
          const ch = text[i];
          tail += ch === ' ' || ch === '\n' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }

        setParts({ fixed, front, tail });

        if (progress < 1) {
          gothicAudio.playDecryptTick();
          rafRef.current = requestAnimationFrame(step);
        } else {
          setDecrypted(true);
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }
  }, [phase, scrubStarted, text]);

  if (phase === 'unlocked') {
    const displayClass = inline
      ? 'inline-flex items-center'
      : textClassName.includes('line-clamp-')
        ? ''
        : 'block';
    return <span className={`${displayClass} ${textClassName}`}>{text}</span>;
  }

  const tagText = placeholderLabel ?? (text.length > 14 ? '[ЗАСЕКРЕЧЕНО]' : '[████]');
  const tagColorClass = isGoingDark ? 'text-[#7dd3fc]/80' : 'text-[#9E998E]';

  if (phase === 'locked') {
    return (
      <span
        aria-label="Засекречено"
        className={`relative select-none ${inline ? 'inline-flex items-center' : 'block'} ${lockedClassName}`}
      >
        <span className="spire-redact-bar">
          <span
            className={`font-mono text-[9px] font-extrabold uppercase tracking-[0.14em] px-1.5 whitespace-nowrap ${tagColorClass}`}
          >
            {tagText}
          </span>
        </span>
      </span>
    );
  }

  const sizingDisplayClass = inline
    ? 'inline-flex items-center'
    : textClassName.includes('line-clamp-')
      ? ''
      : 'block';

  // phase === 'unlocking'
  return (
    <span
      className={`spire-redact-wrap relative ${inline ? 'inline-flex items-center' : 'block'} ${
        scrubStarted ? 'is-scrubbed' : ''
      }`}
    >
      {/* Flow-sizing element locks exact final height & line-clamp during scramble */}
      <span className={`${sizingDisplayClass} ${textClassName} ${decrypted ? '' : 'invisible select-none'}`}>{text}</span>

      {!decrypted && scrubStarted && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${textClassName}`}
        >
          <span>{parts.fixed}</span>
          {parts.front && <span className="spire-glyph-front">{parts.front}</span>}
          <span>{parts.tail}</span>
        </span>
      )}

      <span className="spire-redact-trail" aria-hidden="true" />
      <span className="spire-redact-bar" aria-hidden="true">
        <span
          className={`font-mono text-[9px] font-extrabold uppercase tracking-[0.14em] px-1.5 whitespace-nowrap ${tagColorClass}`}
        >
          {tagText}
        </span>
      </span>
    </span>
  );
};
