import {
  Button,
  Form,
  Host,
  Picker,
  Section,
  Text,
  TextField,
  useNativeState,
  VStack,
} from '@expo/ui/swift-ui';
import {
  autocorrectionDisabled,
  font,
  foregroundStyle,
  pickerStyle,
  tag,
  textInputAutocapitalization,
} from '@expo/ui/swift-ui/modifiers';
import { ObserveErrorBoundary } from 'expo-observe';

import { palette } from '@/constants/remember-theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Bomb, SEVERITIES, type LabAction, type Severity, useObserveLab } from '@/hooks/use-observe-lab';

function useSecondary() {
  return palette(useColorScheme() === 'dark' ? 'dark' : 'light').label2;
}

function LabButton({ title, hint, onPress }: LabAction) {
  const secondary = useSecondary();
  return (
    <Button onPress={onPress}>
      <VStack alignment="leading" spacing={2}>
        <Text>{title}</Text>
        <Text modifiers={[foregroundStyle(secondary), font({ size: 13 })]}>{hint}</Text>
      </VStack>
    </Button>
  );
}

export default function ObserveLabScreen() {
  const {
    log,
    note,
    boundaryArmed,
    setBoundaryArmed,
    unguardedArmed,
    setUnguardedArmed,
    eventName,
    setEventName,
    setEventBody,
    severity,
    setSeverity,
    actions,
    utilities,
    logCustomEvent,
  } = useObserveLab();
  const secondary = useSecondary();
  const nameText = useNativeState(eventName);
  const bodyText = useNativeState('');

  return (
    <Host style={{ flex: 1 }}>
      <Form>
        <Section
          title="Render errors"
          footer={<Text>Every button exercises one expo-observe API. Recent actions show at the bottom.</Text>}
        >
          <ObserveErrorBoundary
            fallback={({ error, resetError }) => (
              <>
                <Text modifiers={[foregroundStyle('red')]}>
                  {`ObserveErrorBoundary caught: ${error instanceof Error ? error.message : String(error)}`}
                </Text>
                <LabButton
                  title="Reset boundary"
                  hint="resetError() re-renders the subtree"
                  onPress={() => {
                    setBoundaryArmed(false);
                    resetError();
                    note('error boundary reset');
                  }}
                />
              </>
            )}
          >
            <Bomb armed={boundaryArmed} label="inside ObserveErrorBoundary" />
            <LabButton
              title="Throw render error (in boundary)"
              hint="recorded as a non-fatal exception with component stack"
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
            onPress={() => {
              note('arming bomb outside boundary');
              setUnguardedArmed(true);
            }}
          />
        </Section>

        <Section title="Exceptions and reports">
          {actions.map((a) => (
            <LabButton key={a.title} {...a} />
          ))}
        </Section>

        <Section title="Custom event">
          <TextField
            text={nameText}
            placeholder="event.name"
            onTextChange={setEventName}
            modifiers={[textInputAutocapitalization('never'), autocorrectionDisabled()]}
          />
          <TextField text={bodyText} placeholder="Optional body text" onTextChange={setEventBody} />
          <Picker
            selection={severity}
            onSelectionChange={(s: Severity) => setSeverity(s)}
            modifiers={[pickerStyle('segmented')]}
          >
            {SEVERITIES.map((s) => (
              <Text key={s} modifiers={[tag(s)]}>
                {s}
              </Text>
            ))}
          </Picker>
          <LabButton
            title="Log custom event"
            hint="attributes: string, number, boolean, array, nested object"
            onPress={logCustomEvent}
          />
        </Section>

        <Section title="Utilities">
          {utilities.map((a) => (
            <LabButton key={a.title} {...a} />
          ))}
        </Section>

        <Section title="Recent actions">
          {log.length === 0 ? (
            <Text modifiers={[foregroundStyle(secondary)]}>Nothing yet.</Text>
          ) : (
            log.map((line, i) => (
              <Text
                key={i}
                modifiers={[foregroundStyle(secondary), font({ size: 12, design: 'monospaced' })]}
              >
                {line}
              </Text>
            ))
          )}
        </Section>
      </Form>
    </Host>
  );
}
