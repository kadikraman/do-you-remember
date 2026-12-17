import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { GlyphChip } from '@/components/glyph-chip';
import { GlyphText } from '@/components/glyph-text';
import { CheckIcon, MarkShape, StarIcon } from '@/components/mark-shape';
import type { Glyph } from '@/constants/glyphs';
import type { Level } from '@/constants/levels';
import { layout, palette, type Scheme } from '@/constants/remember-theme';
import { MonoFonts } from '@/constants/theme';
import { useBestResults } from '@/lib/best-results';
import { formatTime } from '@/lib/memory-game';

const COUNT_UP_MS = 300;

function useCountUp(target: number, enabled: boolean) {
  const [value, setValue] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled) {
      setValue(target);
      return;
    }
    const start = Date.now();
    let frame = requestAnimationFrame(function tick() {
      const t = Math.min(1, (Date.now() - start) / COUNT_UP_MS);
      setValue(Math.round(target * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);
  return value;
}

type Props = {
  level: Level;
  moves: number;
  durationMs: number;
  isNewBest: boolean;
  found: Glyph[];
  scheme: Scheme;
  onPlayAgain: () => void;
  onHome: () => void;
};

// Fractions of the illustration area, as in the design.
const CONFETTI = [
  { x: 0.27, y: 0.2, rotate: 0 },
  { x: 0.18, y: 0.45, rotate: 35 },
  { x: 0.75, y: 0.04, rotate: 0 },
  { x: 0.81, y: 0.36, rotate: 12 },
  { x: 0.85, y: 0.72, rotate: 30 },
  { x: 0.15, y: 0.8, rotate: 0 },
];

function ResultTile({ glyph, size, scheme }: { glyph: Glyph; size: number; scheme: Scheme }) {
  const colors = palette(scheme);
  const ink = glyph[scheme];
  const badge = layout.badgeSize(size);
  return (
    <View style={{ width: size, height: size, borderRadius: Math.round(size * 0.2), backgroundColor: ink.tint }}>
      <View style={{ position: 'absolute', left: layout.markInset(size), top: layout.markInset(size) }}>
        <MarkShape shape={glyph.mark.shape} fill={glyph.mark.fill} size={layout.markSize(size)} color={ink.ink} />
      </View>
      <GlyphText glyph={glyph} fontSize={size * glyph.scale} color={ink.ink} />
      <View
        style={{
          position: 'absolute',
          top: layout.badgeInset(size),
          right: layout.badgeInset(size),
          width: badge,
          height: badge,
          borderRadius: badge / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.badgeBg,
        }}
      >
        <CheckIcon size={badge * 0.7} color={colors.badgeFg} />
      </View>
    </View>
  );
}

export function ResultView({ level, moves, durationMs, isNewBest, found, scheme, onPlayAgain, onHome }: Props) {
  const colors = palette(scheme);
  const reduced = useReducedMotion();
  const best = useBestResults()[level.id];
  const [area, setArea] = useState({ width: 0, height: 0 });
  const shownMoves = useCountUp(moves, !reduced);
  const shownTime = useCountUp(durationMs, !reduced);

  const enter = useSharedValue(0);
  const pill = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    enter.value = withTiming(1, { duration: reduced ? 150 : 250 });
    if (!reduced) pill.value = withDelay(200, withSpring(1, { damping: 12, stiffness: 240 }));
  }, [enter, pill, reduced]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ scale: reduced ? 1 : 0.96 + 0.04 * enter.value }],
  }));
  const pillStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, pill.value * 2),
    transform: [{ scale: 0.6 + 0.4 * pill.value }],
  }));

  const last = found[found.length - 1];
  const tile = Math.max(60, Math.min(114, Math.floor(area.height * 0.5), Math.floor(area.width * 0.28)));
  const chip = found.length <= 6 ? 44 : 40;

  return (
    <Animated.View style={[styles.root, enterStyle]}>
      <View style={styles.illustration} onLayout={(e) => setArea(e.nativeEvent.layout)}>
        {area.height > 0 && last && (
          <>
            {CONFETTI.map((spot, i) => {
              const glyph = found[i % found.length];
              return (
                <View
                  key={i}
                  style={{
                    position: 'absolute',
                    left: spot.x * area.width,
                    top: spot.y * area.height,
                    transform: [{ rotate: `${spot.rotate}deg` }],
                  }}
                >
                  <MarkShape shape={glyph.mark.shape} fill={glyph.mark.fill} size={16} color={glyph[scheme].ink} />
                </View>
              );
            })}
            <View
              style={{
                position: 'absolute',
                left: area.width / 2 - tile * 1.0,
                top: area.height / 2 - tile * 0.62,
                transform: [{ rotate: '-8deg' }],
              }}
            >
              <ResultTile glyph={last} size={tile} scheme={scheme} />
            </View>
            <View
              style={{
                position: 'absolute',
                left: area.width / 2 - tile * 0.1,
                top: area.height / 2 - tile * 0.35,
                transform: [{ rotate: '6deg' }],
              }}
            >
              <ResultTile glyph={last} size={tile} scheme={scheme} />
            </View>
          </>
        )}
      </View>

      <Text style={[styles.title, { color: colors.label }]} maxFontSizeMultiplier={1.3}>
        All pairs found
      </Text>
      <Text style={[styles.exit, { color: colors.label2, fontFamily: MonoFonts.bold }]} maxFontSizeMultiplier={1.3}>
        exit 0 · {level.pairs} of {level.pairs} pairs
      </Text>

      <View style={styles.pillSlot}>
        {isNewBest ? (
          <Animated.View style={[styles.pill, { backgroundColor: colors.pillNewBestBg }, pillStyle]}>
            <StarIcon size={16} color={colors.pillNewBestFg} />
            <Text style={[styles.pillText, { color: colors.pillNewBestFg }]} maxFontSizeMultiplier={1.3}>
              New best this session
            </Text>
          </Animated.View>
        ) : (
          best && (
            <Text style={[styles.bestLine, { color: colors.label2 }]} maxFontSizeMultiplier={1.3}>
              Best this session: {best.moves} moves
            </Text>
          )
        )}
      </View>

      <View style={styles.stats}>
        <View style={[styles.stat, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statLabel, { color: colors.label2 }]} maxFontSizeMultiplier={1.3}>
            Moves
          </Text>
          <Text style={[styles.statValue, { color: colors.label, fontFamily: MonoFonts.extraBold }]} maxFontSizeMultiplier={1.4}>
            {shownMoves}
          </Text>
        </View>
        <View style={[styles.stat, { backgroundColor: colors.surface }]}>
          <Text style={[styles.statLabel, { color: colors.label2 }]} maxFontSizeMultiplier={1.3}>
            Time
          </Text>
          <Text style={[styles.statValue, { color: colors.label, fontFamily: MonoFonts.extraBold }]} maxFontSizeMultiplier={1.4}>
            {formatTime(shownTime)}
          </Text>
        </View>
      </View>

      <View style={styles.chips}>
        {found.map((glyph) => (
          <GlyphChip key={glyph.id} glyph={glyph} size={chip} scheme={scheme} />
        ))}
      </View>

      <View style={styles.spacer} />

      <Pressable
        accessibilityRole="button"
        onPress={onPlayAgain}
        style={[styles.button, { backgroundColor: colors.buttonPrimaryBg }]}
      >
        <Text style={[styles.buttonText, { color: colors.buttonPrimaryFg }]} maxFontSizeMultiplier={1.3}>
          Play again
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onHome}
        style={[
          styles.button,
          { backgroundColor: colors.buttonSecondaryBg, borderColor: colors.buttonSecondaryBorder, borderWidth: 1.5 },
        ]}
      >
        <Text style={[styles.buttonText, { color: colors.buttonSecondaryFg }]} maxFontSizeMultiplier={1.3}>
          Home
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  illustration: { flex: 1, minHeight: 120 },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  exit: { fontSize: 13, textAlign: 'center', marginTop: 6 },
  pillSlot: { minHeight: 36, marginTop: 14, alignItems: 'center', justifyContent: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
  },
  pillText: { fontSize: 17, fontWeight: '600' },
  bestLine: { fontSize: 17 },
  stats: { flexDirection: 'row', gap: 12, marginTop: 14 },
  stat: { flex: 1, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 16, gap: 8 },
  statLabel: { fontSize: 15 },
  statValue: { fontSize: 40, lineHeight: 48 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16 },
  spacer: { height: 16 },
  button: { height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  buttonText: { fontSize: 17, fontWeight: '600' },
});
