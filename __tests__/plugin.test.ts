import { describe, expect, it } from '@jest/globals'
import { execFileSync } from 'child_process'
import fs from 'fs'
import { createRequire } from 'module'
import path from 'path'
import { pathToFileURL } from 'url'
import postcss from 'postcss'
import { compile } from 'tailwindcss'
import tailwindcssPostcss from '@tailwindcss/postcss'
import qPlugin from '../src/tailwind-plugin'
import { describeIfBuilt } from './helpers/built'

const requireCjs = createRequire(__filename)
const repoRoot = path.join(__dirname, '..')
const distPlugin = path.join(repoRoot, 'dist/tailwind-plugin.js')

const loadQuantumPlugin = async () => ({
  path: path.join(repoRoot, 'src/tailwind-plugin.ts'),
  base: repoRoot,
  module: qPlugin
})

const baseLayerOf = (css: string) => {
  const marker = '@layer base'
  let out = ''

  for (let i = css.indexOf(marker); i !== -1; i = css.indexOf(marker, i + 1)) {
    const open = css.indexOf('{', i)
    // `@layer theme, base, …;` is a declaration, not a block — skip it.
    if (open === -1 || css.slice(i + marker.length, open).includes(';'))
      continue

    let depth = 0
    for (let j = open; j < css.length; j++) {
      if (css[j] === '{') depth++
      else if (css[j] === '}' && --depth === 0) {
        out += css.slice(open + 1, j)
        i = j
        break
      }
    }
  }

  return out
}

const countReset = (css: string) => css.split('.quantum-reset').length - 1

/**
 * A representative class per theme key the plugin contributes, mapped to the
 * declaration only the Quantum config can produce.
 *
 * The declaration, not the selector, is the assertion that means something.
 * Core Tailwind 4 emits `.stroke-2` unaided through bare-value support, so a
 * selector-only check stays green with `theme.strokeWidth` deleted while every
 * stroke silently loses its unit (`2px` -> `2`). The same trap applies to any
 * candidate core can emit without help.
 */
const CANDIDATES = {
  'bg-brandGreen-100': {
    themeKey: 'colors',
    declaration: 'background-color: #03e5a4'
  },
  'text-primary-80': { themeKey: 'colors', declaration: 'color: #0c3d60' },
  'border-brandGreen-30': {
    themeKey: 'colors',
    declaration: 'border-color: #b2f7e1'
  },
  'shadow-focus': {
    themeKey: 'boxShadow',
    declaration:
      '--tw-shadow: 0px 0px 0px 4px var(--tw-shadow-color, var(--color-focus-ring-halo, #03e5a4))'
  },
  'font-sans': { themeKey: 'fontFamily', declaration: "font-family: 'Inter'," },
  'font-mono': {
    themeKey: 'fontFamily',
    declaration: 'font-family: ui-monospace, SFMono-Regular,'
  },
  'stroke-1': { themeKey: 'strokeWidth', declaration: 'stroke-width: 1px' },
  'stroke-2': { themeKey: 'strokeWidth', declaration: 'stroke-width: 2px' },
  'animate-slideDown': {
    themeKey: 'animation',
    declaration: 'animation: slideDown 300ms cubic-bezier(0.87, 0, 0.13, 1)'
  }
} as const

