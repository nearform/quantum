/**
 * @jest-environment jsdom
 */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest
} from '@jest/globals'
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'

import {
  createThemeInitScript,
  setTheme,
  themeInitScript
} from '../src/theme-init'
import * as entryPoint from '../src/index'
import { describeIfBuilt } from './helpers/built'

const html = document.documentElement
const repoRoot = path.join(__dirname, '..')

const withSystemDark = (matches: boolean | null) => {
  if (matches === null) {
    // @ts-expect-error jsdom has none; this removes the one a test installed
    delete window.matchMedia
    return
  }
  window.matchMedia = ((query: string) => ({
    matches: query === '(prefers-color-scheme: dark)' && matches
  })) as unknown as typeof window.matchMedia
}

const runScript = () => new Function(themeInitScript)()

beforeEach(() => {
  html.classList.remove('dark', 'light')
  html.removeAttribute('data-theme')
  localStorage.clear()
})

afterEach(() => withSystemDark(null))

describe('themeInitScript', () => {
  it('opens dark when dark was chosen, whatever the system prefers', () => {
    localStorage.setItem('theme', 'dark')
    withSystemDark(false)
    runScript()
    expect(html.dataset.theme).toBe('dark')
  })

  it('opens light when light was chosen, whatever the system prefers', () => {
    localStorage.setItem('theme', 'light')
    withSystemDark(true)
    runScript()
    expect(html.dataset.theme).toBe('light')
  })

  it.each(['ocean', 'system'])(
    'follows the system when the stored %p is not a theme it knows',
    stored => {
      localStorage.setItem('theme', stored)
      withSystemDark(true)
      runScript()
      expect(html.dataset.theme).toBe('dark')
    }
  )

  it('sets data-theme only, leaving the classes on <html> alone', () => {
    html.classList.add('dark', 'light')
    localStorage.setItem('theme', 'ocean')
    withSystemDark(false)
    runScript()
    expect(html.dataset.theme).toBe('light')
    expect([...html.classList]).toEqual(['dark', 'light'])
  })

  it.each([true, false])(
    'follows the system when nothing was chosen (system dark: %p)',
    systemDark => {
      withSystemDark(systemDark)
      runScript()
      expect(html.dataset.theme).toBe(systemDark ? 'dark' : 'light')
    }
  )

  it('does not follow a dark class added later', async () => {
    localStorage.setItem('theme', 'light')
    runScript()

    html.classList.add('dark')
    await new Promise(resolve => setTimeout(resolve))
    expect(html.dataset.theme).toBe('light')
  })

  it('opens light rather than throwing where there is no matchMedia', () => {
    withSystemDark(null)
    expect(runScript).not.toThrow()
    expect(html.hasAttribute('data-theme')).toBe(false)
  })

  it('is exported from the package root', () => {
    expect(entryPoint.themeInitScript).toBe(themeInitScript)
    expect(entryPoint.createThemeInitScript).toBe(createThemeInitScript)
    expect(entryPoint.setTheme).toBe(setTheme)
  })
})

