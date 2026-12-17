import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useObserve } from 'expo-observe';
import { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MemoryTile } from '@/components/memory-tile';
import { PairsShelf } from '@/components/pairs-shelf';
import { ResultView } from '@/components/result-view';
import { ThemedText } from '@/components/themed-text';
import { WebContainer } from '@/components/web-container';
import { getLevel, gridOf, type Level } from '@/constants/levels';
import { layout, palette } from '@/constants/remember-theme';
import { MonoFonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMemoryGame } from '@/hooks/use-memory-game';
import { computeBoardLayout, SECTION_SPACING } from '@/lib/board-layout';
import { formatTime, isFaceUp, isPairMatch } from '@/lib/memory-game';

function Game({ level }: { level: Level }) {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = palette(scheme);
  const reduced = useReducedMotion();
  const { state, status, elapsedMs, result, flip, restart } = useMemoryGame(level);
  const [area, setArea] = useState({ width: 0, height: 0 });
  // The iOS header is translucent and the screen draws under it.
  const headerHeight = useHeaderHeight();
  const window = useWindowDimensions();
  const { columns, rows } = gridOf(level);
  const margin = layout.margin(Platform.OS === 'web' ? Math.min(window.width, 520) : window.width);

  const board = useMemo(
    () =>
      computeBoardLayout(
        area.width,
        area.height - 8,
        columns,
        rows,
        level.pairs,
        Platform.OS === 'web' ? Math.min(window.width, 520) : window.width,
      ),
    [area.width, area.height, columns, rows, level.pairs, window.width],
  );

  const mismatchPair = state.flipped.length === 2 && !isPairMatch(state);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { paddingHorizontal: margin, paddingBottom: layout.gridBottomInset },
        Platform.OS === 'ios' && { paddingTop: headerHeight },
      ]}
      edges={['bottom', 'left', 'right']}
    >
      <View
        style={styles.content}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setArea({ width, height });
        }}
      >
        {status === 'complete' && result ? (
          <ResultView
            level={level}
            moves={result.moves}
            durationMs={result.durationMs}
            isNewBest={result.isNewBest}
            found={state.found}
            scheme={scheme}
            onPlayAgain={restart}
            onHome={() => router.dismissTo('/')}
          />
        ) : (
          area.width > 0 && (
            <>
              <View
                style={[
                  styles.stats,
                  { backgroundColor: colors.surface, height: board.statsHeight, marginTop: 8 },
                ]}
              >
                <View>
                  <Text style={[styles.statLabel, { color: colors.label2 }]} maxFontSizeMultiplier={1.3}>
                    Moves
                  </Text>
                  <Text
                    style={[styles.statValue, { color: colors.label, fontFamily: MonoFonts.bold }]}
                    maxFontSizeMultiplier={1.5}
                  >
                    {state.moves}
                  </Text>
                </View>
                <View style={styles.timeStat}>
                  <Text style={[styles.statLabel, { color: colors.label2 }]} maxFontSizeMultiplier={1.3}>
                    Time
                  </Text>
                  <Text
                    style={[styles.statValue, { color: colors.label, fontFamily: MonoFonts.bold }]}
                    maxFontSizeMultiplier={1.5}
                  >
                    {formatTime(elapsedMs)}
                  </Text>
                </View>
              </View>

              <View style={{ marginTop: SECTION_SPACING }}>
                <PairsShelf
                  found={state.found}
                  pairs={level.pairs}
                  layout={board}
                  scheme={scheme}
                  reduced={reduced}
                />
              </View>

              <View style={styles.gridArea}>
                {board.tile > 0 && (
                  <View
                    style={{
                      width: board.tile * columns + board.gap * (columns - 1),
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: board.gap,
                    }}
                  >
                    {state.deck.map((card, index) => (
                      <MemoryTile
                        key={index}
                        index={index}
                        glyph={card.glyph}
                        size={board.tile}
                        scheme={scheme}
                        faceUp={isFaceUp(state, index)}
                        matched={state.matched[index]}
                        mismatch={mismatchPair && state.flipped.includes(index)}
                        onPress={flip}
                      />
                    ))}
                  </View>
                )}
              </View>
            </>
          )
        )}
      </View>
    </SafeAreaView>
  );
}

export default function PlayScreen() {
  const { level: levelParam } = useLocalSearchParams<{ level: string }>();
  const navigation = useNavigation();
  const { markInteractive } = useObserve();
  const scheme = useColorScheme() ?? 'light';
  const level = getLevel(levelParam);

  useEffect(() => {
    if (level) navigation.setOptions({ title: level.label });
  }, [level, navigation]);

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <View style={[styles.container, { backgroundColor: palette(scheme).bg }]}>
      <WebContainer>
        {level ? <Game level={level} /> : <ThemedText style={styles.missing}>Level not found.</ThemedText>}
      </WebContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: { flex: 1 },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 18,
    paddingHorizontal: 16,
  },
  timeStat: { alignItems: 'flex-end' },
  statLabel: { fontSize: 13 },
  statValue: { fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] },
  gridArea: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  missing: { padding: 20 },
});