describe('tailwind plugin supplies the Quantum theme', () => {
  it('emits the configured declaration for every theme key it contributes', async () => {
    const compiler = await compile('@plugin "quantum";\n@tailwind utilities;', {
      base: repoRoot,
      loadModule: loadQuantumPlugin
    })

    // One build call for all candidates: the compiler accumulates across calls.
    const css = compiler.build(Object.keys(CANDIDATES))

    for (const [candidate, { themeKey, declaration }] of Object.entries(
      CANDIDATES
    )) {
      expect(`${themeKey} (${candidate}): ${css.includes(declaration)}`).toBe(
        `${themeKey} (${candidate}): true`
      )
    }
  })

  it('registers the component reset in the base layer', async () => {
    const compiler = await compile('@plugin "quantum";\n@tailwind base;', {
      base: repoRoot,
      loadModule: loadQuantumPlugin
    })

    const css = compiler.build([])

    expect(`base layer resets: ${countReset(baseLayerOf(css)) > 0}`).toBe(
      'base layer resets: true'
    )
  })

  it.each([
    [
      'the plugin',
      () =>
        compile('@plugin "quantum";\n@tailwind utilities;', {
          base: repoRoot,
          loadModule: loadQuantumPlugin
        })
    ],
    [
      'src/quantum.css',
      () =>
        compile(
          `${fs.readFileSync(path.join(repoRoot, 'src/quantum.css'), 'utf8')}\n@tailwind utilities;`,
          { base: repoRoot }
        )
    ]
  ])(
    'resolves the focus-ring utility on the focused element through %s',
    async (_route, build) => {
      const css = (await build()).build(['focus-visible:focus-ring'])
      const rule = css.slice(css.indexOf('.focus-visible\\:focus-ring'))

      expect(rule).toMatch(/^[^{]*:focus-visible \{/)
      expect(rule).toMatch(
        /^[^}]*--tw-shadow:[^;]*var\(--color-focus-ring-halo, #03e5a4\)/
      )
      expect(rule).toMatch(
        /^[^}]*--tw-shadow:[^;]*var\(--color-focus-ring-edge, #000e38\)/
      )
      expect(rule).toMatch(/^[^}]*outline-style: none/)
      expect(css).not.toContain('var(--shadow-focus)')
    }
  )

  it('does not mutate the consumer content config', () => {
    // Tailwind v4 replaced `content` with source detection. The plugin used to
    // push Quantum's own path into `content`, which breaks a v4 compile.
    const seen: unknown[] = []
    qPlugin.handler({
      config: (...args: unknown[]) => {
        seen.push(args)
        return undefined
      },
      // Not optional padding: the handler calls `addBase` and `addUtilities`, and the container
      // cast below would let a missing key through to a runtime TypeError.
      addBase: () => undefined,
      addUtilities: () => undefined
    } as unknown as Parameters<typeof qPlugin.handler>[0])

    expect(seen).toEqual([])
  })
})

/**
 * The bugs this guards against only appear in the *published* artifact: Tailwind
 * loads `dist/tailwind-plugin.js` through its own resolver, and a CJS
 * `exports.default` build fails there while passing every source-level test.
 *
 * `npm run build` runs before `npm test` in CI, so this always runs there. It is
 * skipped for anyone running `npm test` against a clean tree.
 */
const describeBuilt = describeIfBuilt(distPlugin)

const pkg = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')
)

/**
 * A Tailwind candidate that appears nowhere in this repo except this file, used
 * to prove `src/global.css` is not scanning `__tests__/`. Keep it meaningless
 * and keep it here: if it ever becomes a class a component might plausibly use,
 * it stops being a canary. See the scope test at the bottom of this file.
 */
const SCOPE_SENTINEL = 'bg-[#c0ffee]'

describeBuilt('published artifact loads in a real Tailwind build', () => {
  const exported = pkg.exports['./tailwind-plugin']

  it('exposes both an ESM and a CJS entry point', () => {
    expect(exported).toEqual({
      import: {
        types: './dist/esm/tailwind-plugin.d.ts',
        default: './dist/esm/tailwind-plugin.js'
      },
      require: {
        types: './dist/tailwind-plugin.d.ts',
        default: './dist/tailwind-plugin.js'
      }
    })
    for (const condition of [exported.import, exported.require]) {
      expect(fs.existsSync(path.join(repoRoot, condition.types))).toBe(true)
      expect(fs.existsSync(path.join(repoRoot, condition.default))).toBe(true)
    }
  })

  // Tailwind resolves `@plugin` through the `import` condition. A CJS build
  // using `exports.default` fails here with "x is not a function" while passing
  // every source-level test, so this must run against the real ESM artifact.
  it('is loadable via @plugin and emits Quantum utilities', async () => {
    const result = await postcss([tailwindcssPostcss()]).process(
      `@plugin "${exported.import.default}";\n@tailwind base;\n@tailwind utilities;`,
      { from: path.join(repoRoot, 'fixture.test.css') }
    )

    expect(result.css).toContain('.bg-brandGreen-100')
    expect(result.css).toContain('#03e5a4')

    // The base rule has to be asserted here and not only at source level: the
    // source-level suite loads `src/tailwind-plugin.ts` directly, so a plugin
    // published without the `addBase` call would ship green on that alone.
    // This is the artifact a consumer's `@plugin` actually resolves.
    expect(
      `published base layer resets: ${countReset(baseLayerOf(result.css)) > 0}`
    ).toBe('published base layer resets: true')
  })

  it('is importable by the native Node ESM loader', () => {
    const url = pathToFileURL(path.join(repoRoot, exported.import.default)).href
    const loaded = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `const { default: p } = await import(${JSON.stringify(url)}); process.stdout.write(typeof p.handler)`
      ],
      { encoding: 'utf8' }
    )

    expect(loaded).toBe('function')
  })

  // The documented JS-config routes load the CJS build through `require`.
  it('is requireable from CJS and carries the full theme', () => {
    const required = requireCjs(path.join(repoRoot, exported.require.default))
    const plugin = required.default ?? required

    expect(typeof plugin.handler).toBe('function')
    expect(Object.keys(plugin.config.theme).sort()).toEqual([
      'boxShadow',
      'colors',
      'extend',
      'fontFamily',
      'strokeWidth'
    ])
  })

  it('does not bundle Tailwind into the plugin', () => {
    const source = fs.readFileSync(distPlugin, 'utf8')
    expect(source).not.toContain('node_modules/tailwindcss/dist')
  })

  // tsc never bundles dependencies, so the published plugin
  // resolves `tailwindcss/plugin` from the *consumer's* tree. npm hoists, which
  // is why a tarball smoke test passes either way; pnpm and Yarn PnP do not, and
  // the plugin dies there with "Cannot find module 'tailwindcss/defaultTheme'"
  // unless the dependency is declared.
  it('declares the externalised Tailwind as a peer dependency', () => {
    expect(pkg.peerDependencies.tailwindcss).toBeDefined()
    // Optional: the Tailwind-free `dist/global.css` route needs no Tailwind.
    expect(pkg.peerDependenciesMeta.tailwindcss.optional).toBe(true)
  })
})