describe('createThemeInitScript', () => {
  const runWith = (themes: string[]) =>
    new Function(createThemeInitScript(themes))()

  it('opens in a stored theme it was given', () => {
    localStorage.setItem('theme', 'ocean')
    withSystemDark(true)
    runWith(['ocean'])
    expect(html.dataset.theme).toBe('ocean')
  })

  it('still follows the system for a name it was not given', () => {
    localStorage.setItem('theme', 'forest')
    withSystemDark(true)
    runWith(['ocean'])
    expect(html.dataset.theme).toBe('dark')
  })

  it('cannot close the inline script with a theme name', () => {
    expect(createThemeInitScript(['</script><script>x()'])).not.toContain(
      '</script>'
    )
  })

  describe('with defaults', () => {
    const ocean = { light: 'ocean-light', dark: 'ocean-dark' }
    const runWithDefaults = (themes: string[] = []) =>
      new Function(createThemeInitScript(themes, ocean))()

    it('opens the light default when nothing is stored and the system prefers light', () => {
      withSystemDark(false)
      runWithDefaults()
      expect(html.dataset.theme).toBe('ocean-light')
    })

    it('opens the dark default when nothing is stored and the system prefers dark', () => {
      withSystemDark(true)
      runWithDefaults()
      expect(html.dataset.theme).toBe('ocean-dark')
    })

    it('opens a default that was stored, without listing it in themes', () => {
      localStorage.setItem('theme', 'ocean-dark')
      withSystemDark(false)
      runWithDefaults()
      expect(html.dataset.theme).toBe('ocean-dark')
    })

    it('still opens a stored light or dark', () => {
      localStorage.setItem('theme', 'dark')
      withSystemDark(false)
      runWithDefaults()
      expect(html.dataset.theme).toBe('dark')
    })

    it('opens the default for a stored name it does not know', () => {
      localStorage.setItem('theme', 'system')
      withSystemDark(true)
      runWithDefaults(['forest'])
      expect(html.dataset.theme).toBe('ocean-dark')
    })

    it('cannot close the inline script with a default name', () => {
      expect(
        createThemeInitScript([], { light: '</script><script>x()' })
      ).not.toContain('</script>')
    })
  })
})

describe('setTheme', () => {
  it('applies and stores a theme so the init script reopens it', () => {
    setTheme('ocean')
    expect(html.dataset.theme).toBe('ocean')
    expect(localStorage.getItem('theme')).toBe('ocean')

    html.removeAttribute('data-theme')
    new Function(createThemeInitScript(['ocean']))()
    expect(html.dataset.theme).toBe('ocean')
  })

  it('sets data-theme only, leaving the classes on <html> alone', () => {
    html.classList.add('light')
    setTheme('dark')
    expect(html.dataset.theme).toBe('dark')
    expect([...html.classList]).toEqual(['light'])
  })

  it('still switches the page when storage is blocked', () => {
    const setItem = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('blocked')
      })
    try {
      expect(() => setTheme('dark')).not.toThrow()
      expect(html.dataset.theme).toBe('dark')
    } finally {
      setItem.mockRestore()
    }
  })

  // The point of the module: a build config can load it without React
  it('imports nothing, so it can be loaded on its own', () => {
    const source = fs.readFileSync(
      path.join(repoRoot, 'src/theme-init.ts'),
      'utf8'
    )
    expect(source).not.toMatch(/^\s*import\s/m)
    expect(source).not.toMatch(/\brequire\(/)
  })
})

/**
 * `npm run build` runs before `npm test` in CI, so this always runs there. It is
 * skipped for anyone running `npm test` against a clean tree.
 */
const distEntry = path.join(repoRoot, 'dist/theme-init.js')
const describeBuilt = describeIfBuilt(distEntry)

describeBuilt('the published @nearform/quantum/theme-init entry', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8')
  )
  const exported = pkg.exports['./theme-init']

  // Loads the entry in a separate Node process, the way a build config would,
  // and reports the script's length and whether React came along with it
  const load = (code: string) =>
    JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', code], {
        cwd: repoRoot,
        encoding: 'utf8'
      })
    )

  it.each([
    ['import', exported.import.default],
    ['require', exported.require.default]
  ])('ships the %s entry and its types', (_how, file) => {
    expect(fs.existsSync(path.join(repoRoot, file))).toBe(true)
    expect(
      fs.existsSync(path.join(repoRoot, file.replace(/\.js$/, '.d.ts')))
    ).toBe(true)
  })

  it('loads through ESM and CJS without loading React', () => {
    const result = load(`
      import { createRequire } from 'node:module'
      const require = createRequire(${JSON.stringify(distEntry)})
      const cjs = require(${JSON.stringify(distEntry)})
      const esm = await import(${JSON.stringify(
        path.join(repoRoot, exported.import.default)
      )})
      process.stdout.write(JSON.stringify({
        same: cjs.themeInitScript === esm.themeInitScript,
        length: esm.themeInitScript.length,
        react: Object.keys(require.cache).some(k => k.includes('/node_modules/react/'))
      }))
    `)
    expect(result).toEqual({
      same: true,
      length: themeInitScript.length,
      react: false
    })
  })
})
