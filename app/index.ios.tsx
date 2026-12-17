import { LEVELS, levelDetail } from '@/constants/levels';
import { formatBest, useBestResults } from '@/lib/best-results';
import {
  Button,
  Form,
  Host,
  HStack,
  Image,
  RNHostView,
  Section,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  buttonStyle,
  background,
  contentShape,
  font,
  frame,
  foregroundStyle,
  headerProminence,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import Constants from 'expo-constants';
import { ObserveInteractiveMarker } from 'expo-observe';
import { useRouter } from 'expo-router';
import { Image as RNImage } from 'react-native';

import { DEVELOPER_COLOR, HOME_SUBTITLE, LEVEL_COLORS } from '@/constants/home';
import { palette } from '@/constants/remember-theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const version = Constants.expoConfig?.version ?? '-';
const buildNumber = Constants.expoConfig?.ios?.buildNumber ?? '-';

const LEVEL_ICONS = { easy: 'square.grid.3x2.fill', medium: 'square.grid.2x2.fill', hard: 'square.grid.3x3.fill' } as const;

export default function HomeScreen() {
  const router = useRouter();
  const { label2 } = palette(useColorScheme() === 'dark' ? 'dark' : 'light');
  const best = useBestResults();

  return (
    <>
      {/* Declarative variant of markInteractive(); fires once on mount. */}
      <ObserveInteractiveMarker params={{ surface: 'swift-ui' }} />
      <Host style={{ flex: 1 }}>
      <Form>
        <Section
          header={
            <VStack alignment="leading" spacing={6} modifiers={[padding({ top: 24, bottom: 8 })]}>
              <RNHostView matchContents>
                <RNImage
                  source={require('@/assets/icon/mark-1024.png')}
                  style={{ width: 60, height: 60 }}
                  accessibilityLabel="Remember? app mark"
                />
              </RNHostView>
              <Text modifiers={[font({ size: 40, weight: 'bold' })]}>
                {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
              </Text>
              <Text modifiers={[foregroundStyle(label2), font({ size: 20 })]}>
                {HOME_SUBTITLE}
              </Text>
            </VStack>
          }
          modifiers={[headerProminence('increased')]}
        >
          {LEVELS.map((level) => (
            <Button
              key={level.id}
              onPress={() => router.push(`/play/${level.id}`)}
              modifiers={[buttonStyle('plain')]}
            >
              <HStack spacing={12} modifiers={[contentShape(shapes.rectangle())]}>
                <Image
                  systemName={LEVEL_ICONS[level.id]}
                  size={17}
                  color="white"
                  modifiers={[
                    frame({ width: 32, height: 32 }),
                    background(LEVEL_COLORS[level.id], shapes.roundedRectangle({ cornerRadius: 8 })),
                  ]}
                />
                <VStack alignment="leading" spacing={2}>
                  <Text>{level.label}</Text>
                  <Text
                    modifiers={[
                      foregroundStyle('secondaryLabel'),
                      font({ size: 13 }),
                    ]}
                  >
                    {[levelDetail(level), formatBest(best[level.id])].filter(Boolean).join(' · ')}
                  </Text>
                </VStack>
                <Spacer />
                <Image systemName="chevron.right" size={14} color="secondary" />
              </HStack>
            </Button>
          ))}
        </Section>

        <Section
          header={
            <Text modifiers={[foregroundStyle(label2), font({ size: 13 })]}>DEVELOPER</Text>
          }
          footer={
            <Text
              modifiers={[
                foregroundStyle('secondaryLabel'),
                font({ size: 12, design: 'monospaced' }),
              ]}
            >
              v{version} ({buildNumber})
            </Text>
          }
        >
          <Button onPress={() => router.push('/observe-lab')} modifiers={[buttonStyle('plain')]}>
            <HStack spacing={12} modifiers={[contentShape(shapes.rectangle())]}>
              <Image
                systemName="waveform.path.ecg"
                size={17}
                color="white"
                modifiers={[
                  frame({ width: 32, height: 32 }),
                  background(DEVELOPER_COLOR, shapes.roundedRectangle({ cornerRadius: 8 })),
                ]}
              />
              <Text>Observe Lab</Text>
              <Spacer />
              <Image systemName="chevron.right" size={14} color="secondary" />
            </HStack>
          </Button>
        </Section>
      </Form>
      </Host>
    </>
  );
}
