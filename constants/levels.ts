export type LevelId = 'easy' | 'medium' | 'hard';

export type Level = {
  id: LevelId;
  label: string;
  columns: number;
  rows: number;
  pairs: number;
};

export const LEVELS: Level[] = [
  { id: 'easy', label: 'Easy', columns: 4, rows: 3, pairs: 6 },
  { id: 'medium', label: 'Medium', columns: 4, rows: 4, pairs: 8 },
  { id: 'hard', label: 'Hard', columns: 4, rows: 5, pairs: 10 },
];

export function getLevel(id: string | undefined): Level | undefined {
  return LEVELS.find((level) => level.id === id);
}

export function levelDetail(level: Level): string {
  return `${level.pairs} pairs · ${level.columns}×${level.rows}`;
}
