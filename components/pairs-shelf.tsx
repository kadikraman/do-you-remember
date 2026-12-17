import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { GlyphChip } from '@/components/glyph-chip';
import type { Glyph } from '@/constants/glyphs';
import { motion, palette, type Scheme } from '@/constants/remember-theme';
import { MonoFonts } from '@/constants/theme';
import { shelfHeight, type BoardLayout } from '@/lib/board-layout';

type Props = {
  found: Glyph[];
  pairs: number;
  layout: BoardLayout;
  scheme: Scheme;
  reduced: boolean;
};

export function PairsShelf({ found, pairs, layout, scheme, reduced }: Props) {
  const colors = palette(scheme);
  const radius = Math.round(layout.chip * 0.28);
  const rows: number[][] = [];
  for (let i = 0; i < pairs; i += layout.chipsPerRow) {
    rows.push(Array.from({ length: Math.min(layout.chipsPerRow, pairs - i) }, (_, k) => i + k));
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          paddingHorizontal: layout.shelfPaddingX,
          paddingVertical: layout.shelfPaddingY,
          minHeight: shelfHeight(layout, pairs),
        },
      ]}
    >
      <View style={[styles.header, { marginBottom: layout.tight ? 8 : 10 }]}>
        <Text style={[styles.title, { color: colors.label2 }]} maxFontSizeMultiplier={1.2}>
          Pairs found
        </Text>
        <Text
          style={[styles.count, { color: colors.label, fontFamily: MonoFonts.bold }]}
          maxFontSizeMultiplier={1.2}
        >
          {found.length} / {pairs}
        </Text>
      </View>
      <View style={{ alignItems: 'center', gap: layout.chipGap }}>
        {rows.map((row) => (
          <View key={row[0]} style={{ flexDirection: 'row', gap: layout.chipGap }}>
            {row.map((slot) => (
              <View
                key={slot}
                style={{
                  width: layout.chip,
                  height: layout.chip,
                  borderRadius: radius,
                  borderWidth: found[slot] ? 0 : 1.5,
                  borderStyle: 'dashed',
                  borderColor: colors.slotEmpty,
                }}
              >
                {found[slot] && (
                  <Animated.View
                    entering={
                      reduced
                        ? FadeIn.delay(motion.flipMs).duration(motion.reduceMotionFadeMs)
                        : ZoomIn.delay(motion.flipMs).duration(200)
                    }
                  >
                    <GlyphChip glyph={found[slot]} size={layout.chip} scheme={scheme} />
                  </Animated.View>
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 13, fontWeight: '600' },
  count: { fontSize: 13 },
});
