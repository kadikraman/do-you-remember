import { Observe } from 'expo-observe';

import type { LevelId } from '@/constants/levels';

export function logGameStarted(level: LevelId, pairs: number) {
  Observe.logEvent('game.started', {
    attributes: { level, pairs },
  });
}

export function logPairAttempted(level: LevelId, move: number, matched: boolean) {
  Observe.logEvent('pair.attempted', {
    attributes: { level, move, matched },
  });
}

export function logGameCompleted(
  level: LevelId,
  pairs: number,
  moves: number,
  durationMs: number,
) {
  Observe.logEvent('game.completed', {
    attributes: { level, pairs, moves, durationMs },
  });
}
