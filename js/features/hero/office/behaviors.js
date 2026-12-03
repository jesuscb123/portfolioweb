/* =====================================================================
   OFICINA DEL HERO · COMPORTAMIENTOS
   Lo que hace cada grupo de muñequitos en cada fotograma (dt = segundos):
     - los que pasean de sala en sala
     - la tester que persigue al bug
     - la tienda de Producción: el dependiente y la cola de clientes
     - los que están sentados y de vez en cuando comentan algo
   Todas las funciones reciben `world` (lo construye builder.js).
   ===================================================================== */
;(function () {
  const { pickRandom: pick } = PF.core.math
  const { place, turnTo, walkTo, setWalking, say } = PF.features.office.actors
  const { CATCH, SHIRTS, HAIRS } = PF.features.office.config

  const LEFT = -Math.PI / 2
  const RIGHT = Math.PI / 2
  const SPEED = { bug: 26, chaser: 31, clerk: 40, queue: 34, leaving: 40 }

  /** Bocadillo que respeta las zonas tapadas del mundo. */
  const pop = (world, p, text, tint) => say(p, text, tint, world.covered)

  const randomIn = area => ({ x: area.x + Math.random() * area.w, y: area.y + Math.random() * area.h })

  /* =====================================================================
     PASEANTES: van de una sala a otra por el pasillo
     ===================================================================== */
  /** Ruta de una sala a otra: salir por la puerta, recorrer el pasillo y entrar por la otra puerta. */
  const route = (world, from, to, lane) => {
    const hall = world.hallY + lane
    const path = []
    if (from.door) path.push({ ...from.door }, { x: from.door.x, y: hall })
    if (to.door) path.push({ x: to.door.x, y: hall }, { ...to.door }, { x: to.x, y: to.y })
    else path.push({ x: to.x, y: hall })
    return path
  }

  /** Cualquier sala menos la actual. */
  const pickOtherStation = (stations, current) => {
    let next = current
    while (next === current) next = Math.floor(Math.random() * stations.length)
    return next
  }

  /** Esperando en una sala: mira hacia su sitio y, al acabar la espera, sale hacia otra. */
  const waitAtStation = (world, w, dt) => {
    const S = world.stations
    w.wait -= dt
    if (S[w.at].angle !== undefined) turnTo(w, S[w.at].angle, dt)
    if (w.wait <= 0) {
      const next = pickOtherStation(S, w.at)
      w.path = route(world, S[w.at], S[next], w.lane)
      w.at = next
      w.el.classList.remove('is-point')
      setWalking(w, true)
    }
  }

  /** Al llegar: se queda un rato (señalando si toca) y comenta algo de esa sala. */
  const arriveAtStation = (world, w) => {
    const st = world.stations[w.at]
    w.wait = 2.5 + Math.random() * 3.5
    setWalking(w, false)
    w.el.classList.toggle('is-point', !!st.point)
    if (st.pops) pop(world, w, pick(st.pops), st.tint)
  }

  const stepWalker = (world, w, dt) => {
    if (w.wait > 0) waitAtStation(world, w, dt)
    else if (walkTo(w, w.path[0].x, w.path[0].y, w.speed, dt)) {
      w.path.shift()
      if (!w.path.length) arriveAtStation(world, w)
    }
    place(w)
  }

  /* =====================================================================
     TEST: el bug corretea y la tester lo persigue
     ===================================================================== */
  /** El bug "reaparece" en otra parte de la sala, lejos de la tester si se puede. */
  const respawnBug = (bug, chaser, arena) => {
    let t = randomIn(arena)
    for (let k = 0; k < 6 && Math.hypot(t.x - chaser.x, t.y - chaser.y) < arena.w * 0.4; k++) t = randomIn(arena)
    Object.assign(bug, { x: t.x, y: t.y, tx: t.x, ty: t.y })
    PF.core.dom.restartClass(bug.el, 'is-new')
  }

  const stepBug = (world, dt) => {
    const { bug, chaser, arena } = world
    // El bug va de un punto al azar a otro
    if (walkTo(bug, bug.tx, bug.ty, SPEED.bug, dt)) {
      const t = randomIn(arena)
      bug.tx = t.x
      bug.ty = t.y
    }
    place(bug)

    if (chaser.wait > 0) {
      chaser.wait -= dt
    } else if (Math.hypot(bug.x - chaser.x, bug.y - chaser.y) < 13) {
      // ¡Pillado!
      setWalking(chaser, false)
      chaser.wait = 1.8
      pop(world, chaser, pick(CATCH), arena.tint)
      respawnBug(bug, chaser, arena)
    } else {
      setWalking(chaser, true)
      walkTo(chaser, bug.x, bug.y, SPEED.chaser, dt)
    }
    place(chaser)
  }

  /* =====================================================================
     TIENDA DE PRODUCCIÓN: cola, entrega del móvil y vuelta a la cola
     El dependiente pasa por estas fases:
       fetch → va a la estantería y coge un móvil
       bring → lo lleva a la puerta
       call  → llama al primero de la cola (cuando está listo)
       serve → espera a que llegue a la puerta
       give  → se lo da y vuelve a empezar
     ===================================================================== */
  /** Camina hasta (x, y); devuelve true al llegar. */
  const clerkWalk = (clerk, to, dt) => {
    const there = walkTo(clerk, to.x, to.y, SPEED.clerk, dt)
    setWalking(clerk, !there)
    return there
  }

  /** Entrega: el móvil pasa de manos y el cliente se va mirándolo. */
  const handOver = (world, s, front) => {
    const { clerk } = s
    clerk.el.classList.remove('has-phone', 'is-point')
    front.el.classList.remove('is-idle')
    front.el.classList.add('has-phone')
    pop(world, clerk, pick(s.give), s.tint)
    front.state = 'leave'
    front.thanked = false
    front.path = [
      { x: s.hand.x - 16, y: s.exitY },
      { x: -30, y: s.exitY }
    ]
    s.queue.shift()
    s.leaving.push(front)
    s.phase = 'fetch'
    s.timer = 0.6
  }

  /** En la puerta: llama al siguiente, espera a que llegue y le da el móvil. */
  const serveAtCounter = (world, s, front, dt) => {
    turnTo(s.clerk, LEFT, dt)
    if (s.phase === 'call' && front && front.state === 'ready') {
      front.state = 'approach'
      s.phase = 'serve'
    } else if (s.phase === 'serve' && front.state === 'arrived') {
      s.clerk.el.classList.add('is-point')
      s.phase = 'give'
      s.timer = 0.9
    } else if (s.phase === 'give' && s.timer <= 0) {
      handOver(world, s, front)
    }
  }

  const stepClerk = (world, s, dt) => {
    const { clerk } = s
    const front = s.queue[0]
    s.timer -= dt
    if (s.phase === 'fetch') {
      if (clerkWalk(clerk, s.shelf, dt)) {
        turnTo(clerk, LEFT, dt)
        if (s.timer <= 0) {
          clerk.el.classList.add('has-phone')
          s.phase = 'bring'
        }
      }
    } else if (s.phase === 'bring') {
      if (clerkWalk(clerk, s.counter, dt)) s.phase = 'call'
    } else {
      serveAtCounter(world, s, front, dt)
    }
    place(clerk)
  }

  /** Un cliente de la cola: avanza hasta su hueco (o hasta la puerta si le toca) y espera mirando a la puerta. */
  const stepCustomer = (s, p, i, dt) => {
    if (p.state === 'approach') {
      const there = walkTo(p, s.hand.x, s.hand.y, SPEED.queue, dt)
      setWalking(p, !there)
      if (there) p.state = 'arrived'
    } else if (p.state !== 'arrived') {
      const there = walkTo(p, s.slotX(i), s.y, SPEED.queue, dt)
      setWalking(p, !there)
      if (there) {
        turnTo(p, RIGHT, dt)
        p.state = i === 0 ? 'ready' : 'wait'
      } else p.state = 'move'
    } else turnTo(p, RIGHT, dt)
    place(p)
  }

  /** Sale por la izquierda y vuelve a entrar como cliente nuevo (otra ropa y otro pelo), al final de la cola. */
  const rejoinQueue = (s, p) => {
    p.el.classList.remove('has-phone')
    p.el.classList.add('is-idle')
    p.el.style.setProperty('--shirt', pick(SHIRTS))
    p.el.style.setProperty('--hair', pick(HAIRS))
    Object.assign(p, { x: -24, y: s.y, a: RIGHT, state: 'move' })
    s.queue.push(p)
    place(p)
  }

  /** Un cliente que se va con su móvil. Devuelve false cuando ya ha salido (deja de estar en `leaving`). */
  const stepLeaving = (world, s, p, dt) => {
    setWalking(p, true)
    if (walkTo(p, p.path[0].x, p.path[0].y, SPEED.leaving, dt)) p.path.shift()
    if (!p.thanked && p.x < s.hand.x - 70) {
      p.thanked = true
      pop(world, p, pick(s.thanks), s.tint)
    }
    if (!p.path.length) {
      rejoinQueue(s, p)
      return false
    }
    place(p)
    return true
  }

  /** Alguien de la cola se impacienta de vez en cuando. */
  const queueChatter = (world, s, dt) => {
    s.popClock -= dt
    if (s.popClock > 0) return
    s.popClock = 2.2 + Math.random() * 2
    const bored = s.queue.filter(p => p.state === 'wait' && !p.el.classList.contains('has-pop'))
    if (bored.length && s.waiting.length) pop(world, pick(bored), pick(s.waiting), s.tint)
  }

  const stepQueue = (world, s, dt) => {
    s.queue.forEach((p, i) => stepCustomer(s, p, i, dt))
    s.leaving = s.leaving.filter(p => stepLeaving(world, s, p, dt))
    queueChatter(world, s, dt)
  }

  /* =====================================================================
     SENTADOS: de vez en cuando alguien comenta lo que está haciendo
     ===================================================================== */
  const sittersChatter = (world, dt) => {
    world.popClock -= dt
    if (world.popClock > 0) return
    world.popClock = 1 + Math.random() * 1.2
    const talkers = world.sitters.filter(s => s.pops && !s.el.classList.contains('has-pop'))
    if (talkers.length) {
      const s = pick(talkers)
      pop(world, s, pick(s.pops), s.tint)
    }
  }

  /** Un fotograma de toda la oficina. */
  const stepWorld = (world, dt) => {
    world.walkers.forEach(w => stepWalker(world, w, dt))
    if (world.bug) stepBug(world, dt)
    if (world.store) {
      stepClerk(world, world.store, dt)
      stepQueue(world, world.store, dt)
    }
    sittersChatter(world, dt)
  }

  PF.define('features.office.behaviors', { stepWorld })
})()
