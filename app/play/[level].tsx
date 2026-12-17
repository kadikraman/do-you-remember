import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useObserve } from 'expo-observe';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebContainer } from '@/components/web-container';
import { Colors, Fonts } from '@/constants/theme';
import { getLevel, type Level } from '@/constants/levels';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMemoryGame } from '@/hooks/use-memory-game';
import { formatTime, isFaceUp } from '@/lib/memory-game';
import type { Glyph } from '@/constants/glyphs';

const GAP = 10;
const FLIP_MS = 250;

type TileProps = {
  index: number;
  glyph: Glyph;
  size: number;
  faceUp: boolean;
  matched: boolean;
  onPress: (index: number) => void;
};

function Tile({ index, glyph, size, faceUp, matched, onPress }: TileProps) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const rotation = useSharedValue(faceUp ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(faceUp ? 180 : 0, { duration: FLIP_MS });
  }, [faceUp, rotation]);

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateY: `${rotation.value}deg` }],
  }));
  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateY: `${rotation.value + 180}deg` }],
  }));

  const state = matched ? `${glyph.name}, matched` : faceUp ? glyph.name : 'hidden';

  return (
    <Pressable
      testID={`tile-${index}`}
      accessibilityRole="button"
      accessibilityLabel={`Tile ${index + 1}, ${state}`}
      onPress={() => onPress(index)}
      style={{ width: size, height: size }}
    >
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.face, { backgroundColor: colors.tint, borderColor: colors.tintDark }, backStyle]}
      >
        <ThemedText style={[styles.backMark, { fontFamily: Fonts.mono }]} lightColor="#FFFFFF" darkColor="#FFFFFF">
          ?
        </ThemedText>
      </Animated.View>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.face,
          {
            backgroundColor: matched ? colors.correct + '26' : colors.card,
            borderColor: matched ? colors.correct : colors.border,
          },
          faceStyle,
        ]}
      >
        <ThemedText
          style={[
            styles.glyph,
            { fontFamily: Fonts.mono, fontSize: Math.max(18, size * 0.3) },
          ]}
          lightColor={glyph.color}
          darkColor={glyph.darkColor}
        >
          {glyph.text}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

function Results({
  level,
  moves,
  durationMs,
  isNewBest,
  onPlayAgain,
  onHome,
}: {
  level: Level;
  moves: number;
  durationMs: number;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onHome: () => void;
}) {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <View style={styles.results}>
      <ThemedText type="title">All pairs found</ThemedText>
      <ThemedText style={styles.resultLine}>
        {level.label}: {moves} moves in {formatTime(durationMs)}
      </ThemedText>
      {isNewBest && (
        <ThemedText type="defaultSemiBold" style={{ color: colors.tintDark }}>
          New best this session
        </ThemedText>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={onPlayAgain}
        style={[styles.button, { backgroundColor: colors.tint }]}
      >
        <ThemedText type="defaultSemiBold" lightColor="#FFFFFF" darkColor="#FFFFFF">
          Play again
        </ThemedText>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onHome}
        style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
      >
        <ThemedText type="defaultSemiBold">Home</ThemedText>
      </Pressable>
    </View>
  );
}

function Game({ level }: { level: Level }) {
  const router = useRouter();
  const { state, status, elapsedMs, result, flip, restart } = useMemoryGame(level);
  const [area, setArea] = useState({ width: 0, height: 0 });
  // The iOS header is translucent and the screen draws under it.
  const headerHeight = useHeaderHeight();

  const tileSize = Math.max(
    0,
    Math.floor(
      Math.min(
        (area.width - GAP * (level.columns - 1)) / level.columns,
        (area.height - GAP * (level.rows - 1)) / level.rows,
      ),
    ),
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, Platform.OS === 'ios' && { paddingTop: headerHeight }]}
      edges={['bottom', 'left', 'right']}
    >
      <View style={styles.header}>
        <View>
          <ThemedText style={styles.statLabel}>Moves</ThemedText>
          <ThemedText type="title" style={styles.stat}>
            {state.moves}
          </ThemedText>
        </View>
        <View style={styles.timeStat}>
          <ThemedText style={styles.statLabel}>Time</ThemedText>
          <ThemedText type="title" style={[styles.stat, { fontFamily: Fonts.mono }]}>
            {formatTime(elapsedMs)}
          </ThemedText>
        </View>
      </View>

      {status === 'complete' && result ? (
        <Results
          level={level}
          moves={result.moves}
          durationMs={result.durationMs}
          isNewBest={result.isNewBest}
          onPlayAgain={restart}
          onHome={() => router.dismissTo('/')}
        />
      ) : (
        <View
          style={styles.gridArea}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setArea({ width, height });
          }}
        >
          {tileSize > 0 && (
            <View
              style={[
                styles.grid,
                {
                  width: tileSize * level.columns + GAP * (level.columns - 1),
                  gap: GAP,
                },
              ]}
            >
              {state.deck.map((card, index) => (
                <Tile
                  key={index}
                  index={index}
                  glyph={card.glyph}
                  size={tileSize}
                  faceUp={isFaceUp(state, index)}
                  matched={state.matched[index]}
                  onPress={flip}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

export default function PlayScreen() {
  const { level: levelParam } = useLocalSearchParams<{ level: string }>();
  const navigation = useNavigation();
  const { markInteractive } = useObserve();
  const level = getLevel(levelParam);

  useEffect(() => {
    if (level) navigation.setOptions({ title: level.label });
  }, [level, navigation]);

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <ThemedView style={styles.container}>
      <WebContainer>
        {level ? <Game level={level} /> : <ThemedText style={styles.missing}>Level not found.</ThemedText>}
      </WebContainer>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  timeStat: { alignItems: 'flex-end' },
  statLabel: { fontSize: 13, opacity: 0.6 },
  stat: { fontSize: 28, lineHeight: 34 },
  gridArea: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    backfaceVisibility: 'hidden',
  },
  backMark: { fontSize: 28, fontWeight: '700', opacity: 0.5 },
  glyph: { fontWeight: '800' },
  results: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  resultLine: { marginBottom: 12 },
  button: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  missing: { padding: 20 },
});
