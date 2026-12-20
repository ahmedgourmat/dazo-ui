import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The same setup a web app uses: none. The library's web build (dist/web)
// comes through its package exports and needs no react-native alias.
export default defineConfig({
  plugins: [react()],
})
