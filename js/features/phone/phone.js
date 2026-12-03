/* =====================================================================
   MÓVIL DEL HERO — un escritorio Android donde cada app es un proyecto
   o una parte de mí. Este archivo junta las piezas:
     catalog.js         → qué apps hay
     desktop.js         → el escritorio
     window-manager.js  → abrir, cerrar, recientes y Atrás
     apps/*.js          → cómo es cada tipo de app
     tilt.js            → la inclinación 3D con el ratón
   Eventos:
     escucha 'phone:open-project' (id) → abre la app de ese proyecto (botón «Probar la app»)
     emite   'projects:highlight' (id) → «Ver en el portfolio» de la ficha de un proyecto
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom
  const events = PF.core.events

  const OPEN_FROM_PAGE_DELAY_MS = 650 // lo que tarda el scroll hasta el móvil

  /* ---------- Clics dentro del móvil ---------- */
  /**
   * Un único listener para todo el móvil: cada botón dice lo que hace con un atributo
   * (data-nav, data-remove, data-app, data-project, data-go…).
   */
  const handleClicks = (screen, wm, recentsEl) => e => {
    const t = e.target

    const nav = t.closest('[data-nav]')
    if (nav) {
      const action = nav.dataset.nav
      if (action === 'back') wm.back()
      if (action === 'home') wm.goHome()
      if (action === 'recents') wm.toggleRecents()
      return
    }

    const remove = t.closest('[data-remove]')
    if (remove) return wm.removeRecent(remove.dataset.remove)

    if (t.closest('.an-rec-clear')) return wm.clearRecents()

    // Clic en el fondo de recientes: se cierran
    if (t === recentsEl || t.classList.contains('an-rec-track')) return wm.hideRecents()

    const appButton = t.closest('[data-app]')
    if (appButton) return wm.open(appButton.dataset.app, { instant: appButton.hasAttribute('data-instant') })

    const project = t.closest('[data-project]')
    if (project) {
      const id = project.dataset.project
      wm.close()
      return events.emit('projects:highlight', id)
    }

    const go = t.closest('[data-go]')
    if (go) {
      wm.close()
      PF.ui.scroll.scrollToSection(go.dataset.go)
    }
  }

  /** Escape dentro del móvil funciona como el botón Atrás (si hay algo que cerrar). */
  const handleEscape = (screen, wm) => e => {
    if (e.key !== 'Escape' || !screen.contains(document.activeElement)) return
    if (wm.hasOpenApp() || wm.recentsOpen()) {
      e.preventDefault()
      wm.back()
    }
  }

  const init = () => {
    const phoneFeature = PF.features.phone
    const screen = $('#phone-screen')
    const spot = $('#phone-spot')
    const reduced = PF.core.env.prefersReducedMotion()
    const catalog = phoneFeature.createCatalog()

    const desktop = phoneFeature.mountDesktop(screen, { catalog, reduced })

    // Contexto compartido con las apps (apps/*.js) y con el gestor de ventanas
    const phone = {
      screen,
      reduced,
      catalog,
      toast: desktop.toast.show,
      hideToast: desktop.toast.hide
    }
    const wm = phoneFeature.createWindowManager(phone, desktop)
    Object.assign(phone, { closeApp: wm.close, isCurrentWindow: wm.isCurrent, syncChrome: wm.syncChrome })

    screen.addEventListener('click', handleClicks(screen, wm, desktop.recents))
    document.addEventListener('keydown', handleEscape(screen, wm))

    if (!reduced && PF.core.env.hasFinePointer()) {
      phoneFeature.tilt.init({ panel: $('#hero-panel'), spot, tiltEl: $('#phone-tilt'), glare: $('#phone-glare') })
    }

    // Abre una app desde fuera del móvil (p. ej. el botón «Probar la app» de Proyectos)
    events.on('phone:open-project', id => {
      spot.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
      setTimeout(() => wm.open(`p-${id}`), reduced ? 0 : OPEN_FROM_PAGE_DELAY_MS)
    })

    // Las apps aparecen una tras otra cuando el móvil ya está en su sitio
    screen.style.setProperty('--apps-delay', `${PF.core.env.heroStartDelay() + 0.5}s`)
  }

  PF.define('features.phone', { init })
})()
