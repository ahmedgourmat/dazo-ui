import { Platform } from 'react-native'

const STACK = 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'

// The system font, as React Navigation's own default themes name it, for themes that don't set one.
export const systemFont: { regular: string; medium: string; bold: string } =
  Platform.select({
    ios: { regular: 'System', medium: 'System', bold: 'System' },
    android: { regular: 'sans-serif', medium: 'sans-serif-medium', bold: 'sans-serif' },
    default: { regular: STACK, medium: STACK, bold: STACK },
  })
