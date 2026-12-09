/**
 * The theme a page should open in, applied before it first paints.
 *
 * `ThemeToggle` reads and writes the same key, but it runs after React has
 * rendered, so a page that waits for it shows the light theme for a frame
 * before switching. `themeInitScript` closes that gap: inline it in the page's
 * `<head>`, ahead of the stylesheet, and `data-theme` is set first.
 *
 * It lives here rather than beside `ThemeToggle`, with no imports, so that it
 * can be loaded on its own as `@nearform/quantum/theme-init`, from a build
 * config that injects it into a static `index.html` (Vite's
 * `transformIndexHtml`, for one) without loading React or any component.
 */

/**
 * The `localStorage` key that holds the chosen theme's name: `'light'`,
 * `'dark'` or one of the app's own.
 */
export const THEME_STORAGE_KEY = 'theme'

/** The attribute that selects a theme, as in `<html data-theme="dark">`. */
export const THEME_ATTRIBUTE = 'data-theme'

/** The media query for the operating system's dark preference. */
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

/**
 * Shows `name` on `<html>` without storing it. It sets `data-theme`, and keeps
 * the deprecated `.dark` and `.light` classes from contradicting it: `.dark`
 * is set for the dark theme only, and `.light` is removed for any other.
 */
export function applyTheme(name: string) {
  const root = document.documentElement
  root.setAttribute(THEME_ATTRIBUTE, name)
  root.classList.toggle('dark', name === 'dark')
  if (name !== 'light') root.classList.remove('light')
}

const DARK_CLASS = /(^|\s)dark(\s|$)/

/**
 * Keeps `data-theme` in step when code of your own adds or removes the
 * deprecated `.dark` class on `<html>`, so a page switched that way still
 * switches. Pass it the records of a `MutationObserver` watching `<html>`'s
 * `class` with `attributeOldValue`. Other class changes are ignored, and so is
 * `data-theme` set on its own.
 */
export function followDarkClass(records: MutationRecord[]) {
  const change = records.find(record => record.attributeName === 'class')
  if (!change) return
  const root = document.documentElement
  const dark = root.classList.contains('dark')
  if (dark === DARK_CLASS.test(change.oldValue ?? '')) return
  const theme = root.getAttribute(THEME_ATTRIBUTE)
  if (dark && theme !== 'dark') root.setAttribute(THEME_ATTRIBUTE, 'dark')
  if (!dark && theme === 'dark') root.setAttribute(THEME_ATTRIBUTE, 'light')
}

/**
 * Switches the page to the theme called `name` and remembers it, so
 * `themeInitScript` opens the next visit in it and every `ThemeToggle`
 * follows. For an app with more than two themes, this is all a picker needs
 * to call. Storage can be blocked, and the switch then lasts for the visit.
 */
export function setTheme(name: string) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, name)
  } catch {
    /* storage can be blocked */
  }
  applyTheme(name)
}

/**
 * Builds the script to inline, as a string, for an app with themes of its own.
 * A stored theme wins if it is `'light'`, `'dark'`, one of `themes` or one of
 * `defaults`; any other stored value, such as a theme the app has since dropped
 * or a `'system'` written by other code, is ignored, and the page follows the
 * operating system's preference instead. That opens `defaults.light` or
 * `defaults.dark`, which are `'light'` and `'dark'` unless you name a theme of
 * your own, such as `{ light: 'ocean-light', dark: 'ocean-dark' }` to make it
 * the page's default. The script then keeps
 * `data-theme` in step with the `.dark` class, as `followDarkClass` does. It
 * never throws: storage can be blocked and `matchMedia` can be missing, and the
 * page then opens light.
 */
export type ThemeDefaults = {
  /** The theme to open when the system prefers light. Defaults to `'light'`. */
  light?: string
  /** The theme to open when the system prefers dark. Defaults to `'dark'`. */
  dark?: string
}

const inlineJson = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c')

export function createThemeInitScript(
  themes: readonly string[] = [],
  { light = 'light', dark = 'dark' }: ThemeDefaults = {}
) {
  const known = inlineJson(['light', 'dark', ...themes, light, dark])
  return `(function(){try{var k=${known},s=localStorage.getItem('${THEME_STORAGE_KEY}'),t=k.indexOf(s)>-1?s:matchMedia('${DARK_SCHEME_QUERY}').matches?${inlineJson(dark)}:${inlineJson(light)},h=document.documentElement,A='${THEME_ATTRIBUTE}';h.setAttribute(A,t);h.classList.toggle('dark',t==='dark');if(t!=='light')h.classList.remove('light');new MutationObserver(function(r){var c=r[0],d=h.classList.contains('dark'),a=h.getAttribute(A);if(d===/(^|\\s)dark(\\s|$)/.test(c.oldValue||''))return;if(d&&a!=='dark')h.setAttribute(A,'dark');if(!d&&a==='dark')h.setAttribute(A,'light')}).observe(h,{attributes:true,attributeFilter:['class'],attributeOldValue:true})}catch(e){}})()`
}

/**
 * The script to inline for the light and dark themes, as a string. It is
 * `createThemeInitScript()`: only a stored `'light'` or `'dark'` is applied.
 */
export const themeInitScript = createThemeInitScript()
