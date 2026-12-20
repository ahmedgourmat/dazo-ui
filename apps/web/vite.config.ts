import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// dazo-ui's web build needs no react-native alias.
export default defineConfig({
  plugins: [react()],
})
