/* =====================================================================
   OFICINA DEL HERO · MUÑEQUITOS Y EL BUG
   Cómo se crean, se colocan, giran, caminan y hablan. Todos son objetos
   { el, rot, x, y, a } (a = ángulo en radianes; 0 = mirando hacia arriba).
   ===================================================================== */
;(function () {
  const { $, htmlToElement, restartClass } = PF.core.dom
  const { toFixed1: f, shortestTurn } = PF.core.math
  const { SHIRTS, SKINS, HAIRS } = PF.features.office.config

  /**
   * Devuelve una función que crea muñequitos. Cada uno sale con una combinación
   * distinta (pero siempre la misma en el mismo orden) de camiseta, piel y pelo.
   */
  const personFactory = () => {
    let seq = 0
    return cls => {
      const k = seq++
      const shirt = SHIRTS[(k * 5 + 1) % SHIRTS.length]
      const skin = SKINS[(k * 3 + 2) % SKINS.length]
      const hair = HAIRS[(k * 4 + 1) % HAIRS.length]
      const delay = ((k * 0.61) % 2.4).toFixed(2) // desfase de sus animaciones
      const el = htmlToElement(`<span class="worker ${cls}" style="--shirt:${shirt};--skin:${skin};--hair:${hair};--dl:-${delay}s">
      <span class="w-rot"><i class="w-foot l"></i><i class="w-foot r"></i><i class="w-arm l"></i><i class="w-arm r"></i><i class="w-phone"></i><i class="w-torso"></i><i class="w-head"></i></span>
      <span class="w-pop"></span></span>`)
      return { el, rot: $('.w-rot', el), popEl: $('.w-pop', el), x: 0, y: 0, a: 0, walking: false }
    }
  }

  const makeBug = () => {
    const el = htmlToElement('<span class="bug"><span class="w-rot"><i class="b-legs"></i><i class="b-body"></i></span></span>')
    return { el, rot: $('.w-rot', el), x: 0, y: 0, a: 0 }
  }

  /** Lleva al elemento su posición y su giro. */
  const place = p => {
    p.el.style.transform = `translate(${f(p.x)}px, ${f(p.y)}px)`
    p.rot.style.transform = `rotate(${p.a.toFixed(3)}rad)`
  }

  /** Gira hacia el ángulo `target`: poco a poco si hay dt, de golpe si no. */
  const turnTo = (p, target, dt) => {
    const diff = shortestTurn(p.a, target)
    p.a += dt ? diff * Math.min(1, dt * 10) : diff
  }

  /** Avanza hacia (tx, ty) a `speed` px/s mirando hacia donde va. Devuelve true al llegar. */
  const walkTo = (p, tx, ty, speed, dt) => {
    const dx = tx - p.x
    const dy = ty - p.y
    const d = Math.hypot(dx, dy)
    if (d <= speed * dt || d < 0.01) {
      p.x = tx
      p.y = ty
      return true
    }
    p.x += (dx / d) * speed * dt
    p.y += (dy / d) * speed * dt
    turnTo(p, Math.atan2(dy, dx) + Math.PI / 2, dt)
    return false
  }

  /** Activa o quita la animación de caminar. */
  const setWalking = (p, on) => {
    if (p.walking === on) return
    p.walking = on
    p.el.classList.toggle('is-walk', on)
  }

  /**
   * Bocadillo encima del muñeco con `text` en el color `tint`.
   * No sale si el muñeco está tapado (`isCovered(x, y, margen)`).
   */
  const say = (p, text, tint, isCovered) => {
    if (!text || isCovered(p.x, p.y, -4)) return
    const el = p.popEl
    el.textContent = text
    el.style.setProperty('--tint', tint)
    restartClass(el, 'is-on')
    p.el.classList.add('has-pop')
    el.onanimationend = () => p.el.classList.remove('has-pop')
  }

  PF.define('features.office.actors', { personFactory, makeBug, place, turnTo, walkTo, setWalking, say })
})()
