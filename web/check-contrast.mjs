// Checks every .surface--* block in base.css against the palette in tokens.css.
// Run: node check-contrast.mjs
// Exits with code 1 if a surface does not reach the level it declares.
// No dependencies.

import { readFileSync } from 'node:fs'

const tokens = readFileSync(new URL('./src/styles/tokens.css', import.meta.url), 'utf8')
const base = readFileSync(new URL('./src/styles/base.css', import.meta.url), 'utf8')

// --name: #hex;
const colours = {}
for (const [, name, hex] of tokens.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  colours[name] = hex
}

const channel = (v) => {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Body text: AA = 4.5, AAA = 7. Large text (24px+): AA = 3, AAA = 4.5.
const needed = { AA: 4.5, AAA: 7 }
let failed = false

console.log('surface'.padEnd(14), 'ratio'.padStart(6), ' declared  body  large')
for (const [, name, body] of base.matchAll(/\.surface--([\w-]+)\s*\{([^}]*)\}/g)) {
  const ref = (prop) => {
    const m = body.match(new RegExp(`--${prop}:\\s*var\\(--([\\w-]+)\\)`))
    return m && colours[m[1]]
  }
  const level = body.match(/--surface-level:\s*(AAA|AA)/)?.[1]
  const bg = ref('surface-bg')
  const fg = ref('surface-fg')
  if (!bg || !fg || !level) {
    console.log(name.padEnd(14), 'could not read bg, fg or level')
    failed = true
    continue
  }
  const r = ratio(bg, fg)
  const bodyLevel = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'FAIL'
  const largeLevel = r >= 4.5 ? 'AAA' : r >= 3 ? 'AA' : 'FAIL'
  const ok = r >= needed[level]
  if (!ok) failed = true
  console.log(
    name.padEnd(14),
    r.toFixed(2).padStart(6),
    ' ',
    level.padEnd(8),
    bodyLevel.padEnd(5),
    largeLevel.padEnd(5),
    ok ? '' : '<-- below declared level',
  )
}

process.exit(failed ? 1 : 0)
