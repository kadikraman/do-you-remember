import { memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { GlyphText } from '@/components/glyph-text';
import { CheckIcon, CrossIcon, MarkShape } from '@/components/mark-shape';
import { TileBack } from '@/components/tile-back';
import type { Glyph } from '@/constants/glyphs';
import { layout, motion, palette, type Scheme } from '@/constants/remember-theme';

type Props = {
  index: number;
  glyph: Glyph;
  size: number;
  scheme: Scheme;
  faceUp: boolean;
  matched: boolean;
  mismatch: boolean;
  onPress: (index: number) => void;
};

const flipEasing = Easing.bezier(...motion.flipEasing);
const SHAKE_STEP_MS = motion.shakeMs / (motion.shakeX.length - 1);
const LIFT = 2;

function MemoryTileImpl({ index, glyph, size, scheme, faceUp, matched, mismatch, onPress }: Props) {
  const colors = palette(scheme);
  const ink = glyph[scheme];
  const reduced = useReducedMotion();
  const radius = Math.round(size * 0.2);
  const lip = layout.lip(size);

  const flip = useSharedValue(0);
  const lift = useSharedValue(0);
  const ring = useSharedValue(0);
  const miss = useSharedValue(0);
  const sink = useSharedValue(0);
  const tint = useSharedValue(0);
  const badge = useSharedValue(0);
  const shake = useSharedValue(0);

  useEffect(() => {
    flip.value = withTiming(
      faceUp ? 1 : 0,
      reduced ? { duration: motion.reduceMotionFadeMs } : { duration: motion.flipMs, easing: flipEasing },
    );
  }, [faceUp, flip, reduced]);

  useEffect(() => {
    const up = faceUp && !matched && !mismatch;
    const settle = motion.flipMs;
    // A match or a mismatch shows when the second flip ends.
    lift.value = faceUp && !matched ? withTiming(1, { duration: motion.flipMs }) : matched ? withDelay(settle, withTiming(0, { duration: motion.matchSinkMs })) : withTiming(0, { duration: 150 });
    ring.value = up
      ? withDelay(settle, withTiming(1, { duration: 100 }))
      : matched || mismatch
        ? withDelay(settle, withTiming(0, { duration: 100 }))
        : withTiming(0, { duration: 80 });
    miss.value = mismatch ? withDelay(settle, withTiming(1, { duration: 100 })) : withTiming(0, { duration: 80 });
    sink.value = matched && !reduced ? withDelay(settle, withTiming(1, { duration: motion.matchSinkMs })) : 0;
    tint.value = matched ? withDelay(settle, withTiming(1, { duration: motion.matchTintMs })) : 0;
    badge.value =
      matched || mismatch
        ? withDelay(
            settle,
            reduced ? withTiming(1, { duration: 100 }) : withSpring(1, motion.badgeSpring),
          )
        : 0;
    shake.value =
      mismatch && !reduced
        ? withDelay(
            settle,
            withSequence(
              ...motion.shakeX.slice(1).map((x) => withTiming(x, { duration: SHAKE_STEP_MS })),
            ),
          )
        : 0;
  }, [faceUp, matched, mismatch, reduced, lift, ring, miss, sink, tint, badge, shake]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shake.value },
      { translateY: -LIFT * lift.value + lip * sink.value },
    ],
  }));
  const backStyle = useAnimatedStyle(() =>
    reduced
      ? { opacity: 1 - flip.value }
      : { transform: [{ perspective: motion.perspective }, { rotateY: `${flip.value * 180}deg` }] },
  );
  const faceStyle = useAnimatedStyle(() =>
    reduced
      ? { opacity: flip.value }
      : { transform: [{ perspective: motion.perspective }, { rotateY: `${flip.value * 180 + 180}deg` }] },
  );
  const backLipStyle = useAnimatedStyle(() => ({
    opacity: flip.value < 0.5 ? 1 - tint.value : 0,
  }));
  const faceLipStyle = useAnimatedStyle(() => ({
    opacity: flip.value >= 0.5 ? 1 - tint.value : 0,
    shadowOpacity: 0.2 * lift.value,
  }));
  const tintStyle = useAnimatedStyle(() => ({ opacity: tint.value }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: ring.value }));
  const missStyle = useAnimatedStyle(() => ({ opacity: miss.value }));
  const badgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(badge.value, [0, 0.4], [0, 1], 'clamp'),
    transform: [{ scale: 0.5 + 0.5 * badge.value }],
  }));

  const state = matched ? `${glyph.name}, matched` : faceUp ? glyph.name : 'hidden';
  const markSize = layout.markSize(size);
  const markInset = layout.markInset(size);
  const badgeSize = layout.badgeSize(size);
  const badgeInset = layout.badgeInset(size);
  const rounded = { borderRadius: radius };

  return (
    <Pressable
      testID={`tile-${index}`}
      accessibilityRole="button"
      accessibilityLabel={`Tile ${index + 1}, ${state}`}
      onPress={() => onPress(index)}
      style={{ width: size, height: size }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <Animated.View
          style={[styles.fill, rounded, { top: lip, bottom: -lip, backgroundColor: colors.tileBackLip }, backLipStyle]}
        />
        <Animated.View
          style={[
            styles.fill,
            rounded,
            { top: lip, bottom: -lip, backgroundColor: colors.tileFaceLip },
            Platform.OS === 'ios' && styles.softShadow,
            faceLipStyle,
          ]}
        />
        <View collapsable={false} style={styles.fill}>
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.fill, rounded, styles.hidden, backStyle]}
          >
            <TileBack size={size} radius={radius} colors={colors} />
          </Animated.View>
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.fill, rounded, styles.hidden, { backgroundColor: colors.tileFace }, faceStyle]}
          >
            <Animated.View style={[styles.fill, rounded, { backgroundColor: ink.tint }, tintStyle]} />
            <Animated.View
              style={[styles.fill, rounded, { borderWidth: layout.ringWidth, borderColor: colors.tileRing }, ringStyle]}
            />
            <Animated.View
              style={[styles.fill, rounded, { borderWidth: layout.ringWidth, borderColor: colors.miss }, missStyle]}
            />
            <View style={{ position: 'absolute', left: markInset, top: markInset }}>
              <MarkShape shape={glyph.mark.shape} fill={glyph.mark.fill} size={markSize} color={ink.ink} />
            </View>
            <GlyphText glyph={glyph} fontSize={size * glyph.scale} color={ink.ink} />
            {(matched || mismatch) && (
              <Animated.View
                style={[
                  {
                    position: 'absolute',
                    top: badgeInset,
                    right: badgeInset,
                    width: badgeSize,
                    height: badgeSize,
                    borderRadius: badgeSize / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: matched ? colors.badgeBg : colors.miss,
                  },
                  badgeStyle,
                ]}
              >
                {matched ? (
                  <CheckIcon size={badgeSize * 0.7} color={colors.badgeFg} />
                ) : (
                  <CrossIcon size={badgeSize * 0.7} color="#FFFFFF" />
                )}
              </Animated.View>
            )}
          </Animated.View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export const MemoryTile = memo(MemoryTileImpl);

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  hidden: { backfaceVisibility: 'hidden', overflow: 'hidden' },
  softShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
});
