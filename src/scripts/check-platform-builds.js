// Checks the web/native split (docs/platform-split). Run it after `build`.
//
// 1. dist/web must not load React Native: no file in it (.js, .cjs, .d.ts,
//    .d.cts) may import or require react-native or react-native-web.
// 2. Platform pairs must be complete: foo.web.tsx needs foo.native.tsx and no
//    foo.tsx next to them. A missing variant would otherwise fall back to the
//    other platform's file without any error.
//
// While components move, two flags soften it:
//   --allow-react-native  count the dist/web files that still load React Native, don't fail on them
//   --report              print everything, never fail (Phase 0, before the base files are renamed)
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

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
for (const file of walk('.', new Set(['node_modules', 'dist', 'coverage', 'scripts', 'test', '.turbo']))) {
  const path = posix(relative('.', file))
  if (/\.(test|d)\.tsx?$/.test(path) || /\.config\.ts$/.test(path)) continue
  const match = path.match(PLATFORM_FILE)
  if (!match) continue
  const [, base, suffix = ''] = match
  if (!variants.has(base)) variants.set(base, new Set())
  variants.get(base).add(suffix)
}

const pairProblems = []
for (const [base, found] of [...variants].sort()) {
  const web = found.has('.web')
  const native = found.has('.native')
  const hasBase = found.has('')
  if (web && !native && hasBase) pairProblems.push(`${base}: base file next to .web, rename it to .native`)
  else if (web !== native) pairProblems.push(`${base}: ${web ? '.web' : '.native'} without a ${web ? '.native' : '.web'} variant`)
  else if (web && native && hasBase) pairProblems.push(`${base}: base file next to .web and .native, remove it`)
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
  console.error(`\nIncomplete platform pairs (${pairProblems.length}):\n${pairProblems.map((problem) => `  ${problem}`).join('\n')}`)
}

const failed = (reactNativeCount > 0 && !allowReactNative) || pairProblems.length > 0
if (failed && !report) process.exit(1)
if (failed) console.log('\n--report: not failing.')
else console.log('check-platform-builds: ok')
