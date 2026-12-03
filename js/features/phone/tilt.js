/* =====================================================================
   MÓVIL · INCLINACIÓN 3D SIGUIENDO EL RATÓN
   El móvil se inclina hacia el cursor y un brillo recorre la pantalla.
   Solo con ratón y si no se ha pedido menos movimiento.
   ===================================================================== */
;(function () {
  const { clamp } = PF.core.math
  const { settlingLoop } = PF.core.timing

  const EASE = 0.1 // cuánto se acerca a la inclinación buscada en cada fotograma
  const MAX_TILT = { x: 9, y: 12 } // grados
  const OVER_PHONE = 0.35 // sobre el propio móvil la inclinación se suaviza para poder usarlo con comodidad
  const REST = { rx: 0, ry: 0, gx: 30, gy: 15 }

  const init = ({ panel, spot, tiltEl, glare }) => {
    const target = { ...REST }
    const now = { ...REST }

    /** Un fotograma: se acerca a la inclinación buscada. true mientras se siga moviendo. */
    const step = () => {
      now.rx += (target.rx - now.rx) * EASE
      now.ry += (target.ry - now.ry) * EASE
      now.gx += (target.gx - now.gx) * EASE
      now.gy += (target.gy - now.gy) * EASE
      tiltEl.style.transform = `rotateX(${now.rx.toFixed(2)}deg) rotateY(${now.ry.toFixed(2)}deg)`
      glare.style.setProperty('--gx', `${now.gx.toFixed(1)}%`)
      glare.style.setProperty('--gy', `${now.gy.toFixed(1)}%`)
      return Math.abs(target.rx - now.rx) + Math.abs(target.ry - now.ry) > 0.02
    }
    const loop = settlingLoop(step)

    /** Posición del cursor respecto al centro del móvil, de -1 a 1 en cada eje. */
    const pointerOffset = e => {
      const r = spot.getBoundingClientRect()
      return {
        dx: clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1),
        dy: clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1)
      }
    }

    panel.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return
      const { dx, dy } = pointerOffset(e)
      const strength = spot.contains(e.target) ? OVER_PHONE : 1
      target.rx = -dy * MAX_TILT.x * strength
      target.ry = dx * MAX_TILT.y * strength
      target.gx = 50 + dx * 45
      target.gy = 30 + dy * 40
      glare.style.setProperty('--go', '1')
      loop.kick()
    })

    panel.addEventListener('pointerleave', () => {
      target.rx = 0
      target.ry = 0
      glare.style.setProperty('--go', '0')
      loop.kick()
    })
  }

  PF.define('features.phone.tilt', { init })
})()
