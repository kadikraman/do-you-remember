import { useCallback, useEffect, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';

import type { Level } from '@/constants/levels';
import { motion } from '@/constants/remember-theme';
import { recordResult } from '@/lib/best-results';
import { logGameCompleted, logGameStarted, logPairAttempted } from '@/lib/game-events';
import {
  applyFlip,
  canFlip,
  createGame,
  isComplete,
  isPairMatch,
  resolvePair,
  type GameState,
} from '@/lib/memory-game';

// The flip-back starts 800 ms after the second flip ends.
const MISMATCH_DELAY_MS = motion.flipMs + motion.mismatchHoldMs;
const RESULTS_DELAY_MS = 600;
const TICK_MS = 250;

export type GameStatus = 'idle' | 'playing' | 'complete';

export type GameResult = { moves: number; durationMs: number; isNewBest: boolean };

export function useMemoryGame(level: Level) {
  const [state, setState] = useState<GameState>(() => createGame(level));
  const [status, setStatus] = useState<GameStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [gameId, setGameId] = useState(0);

  const stateRef = useRef(state);
  const startedAtRef = useRef<number | null>(null);
  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const update = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const clearMismatchTimer = useCallback(() => {
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    logGameStarted(level.id, level.pairs);
  }, [gameId, level.id, level.pairs]);

  useEffect(() => clearMismatchTimer, [clearMismatchTimer]);

  useEffect(() => {
    if (status !== 'playing') return;
    const interval = setInterval(() => {
      if (startedAtRef.current !== null) setElapsedMs(Date.now() - startedAtRef.current);
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [status]);

  const flip = useCallback(
    (index: number) => {
      const current = stateRef.current;
      if (!canFlip(current, index)) return;

      if (startedAtRef.current === null) {
        startedAtRef.current = Date.now();
        setStatus('playing');
      }
      const flipped = applyFlip(current, index);
      update(flipped);
      if (flipped.flipped.length < 2) return;

      const matched = isPairMatch(flipped);
      logPairAttempted(level.id, flipped.moves, matched);

      if (!matched) {
        mismatchTimerRef.current = setTimeout(() => {
          mismatchTimerRef.current = null;
          update(resolvePair(stateRef.current));
        }, MISMATCH_DELAY_MS);
        return;
      }

      // The tiles settle when the second flip ends.
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), motion.flipMs);
      const resolved = resolvePair(flipped);
      update(resolved);
      if (isComplete(resolved)) {
        const durationMs = Date.now() - (startedAtRef.current ?? Date.now());
        const isNewBest = recordResult(level.id, { moves: resolved.moves, durationMs });
        logGameCompleted(level.id, level.pairs, resolved.moves, durationMs);
        startedAtRef.current = null;
        setElapsedMs(durationMs);
        // Let the last pair finish flipping before the results replace the board.
        mismatchTimerRef.current = setTimeout(() => {
          mismatchTimerRef.current = null;
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setResult({ moves: resolved.moves, durationMs, isNewBest });
          setStatus('complete');
        }, RESULTS_DELAY_MS);
      }
    },
    [level.id, level.pairs, update],
  );

  const restart = useCallback(() => {
    clearMismatchTimer();
    startedAtRef.current = null;
    update(createGame(level));
    setStatus('idle');
    setElapsedMs(0);
    setResult(null);
    setGameId((id) => id + 1);
  }, [clearMismatchTimer, level, update]);

  return { state, status, elapsedMs, result, flip, restart };
}
