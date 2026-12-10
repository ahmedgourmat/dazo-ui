// The floor: an app that renders one plain button with React and nothing else.
import { createElement as h } from 'react'
import { createRoot } from 'react-dom/client'

createRoot(document.getElementById('root')).render(h('button', { type: 'button' }, 'Save'))
