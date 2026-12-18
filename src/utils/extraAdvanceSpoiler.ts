import type { ExtraAdvance } from '../types/game';
import classifiedConfig from '../data/classified_codewords.json';

interface ClassifiedEntry {
  enabled: boolean;
  codeword: string;
}

const CLASSIFIED_EXTRA_ADVANCES: Record<string, ClassifiedEntry> =
  classifiedConfig.extraAdvances ?? {};

export const UNLOCKED_EXTRA_ADVANCES_STORAGE_KEY = 'spire_unlocked_extra_advances_v1';

export function normalizeCodeword(value: string): string {
  return value.trim().toLowerCase().replace(/ё/g, 'е');
}

function getSpoilerEntry(advance: ExtraAdvance): ClassifiedEntry | null {
  const fromRegistry = CLASSIFIED_EXTRA_ADVANCES[advance.id];
  if (fromRegistry?.enabled && fromRegistry.codeword?.trim()) {
    return fromRegistry;
  }
  if (advance.spoiler?.enabled && advance.spoiler.codeword?.trim()) {
    return advance.spoiler;
  }
  return null;
}

export function hasSpoiler(advance: ExtraAdvance): boolean {
  return Boolean(getSpoilerEntry(advance));
}

export function isAdvanceLocked(advance: ExtraAdvance, unlockedIds: ReadonlySet<string>): boolean {
  if (!hasSpoiler(advance)) return false;
  return !unlockedIds.has(advance.id);
}

export function verifyAdvanceCodeword(advance: ExtraAdvance, input: string): boolean {
  const entry = getSpoilerEntry(advance);
  if (!entry) return true;
  return normalizeCodeword(input) === normalizeCodeword(entry.codeword);
}

export function loadUnlockedExtraAdvances(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(UNLOCKED_EXTRA_ADVANCES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string' && item.length > 0));
  } catch {
    return new Set();
  }
}

export function saveUnlockedExtraAdvances(ids: ReadonlySet<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UNLOCKED_EXTRA_ADVANCES_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function unlockExtraAdvanceInStorage(advanceId: string, prev?: ReadonlySet<string>): Set<string> {
  const next = new Set(prev ?? loadUnlockedExtraAdvances());
  next.add(advanceId);
  saveUnlockedExtraAdvances(next);
  return next;
}

export function clearUnlockedExtraAdvances(): Set<string> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(UNLOCKED_EXTRA_ADVANCES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return new Set();
}
