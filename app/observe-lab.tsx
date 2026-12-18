import { ObserveErrorBoundary } from 'expo-observe';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Bomb, SEVERITIES, useObserveLab } from '@/hooks/use-observe-lab';

export default function ObserveLabScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const {
    log,
    note,
    boundaryArmed,
    setBoundaryArmed,
    unguardedArmed,
    setUnguardedArmed,
    eventName,
    setEventName,
    eventBody,
    setEventBody,
    severity,
    setSeverity,
    actions,
    utilities,
    logCustomEvent,
  } = useObserveLab();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText style={[styles.intro, { color: colors.icon }]}>
            Every button exercises one expo-observe API. Recent actions show at
            the bottom.
          </ThemedText>

          {/* Render errors */}
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Render errors
          </ThemedText>

          <ObserveErrorBoundary
            fallback={({ error, resetError }) => (
              <View style={[styles.fallback, { borderColor: colors.incorrect }]}>
                <ThemedText style={{ color: colors.incorrect }}>
                  ObserveErrorBoundary caught:{' '}
                  {error instanceof Error ? error.message : String(error)}
                </ThemedText>
                <LabButton
                  title="Reset boundary"
                  hint="resetError() re-renders the subtree"
                  color={colors.incorrect}
                  onPress={() => {
                    setBoundaryArmed(false);
                    resetError();
                    note('error boundary reset');
                  }}
                />
              </View>
            )}
          >
            <Bomb armed={boundaryArmed} label="inside ObserveErrorBoundary" />
            <LabButton
              title="Throw render error (in boundary)"
              hint="recorded as a non-fatal exception with component stack"
              color={colors.tint}
              onPress={() => {
                note('arming bomb inside boundary');
                setBoundaryArmed(true);
              }}
            />
          </ObserveErrorBoundary>

          <Bomb armed={unguardedArmed} label="no boundary on this screen" />
          <LabButton
            title="Throw render error (no boundary)"
            hint="bubbles to the router / root handler"
            color={colors.tint}
            onPress={() => {
              note('arming bomb outside boundary');
              setUnguardedArmed(true);
            }}
          />

          {/* Thrown and reported errors */}
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Exceptions and reports
          </ThemedText>
          {actions.map((a) => (
            <LabButton key={a.title} color={colors.tint} {...a} />
          ))}

          {/* Custom event form */}
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Custom event
          </ThemedText>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            value={eventName}
            onChangeText={setEventName}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="event.name"
            placeholderTextColor={colors.icon}
          />
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
            value={eventBody}
            onChangeText={setEventBody}
            placeholder="Optional body text"
            placeholderTextColor={colors.icon}
          />
          <View style={styles.severityRow}>
            {SEVERITIES.map((s) => (
              <Pressable
                key={s}
                onPress={() => setSeverity(s)}
                style={[
                  styles.severityChip,
                  { borderColor: colors.border },
                  severity === s && { backgroundColor: colors.tint, borderColor: colors.tint },
                ]}
              >
                <ThemedText
                  style={[styles.severityText, severity === s && styles.severityTextActive]}
                >
                  {s}
                </ThemedText>
              </Pressable>
            ))}
          </View>
          <LabButton
            title="Log custom event"
            hint="attributes: string, number, boolean, array, nested object"
            color={colors.tint}
            onPress={logCustomEvent}
          />

          {/* Utilities */}
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Utilities
          </ThemedText>
          {utilities.map((a) => (
            <LabButton key={a.title} color={colors.tint} {...a} />
          ))}

          {/* Action log */}
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Recent actions
          </ThemedText>
          {log.length === 0 ? (
            <ThemedText style={{ color: colors.icon }}>Nothing yet.</ThemedText>
          ) : (
            log.map((line, i) => (
              <ThemedText key={i} type="mono" style={[styles.logLine, { color: colors.icon }]}>
                {line}
              </ThemedText>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function LabButton({
  title,
  hint,
  color,
  onPress,
}: {
  title: string;
  hint: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, { borderColor: color }, pressed && { opacity: 0.7 }]}
    >
      <ThemedText style={styles.buttonTitle}>{title}</ThemedText>
      <ThemedText style={styles.buttonHint}>{hint}</ThemedText>
    </Pressable>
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
    paddingTop: 16,
    paddingBottom: 40,
  },
  intro: {
    fontSize: 14,
    marginBottom: 8,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 10,
  },
  button: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  buttonTitle: {
    fontWeight: '600',
    fontSize: 15,
  },
  buttonHint: {
    fontSize: 12,
    opacity: 0.6,
  },
  fallback: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    fontSize: 15,
  },
  severityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  severityChip: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  severityText: {
    fontSize: 13,
  },
  severityTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  logLine: {
    fontSize: 12,
    marginBottom: 2,
  },
});
