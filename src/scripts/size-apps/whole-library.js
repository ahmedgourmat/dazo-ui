// An app that loads every dazo-ui export (kept alive on globalThis) inside a ThemeProvider.
import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import * as dazo from '../../dist/web/index.js'

globalThis.dazo = dazo
createRoot(document.getElementById('root')).render(h(dazo.ThemeProvider, null, h(dazo.Button, { label: 'Save' })))
