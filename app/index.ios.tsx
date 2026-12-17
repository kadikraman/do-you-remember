import { LEVELS, levelDetail } from '@/constants/levels';
import { formatBest, useBestResults } from '@/lib/best-results';
import {
  Button,
  Form,
  Host,
  HStack,
  Image,
  Section,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  headerProminence,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import Constants from 'expo-constants';
import { ObserveInteractiveMarker } from 'expo-observe';
import { useRouter } from 'expo-router';

const version = Constants.expoConfig?.version ?? '-';
const buildNumber = Constants.expoConfig?.ios?.buildNumber ?? '-';

const LEVEL_ICONS = { easy: 'square.grid.3x2.fill', medium: 'square.grid.2x2.fill', hard: 'square.grid.3x3.fill' } as const;
const LEVEL_COLORS = { easy: '#059669', medium: '#2563EB', hard: '#DC2626' } as const;

export default function HomeScreen() {
  const router = useRouter();
  const best = useBestResults();

  return (
    <>
      {/* Declarative variant of markInteractive(); fires once on mount. */}
      <ObserveInteractiveMarker params={{ surface: 'swift-ui' }} />
      <Host style={{ flex: 1 }}>
      <Form>
        <Section
          header={
            <VStack alignment="leading" spacing={4} modifiers={[padding({ top: 24, bottom: 8 })]}>
              <Text modifiers={[font({ size: 32, weight: 'bold' })]}>
              {process.env.EXPO_PUBLIC_HEADING || 'Remember?'}
              </Text>
              <Text modifiers={[foregroundStyle('secondaryLabel')]}>
                Flip two tiles. Find every pair.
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
                <Image systemName={LEVEL_ICONS[level.id]} size={28} color={LEVEL_COLORS[level.id]} />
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

        <Section>
          <Button onPress={() => router.push('/observe-lab')} modifiers={[buttonStyle('plain')]}>
            <HStack spacing={12} modifiers={[contentShape(shapes.rectangle())]}>
              <Image systemName="waveform.path.ecg" size={22} color="#F59E0B" />
              <Text>Observe Lab</Text>
              <Spacer />
              <Image systemName="chevron.right" size={14} color="secondary" />
            </HStack>
          </Button>
        </Section>

        <Section>
          <Text
            modifiers={[
              foregroundStyle('quaternaryLabel'),
              font({ size: 11, design: 'monospaced' }),
            ]}
          >
            v{version} ({buildNumber})
          </Text>
        </Section>
      </Form>
      </Host>
    </>
  );
}
