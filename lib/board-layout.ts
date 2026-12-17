import { layout } from '@/constants/remember-theme';

export type BoardLayout = {
  tile: number;
  gap: number;
  statsHeight: number;
  chip: number;
  chipGap: number;
  chipsPerRow: number;
  tight: boolean;
  shelfPaddingX: number;
  shelfPaddingY: number;
};

const SECTION_GAP = 12;
const SHELF_HEADER_HEIGHT = 18;
const CHIP_GAP = 8;

export function shelfHeight(b: Pick<BoardLayout, 'chip' | 'chipGap' | 'chipsPerRow' | 'shelfPaddingY' | 'tight'>, pairs: number) {
  const rows = Math.ceil(pairs / b.chipsPerRow);
  const headerGap = b.tight ? 8 : 10;
  return (
    b.shelfPaddingY * 2 + SHELF_HEADER_HEIGHT + headerGap + rows * b.chip + (rows - 1) * b.chipGap
  );
}

function shelfFor(width: number, pairs: number, tight: boolean) {
  const chip = tight ? 26 : pairs <= 6 ? 44 : 40;
  const shelfPaddingX = tight ? 12 : 16;
  const shelfPaddingY = tight ? 12 : 14;
  const inner = width - 2 * shelfPaddingX;
  let chipsPerRow = pairs;
  let chipGap = CHIP_GAP;
  if (tight) {
    chipGap = Math.min(CHIP_GAP, Math.max(2, (inner - pairs * chip) / Math.max(1, pairs - 1)));
  } else if (pairs * chip + (pairs - 1) * CHIP_GAP > inner) {
    chipsPerRow = Math.ceil(pairs / 2);
  }
  return { chip, chipGap, chipsPerRow, shelfPaddingX, shelfPaddingY, tight };
}

function fit(width: number, height: number, columns: number, rows: number, pairs: number, small: boolean, tight: boolean) {
  const statsHeight = small ? 52 : 64;
  const shelf = shelfFor(width, pairs, tight);
  const used = statsHeight + SECTION_GAP + shelfHeight(shelf, pairs) + SECTION_GAP;
  const size = (gap: number) => {
    const byWidth = (width - (columns - 1) * gap) / columns;
    const byHeight = (height - used - (rows - 1) * gap) / rows;
    return { byWidth, byHeight, tile: Math.floor(Math.max(0, Math.min(byWidth, byHeight))) };
  };
  let gap = 10;
  let fitted = size(gap);
  if (fitted.tile < 80) {
    gap = 8;
    fitted = size(gap);
  }
  return { ...shelf, statsHeight, gap, tile: fitted.tile, heightLimited: fitted.byHeight < fitted.byWidth };
}

// Sizes the tiles from the free space. When the height is tight, the shelf shrinks to one row of small chips.
export function computeBoardLayout(
  width: number,
  height: number,
  columns: number,
  rows: number,
  pairs: number,
  screenWidth: number,
): BoardLayout {
  const small = screenWidth < 390;
  const normal = fit(width, height, columns, rows, pairs, small, false);
  const picked = normal.heightLimited ? fit(width, height, columns, rows, pairs, small, true) : normal;
  const { heightLimited: _heightLimited, ...rest } = picked;
  return rest;
}

export const boardMargin = layout.margin;
export const SECTION_SPACING = SECTION_GAP;
