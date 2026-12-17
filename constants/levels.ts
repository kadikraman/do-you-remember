import { Platform } from 'react-native';

export type LevelId = 'easy' | 'medium' | 'hard';

export type Level = {
  id: LevelId;
  label: string;
  columns: number;
  rows: number;
  pairs: number;
};

export const LEVELS: Level[] = [
  { id: 'easy', label: 'Easy', columns: 3, rows: 4, pairs: 6 },
  { id: 'medium', label: 'Medium', columns: 4, rows: 4, pairs: 8 },
  { id: 'hard', label: 'Hard', columns: 4, rows: 5, pairs: 10 },
];

// Easy is 3 wide by 4 tall in portrait and 4 by 3 on web.
export function gridOf(level: Level): { columns: number; rows: number } {
  if (level.id === 'easy' && Platform.OS === 'web') return { columns: 4, rows: 3 };
  return { columns: level.columns, rows: level.rows };
}

export function getLevel(id: string | undefined): Level | undefined {
  return LEVELS.find((level) => level.id === id);
}

export function levelDetail(level: Level): string {
  const { columns, rows } = gridOf(level);
  return `${level.pairs} pairs · ${columns}×${rows}`;
}
