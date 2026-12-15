import React from 'react';
import { useTheme } from '@/theme/ThemeContext';

interface SpireModalShellProps {
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  heightClass?: string;
}

/**
 * Mignola & Adrian Stone dossier modal container:
 * Strict 0px edges, `border-2 border-spire-gold`, `.double-frame`, `.crimson-shadow`,
 * solid ink-charcoal surface with zero blur/glassmorphism.
 */
export const SpireModalShell: React.FC<SpireModalShellProps> = ({
  onClose,
  children,
  maxWidthClass = 'sm:max-w-5xl',
  heightClass = 'sm:h-auto sm:max-h-[92dvh]',
}) => {
  const { isGoingDark } = useTheme();

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 overflow-hidden bg-[#09090B]/92"
    >
      <div
        onClick={e => e.stopPropagation()}
        className={`relative w-full h-[100dvh] ${maxWidthClass} ${heightClass} flex flex-col rounded-none border-2 overflow-hidden ${
          isGoingDark
            ? 'spire-modal-shell border-black text-[#e2e8f0]'
            : 'double-frame crimson-shadow bg-ink-charcoal border-spire-gold text-bone-parchment'
        }`}
      >
        <div className="relative z-[1] flex flex-col flex-1 min-h-0">{children}</div>
      </div>
    </div>
  );
};
