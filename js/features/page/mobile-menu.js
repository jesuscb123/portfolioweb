/* =====================================================================
   PÁGINA · MENÚ DESPLEGABLE (pantallas pequeñas)
   Se abre con la hamburguesa y se cierra al elegir un enlace, con Escape
   o al pasar a escritorio.
   ===================================================================== */
;(function () {
  const { $, $$ } = PF.core.dom

  const DESKTOP_QUERY = '(min-width: 1024px)'

  const init = () => {
    const { isScrolled, setScrolled } = PF.features.navigation
    const nav = $('#nav')
    const toggle = $('#nav-toggle')
    const menu = $('#nav-menu')

    const setMenu = open => {
      toggle.setAttribute('aria-expanded', String(open))
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
      menu.hidden = !open
      // Con el menú abierto la barra siempre se ve "despegada"
      setScrolled(nav, open || isScrolled())
    }

    const closeOnEscape = e => {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenu(false)
        toggle.focus()
      }
    }

    toggle.addEventListener('click', () => setMenu(menu.hidden))
    $$('a', menu).forEach(link => link.addEventListener('click', () => setMenu(false)))
    document.addEventListener('keydown', closeOnEscape)
    window.matchMedia(DESKTOP_QUERY).addEventListener('change', e => e.matches && setMenu(false))
  }

  PF.define('features.mobileMenu', { init })
})()
