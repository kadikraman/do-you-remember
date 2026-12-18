import { Observe, useObserve } from 'expo-observe';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { setBaseGlobalAttributes } from '@/lib/observe';
import NativeCrash from '@/modules/native-crash/src/NativeCrashModule';

export const SEVERITIES = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'] as const;
export type Severity = (typeof SEVERITIES)[number];

class QuizDataCorruptedError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'QuizDataCorruptedError';
  }
}

// Three frames deep, so the recorded stack has some shape to inspect.
function loadQuizData(): never {
  throw new QuizDataCorruptedError('Quiz data checksum mismatch', {
    cause: new Error('underlying storage read failed'),
  });
}
function parseQuizData(): never {
  loadQuizData();
}
function deepThrow(): never {
  parseQuizData();
}

// Throws during render while `armed` is true.
export function Bomb({ armed, label }: { armed: boolean; label: string }) {
  if (armed) {
    throw new Error(`Render error: ${label}`);
  }
  return null;
}

export type LabAction = { title: string; hint: string; onPress: () => void };

export function useObserveLab() {
  const { markInteractive } = useObserve();

  const [boundaryArmed, setBoundaryArmed] = useState(false);
  const [unguardedArmed, setUnguardedArmed] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const [eventName, setEventName] = useState('lab.custom');
  const [eventBody, setEventBody] = useState('');
  const [severity, setSeverity] = useState<Severity>('info');

  useEffect(() => {
    markInteractive();
  }, [markInteractive]);

  const note = (message: string) => {
    const time = new Date().toISOString().slice(11, 19);
    setLog((prev) => [`${time}  ${message}`, ...prev].slice(0, 10));
  };

  const actions: LabAction[] = [
    {
      title: 'Uncaught exception',
      hint: 'throw inside setTimeout; hits the global handler',
      onPress: () => {
        note('throwing in setTimeout');
        setTimeout(() => {
          throw new Error('Uncaught exception from Observe Lab (setTimeout)');
        }, 50);
      },
    },
    {
      title: 'Native crash',
      hint:
        Platform.OS === 'android'
          ? 'uncaught Kotlin exception; reported on next launch'
          : 'Swift fatalError; MetricKit reports it on next launch',
      onPress: () => {
        const nativeCrash = NativeCrash;
        if (!nativeCrash) {
          note('NativeCrash module not available on this platform');
          return;
        }
        note('crashing natively…');
        setTimeout(() => nativeCrash.crash('button pressed in Observe Lab'), 300);
      },
    },
    {
      title: 'Unhandled promise rejection',
      hint: 'rejected promise with no catch handler',
      onPress: () => {
        note('rejecting promise without a catch');
        void Promise.reject(new Error('Unhandled rejection from Observe Lab'));
      },
    },
    {
      title: 'reportError(Error)',
      hint: 'caught error, reported as non-fatal',
      onPress: () => {
        try {
          throw new Error('Handled error from Observe Lab');
        } catch (e) {
          Observe.reportError(e);
          note('reportError(Error) sent');
        }
      },
    },
    {
      title: 'reportError(custom error, deep stack)',
      hint: 'custom class, cause chain, 3 stack frames',
      onPress: () => {
        try {
          deepThrow();
        } catch (e) {
          Observe.reportError(e);
          note('reportError(QuizDataCorruptedError) sent');
        }
      },
    },
    {
      title: 'reportError(string)',
      hint: 'non-Error value, tests normalization',
      onPress: () => {
        Observe.reportError('a plain string reported as an error');
        note('reportError(string) sent');
      },
    },
    {
      title: 'reportError(object)',
      hint: 'non-Error value, tests normalization',
      onPress: () => {
        Observe.reportError({ code: 'E_LAB', detail: 'plain object error' });
        note('reportError(object) sent');
      },
    },
    {
      title: "logEvent severity 'error'",
      hint: 'error-level event, not an exception',
      onPress: () => {
        Observe.logEvent('lab.error_event', {
          severity: 'error',
          body: 'An error-severity user-defined event.',
          attributes: { source: 'observe-lab' },
        });
        note("logEvent severity 'error' sent");
      },
    },
    {
      title: "logEvent severity 'fatal'",
      hint: 'fatal-level event, not an exception',
      onPress: () => {
        Observe.logEvent('lab.fatal_event', {
          severity: 'fatal',
          body: 'A fatal-severity user-defined event.',
          attributes: { source: 'observe-lab' },
        });
        note("logEvent severity 'fatal' sent");
      },
    },
  ];

  const utilities: LabAction[] = [
    {
      title: 'Fire network requests',
      hint: 'GET 200, GET 500, POST, and a host that does not resolve',
      onPress: () => {
        const requests: { label: string; run: () => Promise<Response> }[] = [
          { label: 'GET 200', run: () => fetch('https://httpbin.org/get') },
          { label: 'GET 500', run: () => fetch('https://httpbin.org/status/500') },
          {
            label: 'POST',
            run: () =>
              fetch('https://httpbin.org/post', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ lab: true }),
              }),
          },
          { label: 'bad host', run: () => fetch('https://does-not-exist.invalid/') },
        ];
        for (const { label, run } of requests) {
          run()
            .then((response) => note(`${label} → ${response.status}`))
            .catch((e) => note(`${label} failed: ${String(e)}`));
        }
        note('4 requests fired; flush to export the spans');
      },
    },
    {
      title: 'Flush events now',
      hint: 'Observe.dispatchEvents()',
      onPress: () => {
        note('dispatching…');
        Observe.dispatchEvents()
          .then(() => note('dispatchEvents resolved'))
          .catch((e) => note(`dispatchEvents failed: ${String(e)}`));
      },
    },
    {
      title: 'Add global attribute',
      hint: "merges { labSession: '<timestamp>' } into all metrics",
      onPress: () => {
        const labSession = new Date().toISOString();
        Observe.setGlobalAttributes({ labSession });
        note(`global attribute labSession=${labSession}`);
      },
    },
    {
      title: 'Clear global attributes',
      hint: 'clears all, then re-applies the base set',
      onPress: () => {
        Observe.setGlobalAttributes(null);
        setBaseGlobalAttributes();
        note('global attributes reset to base');
      },
    },
    {
      title: 'Rapid fire 20 events',
      hint: 'lab.rapid_fire with an index attribute',
      onPress: () => {
        for (let i = 0; i < 20; i++) {
          Observe.logEvent('lab.rapid_fire', { attributes: { index: i } });
        }
        note('20 lab.rapid_fire events logged');
      },
    },
  ];

  const logCustomEvent = () => {
    Observe.logEvent(eventName, {
      severity,
      body: eventBody.length > 0 ? eventBody : undefined,
      attributes: {
        source: 'observe-lab',
        count: log.length,
        fromForm: true,
        tags: ['manual', severity],
        nested: { screen: 'observe-lab', platform: 'react-native' },
      },
    });
    note(`logEvent ${eventName} (${severity}) sent`);
  };

  return {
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
  };
}
