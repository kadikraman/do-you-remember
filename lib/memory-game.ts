import { GLYPHS, type Glyph } from '@/constants/glyphs';
import type { Level } from '@/constants/levels';

export type Card = {
  glyph: Glyph;
};

export type GameState = {
  deck: Card[];
  flipped: number[];
  matched: boolean[];
  moves: number;
  // Glyphs of the matched pairs, in the order they were found.
  found: Glyph[];
};

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildDeck(level: Level, random: () => number = Math.random): Card[] {
  const glyphs = shuffle(GLYPHS, random).slice(0, level.pairs);
  return shuffle(
    glyphs.flatMap((glyph) => [{ glyph }, { glyph }]),
    random,
  );
}

export function createGame(level: Level, random: () => number = Math.random): GameState {
  const deck = buildDeck(level, random);
  return { deck, flipped: [], matched: deck.map(() => false), moves: 0, found: [] };
}

export function canFlip(state: GameState, index: number): boolean {
  return (
    index >= 0 &&
    index < state.deck.length &&
    state.flipped.length < 2 &&
    !state.flipped.includes(index) &&
    !state.matched[index]
  );
}

// Flips one tile. The second flip of a pair counts as a move.
export function applyFlip(state: GameState, index: number): GameState {
  if (!canFlip(state, index)) return state;
  const flipped = [...state.flipped, index];
  return { ...state, flipped, moves: flipped.length === 2 ? state.moves + 1 : state.moves };
}

export function isPairMatch(state: GameState): boolean {
  if (state.flipped.length !== 2) return false;
  const [a, b] = state.flipped;
  return state.deck[a].glyph.id === state.deck[b].glyph.id;
}

// Settles two face-up tiles: a match stays matched, a mismatch is turned back.
export function resolvePair(state: GameState): GameState {
  if (state.flipped.length !== 2) return state;
  const matched = [...state.matched];
  let found = state.found;
  if (isPairMatch(state)) {
    for (const index of state.flipped) matched[index] = true;
    found = [...found, state.deck[state.flipped[0]].glyph];
  }
  return { ...state, flipped: [], matched, found };
}

export function isComplete(state: GameState): boolean {
  return state.matched.length > 0 && state.matched.every(Boolean);
}

export function isFaceUp(state: GameState, index: number): boolean {
  return state.matched[index] || state.flipped.includes(index);
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
