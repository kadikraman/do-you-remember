import { useSyncExternalStore } from 'react';

import type { LevelId } from '@/constants/levels';

export type BestResult = { moves: number; durationMs: number };

const best: Partial<Record<LevelId, BestResult>> = {};
const listeners = new Set<() => void>();
let snapshot = { ...best };

// Fewer moves wins; equal moves are decided by time. Kept in memory for this app session only.
export function recordResult(level: LevelId, result: BestResult): boolean {
  const current = best[level];
  const isNewBest =
    !current ||
    result.moves < current.moves ||
    (result.moves === current.moves && result.durationMs < current.durationMs);
  if (isNewBest) {
    best[level] = result;
    snapshot = { ...best };
    listeners.forEach((listener) => listener());
  }
  return isNewBest;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBestResults() {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}

export function formatBest(result: BestResult | undefined): string | null {
  return result ? `Best: ${result.moves} moves` : null;
}
