// Live style switch for the /docs/style-option page.
//
// Calls WStyle.set, which is what an application does, and shows the value
// that is now on <html>. Document-level delegation, wired once, so it survives
// SPA navigation and does nothing on other pages. Guarded for the prerender
// pass, which has no DOM.

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function' && !window.__wStyleSwitch) {
  window.__wStyleSwitch = true

  const root = document.documentElement

  function current() {
    return window.WStyle ? window.WStyle.get() : (root.getAttribute('w-style') || 'native')
  }

  function sync() {
    const style = current()

    for (const label of document.querySelectorAll('[w-style-current]')) {
      label.textContent = `w-style="${style}"`
    }

    for (const button of document.querySelectorAll('[w-style-pick]')) {
      button.setAttribute('aria-pressed', String(button.getAttribute('w-style-pick') === style))
    }
  }

  document.addEventListener('click', (e) => {
    const pick = e.target.closest && e.target.closest('[w-style-pick]')
    if (!pick || !window.WStyle) return
    window.WStyle.set(pick.getAttribute('w-style-pick'))
    sync()
  })

  document.addEventListener('DOMContentLoaded', sync)
  window.addEventListener('popstate', sync)
  setTimeout(sync, 0)
}
