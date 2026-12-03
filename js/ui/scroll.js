/* =====================================================================
   UI · SCROLL — desplazamientos suaves que respetan "menos movimiento"
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom
  const { scrollBehavior } = PF.core.env

  /** Lleva la página a una sección (selector o elemento), alineada arriba. */
  const scrollToSection = selector => {
    const target = typeof selector === 'string' ? $(selector) : selector
    if (!target) return
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  /** Centra un elemento en la pantalla. */
  const scrollToCenter = el => el.scrollIntoView({ behavior: scrollBehavior(), block: 'center' })

  PF.define('ui.scroll', { scrollToSection, scrollToCenter })
})()
