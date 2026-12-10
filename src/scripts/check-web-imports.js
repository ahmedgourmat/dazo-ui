// Fails when the web build loads React Native APIs that are heavy on the web.
//
// The size-limit checks leave react-native-web out (apps alias react-native to
// it, size-limit can't), so they can't see this. On the web, react-native-web's
// Animated alone adds about 31 kB (minified, brotli) to an app: the web files
// animate with CSS instead (#105). This reads dist/web, exactly what web apps
// get, and lists every file that still imports one of these APIs.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

/** API → why it doesn't belong in the web build. */
const BANNED = {
  Animated: 'about 31 kB on the web; animate with CSS in a .web.tsx file instead',
}

const root = 'dist/web'
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const problems = []
for (const file of walk(root)) {
  const esm = file.endsWith('.js')
  const cjs = file.endsWith('.cjs')
  if (!esm && !cjs) continue
  const source = readFileSync(file, 'utf8')
  // ESM: import { Animated, View } from "react-native"
  // CJS: let react_native = require("react-native") … react_native.Animated
  const used = esm
    ? [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']react-native["']/g)].flatMap((match) =>
        match[1].split(',').map((name) => name.trim().split(/\s+as\s+/)[0]),
      )
    : [...source.matchAll(/\breact_native\w*\.(\w+)/g)].map((match) => match[1])
  for (const name of new Set(used)) {
    if (BANNED[name]) problems.push(`${relative(root, file)}: ${name} (${BANNED[name]})`)
  }
}

if (problems.length > 0) {
  console.error(`The web build imports APIs it shouldn't:\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`check-web-imports: no ${Object.keys(BANNED).join(', ')} in ${root}`)
