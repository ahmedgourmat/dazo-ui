// Checks the web/native split (docs/platform-split). Run it after `build`.
//
// 1. dist/web must not load React Native: no file in it (.js, .cjs, .d.ts,
//    .d.cts) may import or require react-native or react-native-web.
// 2. No base file next to a variant: with foo.tsx and foo.web.tsx, the native
//    build would fall back to foo.tsx without any error.
// 3. A file that exists for one platform only (foo.native.ts, a helper only the
//    native files use) may be imported only by files of that platform. Imported
//    from a shared file, the other build could not resolve it.
//
// While components move, two flags soften it:
//   --allow-react-native  count the dist/web files that still load React Native, don't fail on them
//   --report              print everything, never fail (Phase 0, before the base files are renamed)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, normalize, relative } from 'node:path'

const args = new Set(process.argv.slice(2))
const report = args.has('--report')
const allowReactNative = report || args.has('--allow-react-native')

const walk = (dir, skip = new Set()) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skip.has(entry.name)) return []
    const path = join(dir, entry.name)
    return entry.isDirectory() ? walk(path, skip) : [path]
  })
const posix = (path) => path.split('\\').join('/')

// ─── 1. dist/web ─────────────────────────────────────────────

const dist = 'dist/web'
if (!existsSync(dist)) {
  console.error(`check-platform-builds: ${dist} is missing, run the build first.`)
  process.exit(1)
}

// import … from "x", import "x", import("x"), export … from "x", require("x"); with or without a subpath.
const LOADS_REACT_NATIVE = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["'](react-native(?:-web)?)(?:\/[^"']*)?["']/g
const KINDS = { '.d.cts': 'd.cts', '.d.ts': 'd.ts', '.cjs': 'cjs', '.js': 'js' }
const kindOf = (file) => Object.entries(KINDS).find(([ending]) => file.endsWith(ending))?.[1]

const loading = { js: [], cjs: [], 'd.ts': [], 'd.cts': [] }
for (const file of walk(dist)) {
  const kind = kindOf(file)
  if (!kind) continue
  const names = new Set([...readFileSync(file, 'utf8').matchAll(LOADS_REACT_NATIVE)].map((match) => match[1]))
  if (names.size > 0) loading[kind].push(`${posix(relative(dist, file))} (${[...names].join(', ')})`)
}
const reactNativeCount = Object.values(loading).reduce((sum, files) => sum + files.length, 0)

// ─── 2. pairs in the source ──────────────────────────────────

const PLATFORM_FILE = /^(.*?)(\.web|\.native)?\.tsx?$/
const variants = new Map() // "components/Button/button" → Set of '', '.web', '.native'
const sources = []
for (const file of walk('.', new Set(['node_modules', 'dist', 'coverage', 'scripts', 'test', '.turbo']))) {
  const path = posix(relative('.', file))
  if (/\.(test|d)\.tsx?$/.test(path) || /\.config\.ts$/.test(path)) continue
  const match = path.match(PLATFORM_FILE)
  if (!match) continue
  const [, base, suffix = ''] = match
  if (!variants.has(base)) variants.set(base, new Set())
  variants.get(base).add(suffix)
  sources.push({ path, dir: posix(dirname(path)), suffix })
}

const pairProblems = []
for (const [base, found] of [...variants].sort()) {
  const web = found.has('.web')
  const native = found.has('.native')
  const hasBase = found.has('')
  if (web && !native && hasBase) pairProblems.push(`${base}: base file next to .web, rename it to .native`)
  else if (native && !web && hasBase) pairProblems.push(`${base}: base file next to .native, rename it to .web`)
  else if (web && native && hasBase) pairProblems.push(`${base}: base file next to .web and .native, remove it`)
}

// Files that exist for one platform only, keyed by base: "components/Button/button.hooks" → '.native'.
const singlePlatform = new Map()
for (const [base, found] of variants) {
  if (found.size === 1 && !found.has('')) singlePlatform.set(base, [...found][0])
}

// import … from './x', export … from './x', import('./x'): relative paths only.
const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']*)["']/g
for (const { path, dir, suffix } of sources) {
  for (const [, specifier] of readFileSync(path, 'utf8').matchAll(RELATIVE_IMPORT)) {
    const target = posix(normalize(join(dir, specifier)))
    const base = [target, `${target}/index`].find((candidate) => singlePlatform.has(candidate))
    if (base === undefined) continue
    const only = singlePlatform.get(base)
    if (suffix !== only) pairProblems.push(`${path} imports ${specifier}, which exists only as ${only}`)
  }
}

// ─── report ──────────────────────────────────────────────────

const modules = walk(dist).filter((file) => file.endsWith('.js')).length
const counts = Object.entries(loading).map(([kind, files]) => `${files.length} .${kind}`).join(', ')
console.log(`check-platform-builds: ${loading.js.length} of ${modules} web modules load React Native (${counts}).`)
if (reactNativeCount > 0 && !allowReactNative) {
  console.error(`\n${dist} must not load react-native or react-native-web:`)
  for (const file of [...loading.js, ...loading['d.ts']]) console.error(`  ${file}`)
  console.error('  (the .cjs and .d.cts twins of these files too)')
}
if (pairProblems.length > 0) {
  console.error(`\nPlatform file problems (${pairProblems.length}):\n${pairProblems.map((problem) => `  ${problem}`).join('\n')}`)
}

const failed = (reactNativeCount > 0 && !allowReactNative) || pairProblems.length > 0
if (failed && !report) process.exit(1)
if (failed) console.log('\n--report: not failing.')
else console.log('check-platform-builds: ok')
