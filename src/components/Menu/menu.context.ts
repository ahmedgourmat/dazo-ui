'use client'

import { createContext, useContext, type Context } from 'react'

export type MenuState = { close: () => void }

export const MenuContext: Context<MenuState | null> = createContext<MenuState | null>(null)

export const useMenu = (component: string): MenuState => {
  const menu = useContext(MenuContext)
  if (!menu) throw new Error(`dazo-ui: <${component}> must be inside a <Menu>.`)
  return menu
}
