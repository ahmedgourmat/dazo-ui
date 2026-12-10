// The smallest real dazo-ui app: a ThemeProvider and one Button.
import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, ThemeProvider } from '../../dist/web/index.js'

createRoot(document.getElementById('root')).render(h(ThemeProvider, null, h(Button, { label: 'Save' })))
