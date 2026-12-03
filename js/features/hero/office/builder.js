/* =====================================================================
   OFICINA DEL HERO · CONSTRUCCIÓN DEL MUNDO
   Mide el hero (dónde acaba el texto y dónde está el móvil), coloca las
   salas, dibuja el plano en SVG y crea a los muñequitos. Devuelve `world`,
   el estado que luego anima behaviors.js.
   ===================================================================== */
;(function () {
  const { $, $$, esc } = PF.core.dom
  const { clamp, toFixed1: f } = PF.core.math
  const config = PF.features.office.config
  const { LAYOUT, wideRooms, FLOOR, TINT, OVERFLOW_PX } = config
  const { walls, queueRopes, planSVG, floorSVG } = PF.features.office.furniture
  const { compose, openSpace } = PF.features.office.rooms
  const { personFactory, makeBug, place } = PF.features.office.actors

  const QUEUE_GAP = 32 // separación entre clientes de la cola

  /* =====================================================================
     MEDIDAS DEL HERO
     ===================================================================== */
  /**
   * Medidas del texto y del móvil, relativas al panel del hero.
   * dom = { panel, copy, spot }
   */
  const createMeasurer = ({ panel, copy, spot }) => {
    const range = document.createRange()

    /** Dónde termina el texto, medido desde arriba del panel. */
    const copyBottom = () => copy.getBoundingClientRect().bottom - panel.getBoundingClientRect().top

    /** Ancho que ocuparía la frase más larga de las que van rotando (no se parte en líneas). */
    const widestPhraseRight = right => {
      const phrase = $('#hero-phrase')
      const phrases = PF.data.phrases
      if (!phrase || !phrases?.length) return right
      const probe = document.createElement('span')
      probe.className = 'phrase'
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'
      phrase.parentNode.appendChild(probe)
      const start = phrase.getBoundingClientRect().left
      phrases.forEach(text => {
        probe.innerHTML = text
          .split(' ')
          .map(w => `<span class="w">${esc(w)}</span>`)
          .join('')
        right = Math.max(right, start + probe.getBoundingClientRect().width)
      })
      probe.remove()
      return right
    }

    /**
     * Dónde termina el texto por la derecha, medido desde la izquierda del panel. Tiene en cuenta
     * la frase más larga de las que van rotando, que puede salirse del bloque.
     */
    const textRight = () => {
      let right = copy.getBoundingClientRect().right
      $$('.hero-title .line-in', copy).forEach(el => {
        range.selectNodeContents(el)
        right = Math.max(right, range.getBoundingClientRect().right)
      })
      right = widestPhraseRight(right)
      return right - panel.getBoundingClientRect().left
    }

    /** Caja del móvil relativa al panel: { x, y, r (derecha), b (abajo) }. */
    const phoneBox = () => {
      const p = panel.getBoundingClientRect()
      const s = spot.getBoundingClientRect()
      return { x: s.left - p.left, y: s.top - p.top, r: s.right - p.left, b: s.bottom - p.top }
    }

    return { copyBottom, textRight, phoneBox }
  }

  /* =====================================================================
     GEOMETRÍA
     ===================================================================== */
  /** Disposición de las salas: la de móvil, o la de escritorio empezando en x0. */
  const layoutFor = (narrow, x0) =>
    narrow ? LAYOUT.narrow : { ...LAYOUT.wide, open: { ...LAYOUT.wide.open, w: x0 - 0.005 }, rooms: wideRooms(x0) }

  /** En escritorio el móvil se centra en el pasillo vertical que separa las dos columnas de salas. */
  const centerPhoneInHall = (spot, layout, W, narrow, measure) => {
    spot.style.translate = ''
    if (narrow) return
    const { ideas, proj } = layout.rooms
    const hallX = ((ideas.x + ideas.w + proj.x) / 2) * W
    const s = measure.phoneBox()
    spot.style.translate = `${f(hallX - (s.x + s.r) / 2)}px 0`
  }

  /** Pasa un rectángulo en fracciones a píxeles. Lo que toca el borde inferior se alarga OVERFLOW_PX. */
  const toPixels = (W, H) => r => ({ x: r.x * W, y: r.y * H, w: r.w * W, h: r.h * H + (r.y + r.h >= 1 ? OVERFLOW_PX : 0) })

  /** ¿Ese punto queda tapado por el móvil o pegado al borde? (m = margen alrededor del móvil) */
  const coveredTest = (phone, W, H) => (x, y, m = 6) =>
    (x > phone.x - m && x < phone.r + m && y > phone.y - m && y < phone.b + m) || x < 4 || y < 4 || x > W - 4 || y > H - 4

  /** La parte de la sala que no tapa el móvil (si queda muy estrecha, se usa la sala entera). */
  const visiblePart = (room, phone, W, H) => {
    const x0 = Math.max(room.x + 14, 8)
    const y0 = Math.max(room.y + 14, 8)
    const v = { x: x0, y: y0, w: Math.min(room.x + room.w - 14, W - 8) - x0, h: Math.min(room.y + room.h - 14, H - 8) - y0 }
    if (phone.b < v.y || phone.y > v.y + v.h || phone.r < v.x || phone.x > v.x + v.w) return v
    const left = phone.x - 14 - v.x
    const right = v.x + v.w - (phone.r + 14)
    const best = left >= right ? { ...v, w: left } : { ...v, x: phone.r + 14, w: right }
    return best.w >= 110 ? best : v
  }

  /* =====================================================================
     SALAS
     ===================================================================== */
  /**
   * Coloca cada sala de D.office: suelo, paredes con puerta y muebles.
   * Devuelve todo el SVG por capas y lo que necesitan los muñecos:
   * asientos, puntos de visita, la zona del bug y la tienda.
   */
  const buildRooms = ({ layout, px, visible, hallY, copyBottom, narrow }) => {
    const out = { floors: '', furniture: '', walls: '', doors: '', seated: [], stations: [], arena: null, shop: null }

    const rooms = (PF.data.office || []).filter(r => layout.rooms[r.id] && compose[r.id])
    rooms.forEach(def => {
      const room = px(layout.rooms[def.id])
      const v = visible(room)
      // Las salas de arriba abren la puerta abajo (hacia el pasillo) y al revés
      const side = room.y + room.h / 2 < hallY ? 'bottom' : 'top'
      const wall = side === 'bottom' ? room.y + room.h : room.y
      const door = { side, wall, x: clamp(v.x + v.w * 0.2, room.x + 30, room.x + room.w - 30) }
      const [color, texture] = FLOOR[def.id]
      out.floors += floorSVG(room, color, texture)

      // Producción abre una puerta lateral donde se entregan los móviles (solo en escritorio)
      // Si bajo el texto no cabe la cola (pantallas muy bajas), Producción se queda sin tienda
      const laneY = Math.max(copyBottom + 40, room.y + 90)
      const shopSpec = def.id === 'prod' && !narrow && room.x > 200 && laneY <= room.y + room.h - 48 ? { x: room.x, y: laneY } : null
      const w = walls(room, door, shopSpec)
      out.walls += w.walls
      out.doors += w.door

      const c = compose[def.id](room, v, shopSpec)
      if (shopSpec) out.shop = { ...shopSpec, def, tint: TINT.prod }
      out.furniture += c.svg
      const tint = TINT[def.id]
      c.seats.forEach(s => out.seated.push({ ...s, pops: def.pops, tint }))
      if (c.arena) out.arena = { ...c.arena, tint }
      // Punto de visita de la sala y su puerta (un poco hacia dentro)
      const inward = side === 'bottom' ? -22 : 22
      out.stations.push({
        ...c.visit,
        door: { x: door.x, y: wall + inward },
        pops: def.pops,
        tint
      })
    })
    return out
  }

  /* =====================================================================
     MUÑEQUITOS
     ===================================================================== */
  /** Los sentados en su puesto (menos los que taparía el móvil). */
  const createSitters = (seated, covered, makePerson, people) =>
    seated
      .filter(s => !covered(s.x, s.y))
      .map(s => {
        const p = makePerson(s.cls)
        Object.assign(p, { x: s.x, y: s.y, a: s.angle, pops: s.pops, tint: s.tint })
        people.push(p)
        return p
      })

  /** Los que pasean de sala en sala (2 en móvil, 3 en escritorio), cada uno a su ritmo y por su carril. */
  const createWalkers = (stations, narrow, makePerson, people) =>
    Array.from({ length: stations.length > 1 ? (narrow ? 2 : 3) : 0 }, (_, k) => {
      const p = makePerson('is-mover')
      const at = (k * 2 + 1) % stations.length
      const st = stations[at]
      Object.assign(p, { x: st.x, y: st.y, a: st.angle || 0, at, path: [], wait: 0.6 + k * 1.3, lane: (k - 1) * 8, speed: 42 + k * 4 })
      people.push(p)
      return p
    })

  /** El bug de la sala de test y la tester que lo persigue. */
  const createBugHunt = (arena, makePerson, people) => {
    const bug = makeBug()
    const t = { x: arena.x + arena.w * 0.8, y: arena.y + arena.h * 0.5 }
    Object.assign(bug, { x: t.x, y: t.y, tx: t.x, ty: t.y })
    const chaser = makePerson('is-mover')
    Object.assign(chaser, { x: arena.x + arena.w * 0.2, y: arena.y + arena.h * 0.9, wait: 1.5 })
    people.push(chaser)
    return { bug, chaser }
  }

  /** Tienda: un dependiente coge móviles de la estantería y se los da al primero de la cola. */
  const createStore = (shop, queueLen, slotX, makePerson, people) => {
    const clerk = makePerson('is-mover')
    clerk.el.style.setProperty('--shirt', shop.tint)
    const shelf = { x: shop.x + 26, y: shop.y - 40 }
    Object.assign(clerk, { x: shelf.x, y: shelf.y, a: -Math.PI / 2 })
    people.push(clerk)
    const queue = Array.from({ length: queueLen }, (_, i) => {
      const p = makePerson('is-mover is-idle')
      Object.assign(p, { x: slotX(i), y: shop.y, a: Math.PI / 2, state: 'move' })
      people.push(p)
      return p
    })
    const d = shop.def
    return {
      y: shop.y,
      tint: shop.tint,
      slotX,
      clerk,
      shelf,
      counter: { x: shop.x + 12, y: shop.y },
      hand: { x: shop.x - 12, y: shop.y },
      exitY: shop.y + 28,
      queue,
      leaving: [],
      phase: 'fetch',
      timer: 0.8,
      popClock: 2.5,
      give: d.give || d.pops,
      waiting: d.waiting || [],
      thanks: d.thanks || []
    }
  }

  /* =====================================================================
     TODO JUNTO
     ===================================================================== */
  /**
   * Construye la oficina dentro del hero y devuelve el mundo.
   * dom = { panel, copy, spot, plan, peopleEl }
   */
  const buildWorld = (dom, measure) => {
    const { panel, spot, plan, peopleEl } = dom
    const W = panel.clientWidth
    const H = panel.clientHeight
    const narrow = W < config.NARROW_BELOW_PX
    // Las salas nunca se meten debajo del texto: empiezan a TEXT_GAP_PX de donde acaba
    const textRight = narrow ? 0 : measure.textRight()
    const x0 = Math.max(config.MIN_ROOMS_X, (textRight + config.TEXT_GAP_PX) / W)
    const layout = layoutFor(narrow, x0)
    centerPhoneInHall(spot, layout, W, narrow, measure)

    const phone = measure.phoneBox()
    const hallY = layout.hall * H
    const px = toPixels(W, H)
    const covered = coveredTest(phone, W, H)
    const visible = room => visiblePart(room, phone, W, H)

    // Hasta dónde llega el texto: el fundido que lo protege termina ahí y debajo cabe la cola
    const copyBottom = measure.copyBottom()
    panel.style.setProperty('--fade-end', `${f(copyBottom + 12)}px`)

    const built = buildRooms({ layout, px, visible, hallY, copyBottom, narrow })
    const { shop, arena, seated, stations } = built

    // Cola de clientes: cuántos caben entre el borde y la puerta, y cintas separadoras
    const slotX = i => shop.x - 40 - i * QUEUE_GAP
    const queueLen = shop ? clamp(Math.floor((shop.x - 70) / QUEUE_GAP), 3, 12) : 0
    let furniture = built.furniture
    if (shop) furniture += queueRopes(slotX(queueLen - 1) - 18, shop.x - 24, [shop.y - 15, shop.y + 14])

    furniture = openSpace(px(layout.open), hallY, W, H, shop ? shop.y - 56 : Infinity) + furniture

    plan.innerHTML = planSVG({ W, H: H + OVERFLOW_PX, floors: built.floors, furniture, doors: built.doors, walls: built.walls })

    // Gente: sentados en su puesto, paseando entre salas, una tester persiguiendo un bug y la tienda
    const makePerson = personFactory()
    const people = []
    const sitters = createSitters(seated, covered, makePerson, people)
    const walkers = createWalkers(stations, narrow, makePerson, people)
    const { bug, chaser } = arena ? createBugHunt(arena, makePerson, people) : { bug: null, chaser: null }
    const store = shop ? createStore(shop, queueLen, slotX, makePerson, people) : null

    peopleEl.replaceChildren(...people.map(p => p.el), ...(bug ? [bug.el] : []))
    people.forEach(place)
    if (bug) place(bug)

    return { W, H, hallY, covered, stations, sitters, walkers, bug, chaser, arena, store, copyBottom, textRight, narrow, popClock: 2 }
  }

  PF.define('features.office.builder', { createMeasurer, buildWorld })
})()
