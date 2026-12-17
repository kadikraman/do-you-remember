import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useObserve } from 'expo-observe';
import { useEffect } from 'react';
import {
  Column,
  Host,
  LazyColumn,
  OutlinedCard,
  Row,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import {
  fillMaxWidth,
  paddingAll,
  padding,
} from '@expo/ui/jetpack-compose/modifiers';
import { LEVELS, levelDetail } from '@/constants/levels';
import { formatBest, useBestResults } from '@/lib/best-results';

const version = Constants.expoConfig?.version ?? '-';
const buildNumber =
  Constants.expoConfig?.android?.versionCode?.toString() ?? '-';

export default function HomeScreen() {
  const router = useRouter();
  const best = useBestResults();
  const { markInteractive } = useObserve();

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  return (
    <Host style={{ flex: 1 }}>
      <LazyColumn
        verticalArrangement={{ spacedBy: 12 }}
        contentPadding={{ start: 20, end: 20, top: 48, bottom: 40 }}
      >
        <Text
          style={{ typography: 'headlineLarge', fontWeight: 'bold' }}
        >
          {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
        </Text>
        <Text
          color="#78716C"
          style={{ typography: 'bodyLarge' }}
          modifiers={[padding(0, 0, 0, 20)]}
        >
          Flip two tiles. Find every pair.
        </Text>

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
                  <Text style={{ typography: 'bodyLarge', fontWeight: 'bold' }}>
                    {level.label}
                  </Text>
                  <Text color="#78716C" style={{ typography: 'bodySmall' }}>
                    {[levelDetail(level), formatBest(best[level.id])].filter(Boolean).join(' · ')}
                  </Text>
                </Column>
              </Row>
            </TextButton>
          </OutlinedCard>
        ))}

        <TextButton
          onClick={() => router.push('/observe-lab')}
          modifiers={[fillMaxWidth()]}
        >
          <Text color="#F59E0B" style={{ typography: 'bodyLarge', fontWeight: 'bold' }}>
            Observe Lab →
          </Text>
        </TextButton>

        <Text
          color="#A8A29E"
          style={{ typography: 'labelSmall', fontSize: 11 }}
        >
          v{version} ({buildNumber})
        </Text>
      </LazyColumn>
    </Host>
  );
}
