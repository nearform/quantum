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
 * Shows `name` on `<html>` without storing it. It sets `data-theme`, and also
 * the `.dark` class for the dark theme, which is deprecated but still matched.
 */
export function applyTheme(name: string) {
  const root = document.documentElement
  root.setAttribute(THEME_ATTRIBUTE, name)
  root.classList.toggle('dark', name === 'dark')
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
 * The script to inline, as a string. A stored theme name wins; otherwise it
 * follows the operating system's light or dark preference. It then keeps
 * `data-theme` in step with the `.dark` class, as `followDarkClass` does. It
 * never throws: storage can be blocked and `matchMedia` can be missing, and the
 * page then opens light.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}')||(matchMedia('${DARK_SCHEME_QUERY}').matches?'dark':'light'),h=document.documentElement,A='${THEME_ATTRIBUTE}';h.setAttribute(A,t);h.classList.toggle('dark',t==='dark');new MutationObserver(function(r){var c=r[0],d=h.classList.contains('dark'),a=h.getAttribute(A);if(d===/(^|\\s)dark(\\s|$)/.test(c.oldValue||''))return;if(d&&a!=='dark')h.setAttribute(A,'dark');if(!d&&a==='dark')h.setAttribute(A,'light')}).observe(h,{attributes:true,attributeFilter:['class'],attributeOldValue:true})}catch(e){}})()`
