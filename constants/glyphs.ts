export type Glyph = {
  id: string;
  text: string;
  name: string;
  color: string;
  darkColor: string;
};

export const GLYPHS: Glyph[] = [
  { id: 'braces', text: '{}', name: 'braces', color: '#2D6A4F', darkColor: '#52B788' },
  { id: 'tag', text: '</>', name: 'tag', color: '#7C3AED', darkColor: '#A78BFA' },
  { id: 'arrow', text: '=>', name: 'arrow function', color: '#D97706', darkColor: '#F59E0B' },
  { id: 'and', text: '&&', name: 'logical and', color: '#0891B2', darkColor: '#22D3EE' },
  { id: 'strict-equal', text: '===', name: 'strict equality', color: '#2563EB', darkColor: '#60A5FA' },
  { id: 'shebang', text: '#!', name: 'shebang', color: '#059669', darkColor: '#34D399' },
  { id: 'array', text: '[]', name: 'array', color: '#DB2777', darkColor: '#F472B6' },
  { id: 'prompt', text: '$_', name: 'shell prompt', color: '#DC2626', darkColor: '#F87171' },
  { id: 'comment', text: '//', name: 'comment', color: '#2D6A4F', darkColor: '#52B788' },
  { id: 'nullish', text: '??', name: 'nullish coalescing', color: '#7C3AED', darkColor: '#A78BFA' },
  { id: 'increment', text: '++', name: 'increment', color: '#D97706', darkColor: '#F59E0B' },
  { id: 'exponent', text: '**', name: 'exponent', color: '#0891B2', darkColor: '#22D3EE' },
  { id: 'not-equal', text: '!=', name: 'not equal', color: '#2563EB', darkColor: '#60A5FA' },
  { id: 'scope', text: '::', name: 'scope', color: '#DB2777', darkColor: '#F472B6' },
];
