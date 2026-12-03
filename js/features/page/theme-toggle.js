/* =====================================================================
   PÁGINA · MODO CLARO / OSCURO
   El tema inicial lo pone el <head> de index.html antes de pintar. Aquí:
   - el botón lo cambia (con un círculo que se abre desde el botón) y lo recuerda
   - si nunca se ha pulsado, sigue al sistema cuando este cambia
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom
  const { prefersReducedMotion } = PF.core.env
  const themeStore = PF.services.themeStore

  // Color de la barra del navegador en cada tema (los mismos que usa el <head>)
  const BROWSER_BAR_COLOR = { dark: '#0E1013', light: '#F4F0E8' }
  const REVEAL_DURATION_MS = 650

  const root = document.documentElement
  let button
  let themeMeta

  const isDark = () => root.dataset.theme === 'dark'
  const themeName = dark => (dark ? 'dark' : 'light')

  /** Deja el botón (pulsado / título) de acuerdo con el tema actual. */
  const syncButton = () => {
    button.setAttribute('aria-pressed', String(isDark()))
    button.title = isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  }

  const applyTheme = dark => {
    root.dataset.theme = themeName(dark)
    themeMeta.content = BROWSER_BAR_COLOR[themeName(dark)]
    syncButton()
  }

  /** Centro del botón y radio que necesita el círculo para cubrir toda la ventana desde ahí. */
  const revealCircleFromButton = () => {
    const r = button.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    return { x, y, radius }
  }

  /** Cambia de tema con una View Transition: el tema nuevo se abre en un círculo que sale del botón. */
  const applyWithCircleReveal = dark => {
    const { x, y, radius } = revealCircleFromButton()
    document.startViewTransition(() => applyTheme(dark)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_DURATION_MS, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
  }

  const toggle = () => {
    const dark = !isDark()
    themeStore.save(themeName(dark))
    if (!document.startViewTransition || prefersReducedMotion()) return applyTheme(dark)
    applyWithCircleReveal(dark)
  }

  /** Si nunca se ha pulsado el botón, el tema sigue al del sistema. */
  const followSystem = () => {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!themeStore.getSaved()) applyTheme(e.matches)
    })
  }

  const init = () => {
    button = $('#theme-toggle')
    themeMeta = $('meta[name="theme-color"]')
    syncButton()
    button.addEventListener('click', toggle)
    followSystem()
  }

  PF.define('features.themeToggle', { init })
})()
