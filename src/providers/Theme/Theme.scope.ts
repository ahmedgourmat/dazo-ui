'use client'

import { createContext, type Context } from 'react'

/**
 * Web: the id of the nearest ThemeProvider's CSS variables (its
 * `data-dz-theme`), or null outside one. Portals render elsewhere in the
 * page, so they wrap their content in the same scope to keep its theme.
 */
export const ThemeScopeContext: Context<string | null> = createContext<string | null>(null)
