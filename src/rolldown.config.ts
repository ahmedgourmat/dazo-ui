import { defineConfig, type RolldownOptions } from 'rolldown'
import { dts } from 'rolldown-plugin-dts'
import pkg from './package.json' with { type: 'json' }

// Never bundle peer dependencies (or their subpaths, e.g. react/jsx-runtime).
const deps = Object.keys(pkg.peerDependencies ?? {})
const external = (id: string): boolean =>
  deps.some((dep) => id === dep || id.startsWith(`${dep}/`))

// Each platform build tries its own files first:
//   import './systemFont'  →  native build: systemFont.native.ts → systemFont.ts
//                          →  web build:    systemFont.web.ts    → systemFont.ts
const extensions = {
  native: ['.native.tsx', '.native.ts', '.tsx', '.ts'],
  web: ['.web.tsx', '.web.ts', '.tsx', '.ts'],
} as const

type Platform = keyof typeof extensions
type Format = 'es' | 'cjs'

// dazo-ui/server and dazo-ui/next are web subpaths (deprecated no-ops since 3.0,
// kept so apps that import them still build), so the native builds leave them out.
// dazo-ui/navigation (React Navigation themes) is for every platform.
const inputs = {
  native: { index: 'index.ts', 'navigation/index': 'navigation/index.ts' },
  web: {
    index: 'index.ts',
    'navigation/index': 'navigation/index.ts',
    'server/index': 'server/index.tsx',
    'server/next': 'server/next.tsx',
  },
} as const

const build = (platform: Platform, format: Format, types = false): RolldownOptions => ({
  input: { ...inputs[platform] },
  platform: 'neutral',
  external,
  // Components, providers and the modules that create a React context start
  // with 'use client', so React Server Components (Next.js App Router) can
  // import dazo-ui: those modules run on the client side of the tree.
  // preserveModules keeps every directive in its own output file; Rolldown
  // still warns that bundling could drop one, which can't happen here.
  onLog(level, log, handler) {
    if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.message.includes('use client')) return
    handler(level, log)
  },
  resolve: { extensions: [...extensions[platform]] },
  transform: { jsx: 'react-jsx' },
  // .d.ts files are generated once, by Oxc (isolatedDeclarations is on in tsconfig.json).
  // Types are identical on every platform, so only the web ESM build emits them.
  plugins: types ? [dts({ generator: 'oxc' })] : [],
  output: {
    dir: `dist/${platform}`,
    format,
    preserveModules: true, // one output file per source file → tree-shakeable
    preserveModulesRoot: '.',
    entryFileNames: format === 'es' ? '[name].js' : '[name].cjs',
    sourcemap: true,
  },
})

export default defineConfig([
  build('web', 'es', true),
  build('web', 'cjs'),
  build('native', 'es'),
  build('native', 'cjs'),
])
