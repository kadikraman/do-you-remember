import { Text, View } from 'react-native';

import { MonoFonts } from '@/constants/theme';
import type { Glyph } from '@/constants/glyphs';

type Props = { glyph: Glyph; fontSize: number; color: string };

// The glyph in the tile font. Size, tracking and nudge come from the per-glyph style.
export function GlyphText({ glyph, fontSize, color }: Props) {
  const letterSpacing = glyph.tracking * fontSize;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Text
        allowFontScaling={false}
        style={{
          color,
          fontFamily: MonoFonts.extraBold,
          fontSize,
          lineHeight: fontSize * 1.32,
          letterSpacing,
          // Letter spacing adds space after the last character; offset it to keep the glyph centred.
          paddingLeft: letterSpacing,
          transform: [{ translateY: glyph.nudge * fontSize }],
          includeFontPadding: false,
        }}
      >
        {glyph.text}
      </Text>
    </View>
  );
}
