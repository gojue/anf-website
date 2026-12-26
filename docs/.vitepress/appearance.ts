// A site-specific preference prevents another VitePress site on this origin
// from changing the first visit. Run this before painting any page or redirect.
export const themeKey = 'agentnetfence-theme'
export const themeInit = `(() => {
  let dark = true
  try { dark = localStorage.getItem('${themeKey}') !== 'light' } catch {}
  document.documentElement.classList.toggle('dark', dark)
})()`
