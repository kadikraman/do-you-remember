import { glyphs, type GlyphStyle } from '@/constants/remember-theme';

export type Glyph = GlyphStyle & {
  id: string;
  text: string;
};

const META = [
  ['braces', 'braces'],
  ['tag', 'tag'],
  ['arrow', 'arrow function'],
  ['and', 'logical and'],
  ['strict-equal', 'strict equality'],
  ['shebang', 'shebang'],
  ['array', 'array'],
  ['prompt', 'shell prompt'],
  ['comment', 'comment'],
  ['nullish', 'nullish coalescing'],
  ['increment', 'increment'],
  ['exponent', 'exponent'],
  ['not-equal', 'not equal'],
  ['scope', 'scope'],
] as const;

// `name` is the accessibility name; the theme's own name is the design label.
export const GLYPHS: Glyph[] = glyphs.map((style, i) => ({
  ...style,
  id: META[i][0],
  text: style.glyph,
  name: META[i][1],
}));
