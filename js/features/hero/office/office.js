/* =====================================================================
   OFICINA DEL HERO — plano visto desde arriba con muñequitos trabajando
   en cada sala (Ideas, Proyectos, Test y Producción, definidas en D.office).
   Este archivo la arranca y la mantiene viva:
     - la construye (builder.js) y la reconstruye si cambia el tamaño o el texto se mueve
     - un único bucle de animación mueve a todos (behaviors.js); se pausa fuera
       de pantalla, con la pestaña oculta o con "menos movimiento"
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom
  const { debounce, frameLoopWhileShown } = PF.core.timing
  const { createMeasurer, buildWorld } = PF.features.office.builder
  const { stepWorld } = PF.features.office.behaviors

  const MOVED_TOLERANCE_PX = 4 // cuánto se puede mover el texto sin rehacer la oficina
  const CHECK_EVERY_S = 1 // cada cuánto se comprueba si el texto se ha movido
  const TOUCH_BAR_TOLERANCE_PX = 140 // en táctil, la barra del navegador cambia la altura hasta esto
  const RESIZE_DEBOUNCE_MS = 150

  /** Arranca la oficina. Devuelve { updateRevealCenter } (lo usa el splash al terminar). */
  const init = () => {
    const panel = $('#hero-panel')
    const copy = $('#hero-copy')
    const spot = $('#phone-spot')
    const mapEl = $('#map')
    const dom = { panel, copy, spot, plan: $('#map-plan'), peopleEl: $('#map-people') }
    const measure = createMeasurer(dom)
    const reduced = PF.core.env.prefersReducedMotion()

    let world = null

    /** ¿El texto ha cambiado de alto o de sitio desde que se construyó la oficina? */
    const copyMoved = () =>
      !world ||
      Math.abs(measure.copyBottom() - world.copyBottom) > MOVED_TOLERANCE_PX ||
      (!world.narrow && Math.abs(measure.textRight() - world.textRight) > MOVED_TOLERANCE_PX)

    /** La oficina se revela (en CSS) desde el centro del móvil. */
    const updateRevealCenter = () => {
      const p = panel.getBoundingClientRect()
      const s = spot.getBoundingClientRect()
      mapEl.style.setProperty('--cx', `${s.left + s.width / 2 - p.left}px`)
      mapEl.style.setProperty('--cy', `${s.top + s.height / 2 - p.top}px`)
    }

    const rebuild = () => {
      world = buildWorld(dom, measure)
      updateRevealCenter()
    }

    /** Un fotograma. Una vez por segundo: si el texto se ha movido (cargan fuentes o imágenes), se recoloca todo. */
    const tick = dt => {
      world.checkClock = (world.checkClock ?? CHECK_EVERY_S) - dt
      if (world.checkClock <= 0) {
        world.checkClock = CHECK_EVERY_S
        if (copyMoved()) return rebuild()
      }
      stepWorld(world, dt)
    }

    // Un solo bucle mueve a todos; se pausa fuera de pantalla, con la pestaña oculta o con menos movimiento
    const loop = frameLoopWhileShown(panel, dt => world && tick(dt), { enabled: !reduced })

    rebuild()
    loop.sync()

    /* ---------- Cambios de tamaño ---------- */
    let size = { w: panel.clientWidth, h: panel.clientHeight }
    const rememberSize = () => {
      size = { w: panel.clientWidth, h: panel.clientHeight }
    }

    new ResizeObserver(
      debounce(() => {
        const w = panel.clientWidth
        const h = panel.clientHeight
        // En táctil, la barra del navegador solo cambia un poco la altura: no hace falta redibujar
        // (salvo que el texto se haya movido y la cola de la tienda tenga que seguirle)
        const barOnly = !PF.core.env.hasFinePointer() && Math.abs(h - size.h) < TOUCH_BAR_TOLERANCE_PX
        if (w === size.w && (h === size.h || barOnly) && !copyMoved()) return
        size = { w, h }
        rebuild()
      }, RESIZE_DEBOUNCE_MS)
    ).observe(panel)

    // Si el texto cambia de alto o de sitio (p. ej. al cargar las fuentes), la cola se recoloca
    const onCopyResize = () => {
      if (!copyMoved()) return
      rememberSize()
      rebuild()
    }
    new ResizeObserver(debounce(onCopyResize, RESIZE_DEBOUNCE_MS)).observe(copy)
    document.fonts?.ready.then(onCopyResize)

    return { updateRevealCenter }
  }

  PF.define('features.office', { init })
})()
