import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useObserve } from 'expo-observe';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WebContainer } from '@/components/web-container';
import { DEVELOPER_COLOR, HOME_SUBTITLE, LEVEL_COLORS } from '@/constants/home';
import { LEVELS, levelDetail } from '@/constants/levels';
import { palette } from '@/constants/remember-theme';
import { MonoFonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatBest, useBestResults } from '@/lib/best-results';

const version = Constants.expoConfig?.version ?? '—';
const buildNumber =
  Constants.expoConfig?.ios?.buildNumber ??
  Constants.expoConfig?.android?.versionCode?.toString() ??
  '—';

function Row({
  title,
  detail,
  color,
  icon,
  onPress,
}: {
  title: string;
  detail?: string;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const colors = palette(useColorScheme());
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.surface }]}
    >
      <View style={[styles.rowIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={18} color="#FFFFFF" />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, { color: colors.label }]}>{title}</Text>
        {detail ? <Text style={[styles.rowDetail, { color: colors.label2 }]}>{detail}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.slotEmpty} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const colors = palette(useColorScheme());
  const best = useBestResults();
  const { markInteractive } = useObserve();

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <WebContainer>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Image source={require('@/assets/icon/mark-1024.png')} style={styles.mark} />
            <Text style={[styles.title, { color: colors.label }]}>
              {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.label2 }]}>{HOME_SUBTITLE}</Text>

            <View style={styles.group}>
              {LEVELS.map((level) => (
                <Row
                  key={level.id}
                  title={level.label}
                  detail={[levelDetail(level), formatBest(best[level.id])].filter(Boolean).join(' · ')}
                  color={LEVEL_COLORS[level.id]}
                  icon="apps"
                  onPress={() => router.push(`/play/${level.id}`)}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.label2 }]}>DEVELOPER</Text>
            <Row
              title="Observe Lab"
              color={DEVELOPER_COLOR}
              icon="pulse"
              onPress={() => router.push('/observe-lab')}
            />

            <Text style={[styles.version, { color: colors.label2, fontFamily: MonoFonts.bold }]}>
              v{version} ({buildNumber})
            </Text>
          </ScrollView>
        </SafeAreaView>
      </WebContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 40 },
  mark: { width: 60, height: 60 },
  title: { fontSize: 40, fontWeight: '700', marginTop: 16 },
  subtitle: { fontSize: 17, marginTop: 4, marginBottom: 28 },
  group: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
  },
  rowIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 17 },
  rowDetail: { fontSize: 13, marginTop: 2 },
  sectionLabel: { fontSize: 13, marginTop: 28, marginBottom: 8, marginLeft: 16 },
  version: { fontSize: 12, marginTop: 12, marginLeft: 16 },
});
