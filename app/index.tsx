import Constants from 'expo-constants';
import { useObserve } from 'expo-observe';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebContainer } from '@/components/web-container';
import { LEVELS, levelDetail } from '@/constants/levels';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatBest, useBestResults } from '@/lib/best-results';

const version = Constants.expoConfig?.version ?? '—';
const buildNumber =
  Constants.expoConfig?.ios?.buildNumber ??
  Constants.expoConfig?.android?.versionCode?.toString() ??
  '—';

export default function HomeScreen() {
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const best = useBestResults();
  const { markInteractive } = useObserve();

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <ThemedView style={styles.container}>
      <WebContainer>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText type="title" style={styles.title}>
            {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Flip two tiles. Find every pair.
          </ThemedText>

          {LEVELS.map((level) => (
            <Pressable
              key={level.id}
              onPress={() => router.push(`/play/${level.id}`)}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.cardContent}>
                <ThemedText type="defaultSemiBold">{level.label}</ThemedText>
                <ThemedText style={[styles.detail, { color: colors.icon }]}>
                  {[levelDetail(level), formatBest(best[level.id])].filter(Boolean).join(' · ')}
                </ThemedText>
              </View>
            </Pressable>
          ))}

          <ThemedText
            type="link"
            style={styles.labLink}
            onPress={() => router.push('/observe-lab')}
          >
            Observe Lab →
          </ThemedText>

          <ThemedText type="mono" style={[styles.versionInfo, { color: colors.icon }]}>
            v{version} ({buildNumber})
          </ThemedText>
        </ScrollView>
      </SafeAreaView>
      </WebContainer>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 40,
  },
  title: {
    marginBottom: 8,
  },
  subtitle: {
    marginBottom: 32,
    opacity: 0.6,
  },
  versionInfo: {
    fontSize: 11,
    opacity: 0.4,
    textAlign: 'center',
    marginTop: 16,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  cardContent: {
    padding: 16,
  },
  detail: {
    fontSize: 13,
    marginTop: 2,
  },
  labLink: {
    marginTop: 20,
    textAlign: 'center',
  },
});
