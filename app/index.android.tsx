import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useObserve } from 'expo-observe';
import { useEffect } from 'react';
import { Image, StyleSheet, Text as RNText, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Column,
  Host,
  LazyColumn,
  OutlinedCard,
  Row,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import { fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { DEVELOPER_COLOR, HOME_SUBTITLE, LEVEL_COLORS } from '@/constants/home';
import { LEVELS, levelDetail } from '@/constants/levels';
import { palette } from '@/constants/remember-theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatBest, useBestResults } from '@/lib/best-results';

const version = Constants.expoConfig?.version ?? '-';
const buildNumber =
  Constants.expoConfig?.android?.versionCode?.toString() ?? '-';

export default function HomeScreen() {
  const router = useRouter();
  const best = useBestResults();
  const { markInteractive } = useObserve();
  const colors = palette(useColorScheme());

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Image source={require('@/assets/icon/mark-1024.png')} style={styles.mark} />
        <RNText style={[styles.title, { color: colors.label }]}>
          {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
        </RNText>
        <RNText style={[styles.subtitle, { color: colors.label2 }]}>{HOME_SUBTITLE}</RNText>
      </View>
      <Host style={{ flex: 1 }}>
        <LazyColumn
          verticalArrangement={{ spacedBy: 12 }}
          contentPadding={{ start: 20, end: 20, top: 8, bottom: 40 }}
        >
          {LEVELS.map((level) => (
            <OutlinedCard key={level.id} modifiers={[fillMaxWidth()]}>
              <TextButton
                onClick={() => router.push(`/play/${level.id}`)}
                modifiers={[fillMaxWidth()]}
              >
                <Row
                  horizontalArrangement="start"
                  verticalAlignment="center"
                  modifiers={[fillMaxWidth(), paddingAll(4)]}
                >
                  <Column>
                    <Text
                      color={LEVEL_COLORS[level.id]}
                      style={{ typography: 'bodyLarge', fontWeight: 'bold' }}
                    >
                      {level.label}
                    </Text>
                    <Text color={colors.label2} style={{ typography: 'bodySmall' }}>
                      {[levelDetail(level), formatBest(best[level.id])].filter(Boolean).join(' · ')}
                    </Text>
                  </Column>
                </Row>
              </TextButton>
            </OutlinedCard>
          ))}

          <Text color={colors.label2} style={{ typography: 'labelMedium' }}>
            Developer
          </Text>
          <TextButton
            onClick={() => router.push('/observe-lab')}
            modifiers={[fillMaxWidth()]}
          >
            <Text color={DEVELOPER_COLOR} style={{ typography: 'bodyLarge', fontWeight: 'bold' }}>
              Observe Lab →
            </Text>
          </TextButton>

          <Text color={colors.label2} style={{ typography: 'labelSmall', fontSize: 11 }}>
            v{version} ({buildNumber})
          </Text>
        </LazyColumn>
      </Host>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 12, gap: 8 },
  mark: { width: 60, height: 60 },
  title: { fontSize: 36, fontWeight: '700' },
  subtitle: { fontSize: 17 },
});
