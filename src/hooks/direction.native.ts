import { I18nManager } from 'react-native'

/** Whether the app lays out right to left (the same for every view on iOS and Android). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- same signature as the web version
export const isRightToLeft = (node?: unknown): boolean => I18nManager.isRTL
