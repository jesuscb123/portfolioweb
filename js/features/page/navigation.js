/* =====================================================================
   PÁGINA · BARRA DE NAVEGACIÓN
   - Cambia de aspecto al hacer scroll (data-scrolled)
   - Una "píldora" suave se desliza bajo el enlace señalado
   - Marca el enlace de la sección que se está viendo
   ===================================================================== */
;(function () {
  const { $, $$ } = PF.core.dom

  const SCROLLED_AFTER_PX = 12
  const SECTION_IDS = ['inicio', 'stack', 'proyectos', 'contacto']

  /** true si la página ya se ha desplazado lo suficiente como para "despegar" la barra. */
  const isScrolled = () => window.scrollY > SCROLLED_AFTER_PX

  const setScrolled = (nav, scrolled) => nav.setAttribute('data-scrolled', String(scrolled))

  /* ---------- Fondo al hacer scroll ---------- */
  const watchScroll = nav => {
    const onScroll = () => setScrolled(nav, isScrolled())
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }

  /* ---------- Píldora bajo el enlace ---------- */
  const setupPill = links => {
    const pill = $('.nav-pill', links)

    const movePill = link => {
      if (!link) {
        pill.style.opacity = '0'
        return
      }
      pill.style.width = `${link.offsetWidth}px`
      pill.style.transform = `translateX(${link.offsetLeft}px)`
      pill.style.opacity = '1'
    }

    $$('a', links).forEach(link => {
      link.addEventListener('pointerenter', () => movePill(link))
      link.addEventListener('focus', () => movePill(link))
      link.addEventListener('blur', () => movePill(null))
    })
    links.addEventListener('pointerleave', () => movePill(null))
  }

  /* ---------- Sección activa ---------- */
  const markActive = (sectionLinks, sectionId) => {
    sectionLinks.forEach(link => {
      const active = link.dataset.section === sectionId
      link.classList.toggle('is-active', active)
      if (active) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }

  const watchActiveSection = links => {
    const sectionLinks = $$('a[data-section]', links)
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) markActive(sectionLinks, entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    SECTION_IDS.forEach(id => observer.observe(document.getElementById(id)))
  }

  const init = () => {
    const nav = $('#nav')
    const links = $('#nav-links')
    watchScroll(nav)
    setupPill(links)
    watchActiveSection(links)
  }

  PF.define('features.navigation', { init, isScrolled, setScrolled })
})()
