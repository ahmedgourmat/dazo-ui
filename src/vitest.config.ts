import { defineConfig, type ViteUserConfig } from 'vitest/config'

// Tests render the components in jsdom (a simulated browser). They run twice,
// once per platform build:
//   web     resolves *.web.ts(x) first: plain DOM elements and CSS, with no
//           react-native at all, as in a web app
//   native  resolves *.native.ts(x) first, rendered through react-native-web:
//           it checks each component's behaviour (props, callbacks, state),
//           not how iOS or Android draws it
const project = (name: 'web' | 'native'): ViteUserConfig => ({
  resolve: {
    alias: name === 'native' ? [{ find: /^react-native$/, replacement: 'react-native-web' }] : [],
    extensions: [`.${name}.tsx`, `.${name}.ts`, '.tsx', '.ts', '.mjs', '.js', '.json'],
  },
  test: {
    name,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    // foo.web.test.tsx tests a file only the web build has (and .native the other way).
    exclude: ['node_modules/**', 'dist/**', `**/*.${name === 'web' ? 'native' : 'web'}.test.{ts,tsx}`],
    // react-native-web ships ESM without file extensions, so let Vite load it.
    ...(name === 'native' && { server: { deps: { inline: ['react-native-web'] } } }),
  },
})

export default defineConfig({
  test: {
    projects: [project('web'), project('native')],
  },
})
