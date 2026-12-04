import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export type Appearance = 'system' | 'light' | 'dark'

const AppearanceContext = createContext<{ appearance: Appearance; setAppearance: (value: Appearance) => void } | null>(null)

/** The app's light/dark choice, read by the root ThemeProvider and set on the Settings screen. */
export function AppearanceProvider({ children }: { children: (appearance: Appearance) => ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>('system')
  const value = useMemo(() => ({ appearance, setAppearance }), [appearance])
  return <AppearanceContext.Provider value={value}>{children(appearance)}</AppearanceContext.Provider>
}

export function useAppearance() {
  const context = useContext(AppearanceContext)
  if (!context) throw new Error('useAppearance must be inside AppearanceProvider')
  return context
}
