import { View } from 'react-native';

import { GlyphText } from '@/components/glyph-text';
import type { Glyph } from '@/constants/glyphs';
import type { Scheme } from '@/constants/remember-theme';

type Props = { glyph: Glyph; size: number; scheme: Scheme };

// A glyph on its tint, used in the shelf and on the result view.
export function GlyphChip({ glyph, size, scheme }: Props) {
  const style = glyph[scheme];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
        backgroundColor: style.tint,
      }}
    >
      <GlyphText glyph={glyph} fontSize={size * glyph.scale * 0.92} color={style.ink} />
    </View>
  );
}
