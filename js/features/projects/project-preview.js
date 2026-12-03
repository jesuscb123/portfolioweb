/* =====================================================================
   PROYECTOS · VISTA PREVIA QUE SIGUE AL CURSOR (solo con ratón)
   Al pasar por una fila aparece su portada flotando junto al puntero, con
   algo de inercia y un ligero giro según la velocidad.
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom
  const { clamp } = PF.core.math
  const { settlingLoop } = PF.core.timing

  const MIN_WIDTH = 900 // en pantallas más estrechas no se muestra
  const FOLLOW = 0.16 // cuánto se acerca al cursor en cada fotograma (0–1)
  const OFFSET = { x: 28, y: -110 } // dónde queda respecto al cursor
  const MAX_TILT_DEG = 10

  const init = () => {
    if (!PF.core.env.hasFinePointer()) return

    const preview = $('#preview')
    const plist = $('#plist')
    let target = { x: 0, y: 0 }
    let pos = { x: 0, y: 0 }
    let active = false

    /* Un fotograma: se acerca al cursor. Sigue mientras esté activa o le quede recorrido */
    const step = () => {
      const vx = target.x - pos.x
      pos.x += vx * FOLLOW
      pos.y += (target.y - pos.y) * FOLLOW
      const rotation = clamp(vx * 0.06, -MAX_TILT_DEG, MAX_TILT_DEG)
      preview.style.transform = `translate(${pos.x + OFFSET.x}px, ${pos.y + OFFSET.y}px) rotate(${rotation}deg)`
      return active || Math.abs(vx) > 0.5
    }
    const loop = settlingLoop(step)

    /** Pone la portada del proyecto de esa fila (si no estaba ya). */
    const showCoverOf = row => {
      const project = PF.domain.portfolio.findProject(row.dataset.id)
      if (preview.dataset.id !== project.id) {
        preview.innerHTML = PF.ui.media.cover(project)
        preview.dataset.id = project.id
      }
    }

    const onPointerOver = e => {
      const row = e.target.closest('.prow')
      const overLinks = e.target.closest('.prow-links')
      // Sobre los botones (o fuera de una fila, o en pantalla estrecha) no hay vista previa
      if (!row || window.innerWidth < MIN_WIDTH || overLinks) {
        if (overLinks) preview.classList.remove('is-on')
        return
      }
      showCoverOf(row)
      // Si estaba oculta, aparece directamente bajo el cursor (sin venir volando)
      if (!active) {
        pos = { x: e.clientX, y: e.clientY }
        target = { ...pos }
      }
      active = true
      preview.classList.add('is-on')
      loop.kick()
    }

    plist.addEventListener('pointerover', onPointerOver)
    plist.addEventListener('pointermove', e => {
      target = { x: e.clientX, y: e.clientY }
    })
    plist.addEventListener('pointerleave', () => {
      active = false
      preview.classList.remove('is-on')
    })
  }

  PF.define('features.projectPreview', { init })
})()
