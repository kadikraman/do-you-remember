import { Platform } from 'react-native';

import { brand, colors as remember } from '@/constants/remember-theme';

export const Colors = {
  light: {
    text: remember.light.label,
    background: remember.light.bg,
    card: remember.light.surface,
    border: remember.light.separator,
    tint: brand.navy,
    tintDark: brand.navy,
    icon: remember.light.label2,
    correct: '#027830',
    incorrect: remember.light.miss,
    tabIconDefault: remember.light.label2,
    tabIconSelected: brand.navy,
  },
  dark: {
    text: remember.dark.label,
    background: remember.dark.bg,
    card: remember.dark.surface,
    border: remember.dark.separator,
    tint: remember.dark.tileBack,
    tintDark: remember.dark.tileBack,
    icon: remember.dark.label2,
    correct: '#8CE29B',
    incorrect: remember.dark.miss,
    tabIconDefault: remember.dark.label2,
    tabIconSelected: brand.lime,
  },
};

const MONO_FAMILIES = {
  extraBold: 'JetBrainsMonoNL-ExtraBold',
  bold: 'JetBrainsMonoNL-Bold',
} as const;

// The bundled JetBrains Mono NL files. Web gets a monospace fallback until they load.
export const MonoFonts = {
  extraBold: Platform.OS === 'web' ? `${MONO_FAMILIES.extraBold}, monospace` : MONO_FAMILIES.extraBold,
  bold: Platform.OS === 'web' ? `${MONO_FAMILIES.bold}, monospace` : MONO_FAMILIES.bold,
};

export const MONO_FONT_FILES = {
  [MONO_FAMILIES.extraBold]: require('@/assets/fonts/JetBrainsMonoNL-ExtraBold.ttf'),
  [MONO_FAMILIES.bold]: require('@/assets/fonts/JetBrainsMonoNL-Bold.ttf'),
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