/**
 * `src/global.css` is compiled by `npm run build` to `dist/global.css` — the
 * stylesheet the README's Tailwind-free route imports.
 *
 * It gets its theme from the native `@theme` block in `src/quantum.css`, which
 * it `@import`s. Drop that import and the file still compiles to preflight plus
 * the default theme, with every Quantum token silently gone — it is not empty
 * and it does not error, so neither `npm run build` nor a file-exists check
 * notices.
 */
describeBuilt('published global.css carries the Quantum theme', () => {
  const globalCss = () =>
    fs.readFileSync(path.join(repoRoot, 'dist/global.css'), 'utf8')

  /**
   * One declaration per theme key, as it appears in the *built* stylesheet.
   *
   * Separate from `CANDIDATES` above on purpose, and not interchangeable with
   * it: the plugin hands consumers a JS theme and Tailwind inlines those values
   * into the utilities, while `@theme` emits them as custom properties the
   * utilities then reference. So the same colour is `background-color: #03e5a4`
   * on the plugin route and `--color-focus-ring-halo:#03e5a4` here, minified.
   * Only colours something references are emitted, so this is a token the
   * focus ring reads rather than a palette colour.
   *
   * `boxShadow` is the exception that is inlined: Tailwind has to rewrite the
   * colour slot to pick up `--tw-shadow-color`, so it cannot hand the whole
   * value over as a variable. The colour inside it still reads its token.
   *
   * Each of these is absent when the `@import './quantum.css'` is removed from
   * src/global.css.
   */
  const THEME_DECLARATIONS = {
    colors: '--color-focus-ring-halo:#03e5a4',
    boxShadow:
      '--tw-shadow:0px 0px 0px 4px var(--tw-shadow-color,var(--color-focus-ring-halo,#03e5a4))',
    fontFamily: '--font-sans:"Inter",',
    strokeWidth: '--stroke-width-1:1px',
    animation: '--animate-slideDown:slideDown .3s cubic-bezier(.87, 0, .13, 1)'
  } as const

  it('emits the configured declaration for every theme key', () => {
    const css = globalCss()

    for (const [themeKey, declaration] of Object.entries(THEME_DECLARATIONS)) {
      expect(`${themeKey}: ${css.includes(declaration)}`).toBe(
        `${themeKey}: true`
      )
    }
  })

  /**
   * The point of the CSS-first migration: a consumer can restyle the library by
   * redeclaring a custom property, because the utilities read the theme through
   * `var()` rather than having the value baked in.
   *
   * Declaring the variable is not enough on its own — a `@theme` block whose
   * namespace Tailwind does not recognise emits the custom property and no
   * utility ever reads it, which the `THEME_DECLARATIONS` check above would not
   * catch. `--stroke-width-*` is the one most at risk: v4 resolves `stroke-2`
   * from a bare value when no theme key matches, so the utility exists either
   * way and only the unit gives it away.
   */
  it('resolves those utilities through the custom properties', () => {
    const css = globalCss()

    const REFERENCES = {
      colors: 'border-color:var(--color-card-selected)',
      strokeWidth: 'stroke-width:var(--stroke-width-1)',
      animation: 'animation:var(--animate-slideDown)',
      fontFamily: 'font-family:var(--font-sans)'
    } as const

    for (const [themeKey, reference] of Object.entries(REFERENCES)) {
      expect(`${themeKey}: ${css.includes(reference)}`).toBe(
        `${themeKey}: true`
      )
    }
  })

  /**
   * `colors`, `boxShadow`, `fontFamily` and `strokeWidth` sat outside `extend`
   * in the old JS config, so they *replaced* Tailwind's defaults. `@theme`
   * merges instead, and `src/quantum.css` reproduces the old behaviour with a
   * `--<namespace>-*: initial` reset before each group.
   *
   * Drop one and there is no error — the default palette simply reappears.
   * Measured: without the resets this file grew by 322 bytes, gained
   * `--color-gray-800`, and emitted a `.text-gray-800` utility
   * for a misspelt class Accordion then had (our palette is `grey`), which
   * resolved to nothing with them; `palette-classes.test.ts` now keeps such
   * classes out of `src/`. `oklch` is the tell: every Quantum colour is a hex
   * literal and every default v4 colour is `oklch()`, so one cannot be mistaken
   * for the other.
   */
  it('reproduces the old replace semantics, so no default theme leaks in', () => {
    const css = globalCss()

    expect(`default colours: ${css.includes('oklch(')}`).toBe(
      'default colours: false'
    )
    expect(css).not.toContain('.text-gray-800')
  })

  it('drives the dark theme from data-theme alone, not a class or the OS', () => {
    const css = globalCss()

    expect(css).toMatch(
      /\[data-theme=["']?dark["']?\]\s*\{[^}]*color-scheme:\s*dark/
    )
    expect(css).not.toMatch(/(^|[^\w-])\.(dark|light)[\s,{:]/)
    expect(css).not.toMatch(/prefers-color-scheme:\s*dark/)
  })

  /**
   * `src/global.css` uses `source(none)` plus an explicit `@source '../src'`, so
   * `src/` is the exhaustive source list as it was under v3's `content`.
   *
   * Without that, v4's automatic source detection scans the whole repo and the
   * published stylesheet picks up classes from `stories/` and from this very
   * file — `.text-primary-80` and `.stroke-2` shipped to consumers that way.
   *
   * The canary is a sentinel that exists nowhere else in the repo rather than a
   * real utility. Probing with a real one would be self-defeating: it only works
   * while no component happens to use it, so the day someone writes
   * `text-primary-80` in `src/` the assertion has to be deleted and the
   * regression it guards goes unnoticed. The arbitrary colour can never be
   * legitimately used, and the first assertion keeps the second from quietly
   * becoming vacuous if the sentinel is ever edited out.
   */
  it('scans only src/, so stories and tests cannot reach consumers', () => {
    expect(fs.readFileSync(__filename, 'utf8')).toContain(SCOPE_SENTINEL)

    // Matches the emitted value, so a variant form (`hover:bg-[#c0ffee]`) is
    // caught too — its selector would not contain the bare candidate.
    expect(globalCss()).not.toContain('c0ffee')
  })

  /**
   * The other half of the base-layer check in the plugin suite above, and a
   * genuinely separate route: that one covers consumers who load the plugin,
   * this one covers the consumer who imports this stylesheet instead and never
   * touches the plugin. They arrive by different paths — `addBase` there, the
   * `@layer base` block of src/quantum.css here — so removing either
   * registration leaves the other test green.
   */
  it('carries the component reset for the Tailwind-free route', () => {
    const inBaseLayer = countReset(baseLayerOf(globalCss())) > 0

    expect(`resets in @layer base: ${inBaseLayer}`).toBe(
      'resets in @layer base: true'
    )
  })

  it('layers the reset below utilities, so component utilities still win', () => {
    const css = globalCss()

    expect(
      `unlayered resets: ${countReset(css) - countReset(baseLayerOf(css))}`
    ).toBe('unlayered resets: 0')

    const order = [
      ...new Set(
        [...css.matchAll(/@layer ([^;{]+)[;{]/g)].flatMap(([, names]) =>
          names.split(',').map(name => name.trim())
        )
      )
    ]

    expect(order.indexOf('base')).toBeGreaterThan(-1)
    expect(order.indexOf('base')).toBeLessThan(order.indexOf('utilities'))
  })

  it('is resolvable through the exports map', () => {
    expect(pkg.exports['./global.css']).toBe('./dist/global.css')
  })
})
