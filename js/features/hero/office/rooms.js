/* =====================================================================
   OFICINA DEL HERO · CONTENIDO DE CADA SALA
   Cada sala recibe su rectángulo (room) y la parte visible que no tapa el
   móvil (v), y devuelve:
     svg    → sus muebles
     seats  → dónde se sienta cada muñeco: { x, y, angle, cls }
     visit  → el punto al que van los que pasean por la oficina
     arena  → (solo test) la zona por la que corretea el bug
   ===================================================================== */
;(function () {
  const { clamp, toFixed1: f } = PF.core.math
  const { station, plant } = PF.features.office.furniture
  const { STICKY } = PF.features.office.config

  /* ---------- Ideas: pared de post-its, mesa redonda con bombilla y un puf ---------- */
  const stickyWall = (bx, top, bw) => {
    let svg = `<rect x="${f(bx)}" y="${f(top)}" width="${f(bw)}" height="14" rx="2" class="o-board"/>`
    for (let k = 0, n = Math.floor((bw - 8) / 13); k < n; k++)
      svg += `<rect x="${f(bx + 5 + k * 13)}" y="${f(top + (k % 2 ? 4 : 2))}" width="8" height="8" rx="1" fill="${STICKY[(k * 3) % STICKY.length]}"/>`
    return svg
  }

  /** Mesa redonda con la bombilla encendida y gente dándole vueltas a algo. */
  const roundTable = (tx, ty, r, seats) => {
    let svg = ''
    const d = r + 13
    ;[
      [-d, 0, Math.PI / 2],
      [d, 0, -Math.PI / 2],
      [0, d, 0],
      [0, -d, Math.PI]
    ].forEach(([ox, oy, angle]) => {
      svg += `<circle cx="${f(tx + ox * 1.08)}" cy="${f(ty + oy * 1.08)}" r="9" class="o-chair"/>`
      seats.push({ x: tx + ox, y: ty + oy, angle, cls: 'is-talk' })
    })
    svg += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(r)}" class="o-desk"/>
        <rect x="${f(tx - r * 0.6)}" y="${f(ty - r * 0.5)}" width="7" height="7" rx="1" fill="${STICKY[2]}" transform="rotate(-12 ${f(tx)} ${f(ty)})"/>
        <rect x="${f(tx + r * 0.2)}" y="${f(ty + r * 0.15)}" width="7" height="7" rx="1" fill="${STICKY[3]}" transform="rotate(9 ${f(tx)} ${f(ty)})"/>
        <circle cx="${f(tx)}" cy="${f(ty)}" r="11" class="o-bulb-glow"/>
        <circle cx="${f(tx)}" cy="${f(ty)}" r="4.5" class="o-bulb"/>`
    return svg
  }

  const ideas = (room, v) => {
    let svg = ''
    const seats = []
    const top = Math.max(room.y, 0) + 10
    const bx = v.x + v.w * 0.1
    const bw = v.w * 0.8
    svg += stickyWall(bx, top, bw)
    // Alguien señalando los post-its
    seats.push({ x: bx + bw * 0.5, y: top + 36, angle: 0, cls: 'is-point' })
    svg += roundTable(v.x + v.w * 0.45, v.y + v.h * 0.62, clamp(v.w * 0.13, 18, 28), seats)
    svg += `<ellipse cx="${f(v.x + v.w * 0.86)}" cy="${f(v.y + v.h * 0.86)}" rx="14" ry="12" class="o-beanbag"/>`
    svg += plant(v.x + v.w * 0.08, v.y + v.h * 0.9)
    return { svg, seats, visit: { x: bx + bw * 0.22, y: top + 34, angle: 0, point: true } }
  }

  /* ---------- Producción: racks de servidores, puestos y (en escritorio) la tienda ---------- */
  /** Estantería de móviles junto a la puerta lateral. */
  const phoneShelf = (room, shop) => {
    const sx = room.x + 5
    const sy = shop.y - 60
    let svg = `<rect x="${f(sx)}" y="${f(sy)}" width="14" height="36" rx="2" class="o-shelf"/>`
    for (let k = 0; k < 6; k++)
      svg += `<rect x="${f(sx + 2.5 + (k % 2) * 5)}" y="${f(sy + 3 + Math.floor(k / 2) * 11)}" width="4" height="8" rx="1" class="o-phone"/>`
    return svg
  }

  /** Tres racks con LEDs parpadeando (cada LED con su desfase). */
  const serverRacks = (rx, ry) => {
    let svg = ''
    for (let k = 0; k < 3; k++) {
      const y = ry + k * 40
      svg += `<rect x="${f(rx)}" y="${f(y)}" width="18" height="34" rx="2" class="o-rack"/>`
      for (let l = 0; l < 4; l++)
        svg += `<circle cx="${f(rx + 5 + (l % 2) * 8)}" cy="${f(y + 7 + Math.floor(l / 2) * 10)}" r="1.7" class="o-led ${(k + l) % 3 ? '' : 'is-amber'}" style="animation-delay:-${(((k * 4 + l) * 0.37) % 1.4).toFixed(2)}s"/>`
    }
    return svg
  }

  /** Filas de puestos mirando hacia arriba, repartidos en `width` a partir de x. Devuelve el SVG y añade los asientos. */
  const stationRows = ({ x, width, rowsY, screenFor = () => '' }, seats) => {
    let svg = ''
    const cols = clamp(Math.floor(width / 72), 1, 3)
    let k = 0
    rowsY.forEach(y => {
      for (let c = 0; c < cols; c++) {
        const s = station(x + (width * (c + 0.5)) / cols, y, 'up', screenFor(k++))
        svg += s.svg
        seats.push({ ...s.seat, cls: 'is-type' })
      }
    })
    return svg
  }

  const prod = (room, v, shop) => {
    let svg = ''
    const seats = []
    // Con tienda: estantería de móviles junto a la puerta lateral y franja libre para el dependiente
    const left = shop ? 56 : 0
    if (shop) svg += phoneShelf(room, shop)
    const rx = v.x + v.w - 20
    const ry = v.y + v.h * 0.14
    svg += serverRacks(rx, ry)
    svg += stationRows({ x: v.x + left, width: v.w - 34 - left, rowsY: [v.y + v.h * 0.5, v.y + v.h * 0.84] }, seats)
    return { svg, seats, visit: { x: rx - 12, y: ry + 52, angle: Math.PI / 2, point: true } }
  }

  /* ---------- Test: puestos con tests en verde (y alguno en rojo) y un bug suelto ---------- */
  const test = (_room, v) => {
    let svg = ''
    const seats = []
    svg += stationRows(
      { x: v.x, width: v.w - 10, rowsY: [v.y + v.h * 0.36, v.y + v.h * 0.72], screenFor: k => (k % 4 === 1 ? 'is-ko' : 'is-ok') },
      seats
    )
    svg += plant(v.x + v.w - 12, v.y + v.h - 12, 9)
    // Zona por la que corretea el bug (y la tester que lo persigue)
    const arena = { x: v.x + 10, y: v.y + 10, w: Math.max(v.w - 20, 20), h: Math.max(v.h - 20, 20) }
    return { svg, seats, arena, visit: { x: v.x + v.w * 0.5, y: v.y + v.h * 0.14, angle: 0 } }
  }

  /* ---------- Proyectos: tablero kanban y mesa larga compartida ---------- */
  /** Tablero kanban en la pared: TODO, DOING y DONE, con más tarjetas en DONE. */
  const kanban = (kx, ky, kw) => {
    const col = kw / 3
    let svg = `<rect x="${f(kx)}" y="${f(ky)}" width="${f(kw)}" height="36" rx="3" class="o-board"/>`
    ;['TODO', 'DOING', 'DONE'].forEach((name, c) => {
      const x = kx + c * col
      if (c) svg += `<line x1="${f(x)}" y1="${f(ky + 4)}" x2="${f(x)}" y2="${f(ky + 32)}" class="o-kan-line"/>`
      svg += `<text x="${f(x + col / 2)}" y="${f(ky + 9)}" class="o-kan-title">${name}</text>`
      for (let n = 0; n < 3 - c + (c === 2 ? 2 : 0); n++)
        svg += `<rect x="${f(x + 4 + (n % 2) * (col / 2 - 2))}" y="${f(ky + 13 + Math.floor(n / 2) * 10)}" width="${f(col / 2 - 6)}" height="7" rx="1" fill="${STICKY[(c * 2 + n) % STICKY.length]}"/>`
    })
    return svg
  }

  /** Mesa larga con portátiles y sillas a ambos lados. */
  const longTable = (v, seats) => {
    const tw = clamp(v.w * 0.7, 56, 280)
    const th = 24
    const tx = v.x + (v.w - tw) / 2
    const ty = v.y + v.h * 0.6 - th / 2
    const n = Math.max(1, Math.floor(tw / 46))
    let svg = `<rect x="${f(tx)}" y="${f(ty)}" width="${f(tw)}" height="${th}" rx="4" class="o-desk"/>`
    for (let k = 0; k < n; k++) {
      const x = tx + (tw * (k + 0.5)) / n
      svg += `<circle cx="${f(x)}" cy="${f(ty - 15)}" r="9" class="o-chair"/>
          <circle cx="${f(x)}" cy="${f(ty + th + 15)}" r="9" class="o-chair"/>
          <rect x="${f(x - 7)}" y="${f(ty + 2)}" width="14" height="8" rx="1.5" class="o-laptop"/>
          <rect x="${f(x - 7)}" y="${f(ty + th - 10)}" width="14" height="8" rx="1.5" class="o-laptop"/>`
      seats.push({ x, y: ty - 13, angle: Math.PI, cls: 'is-type' }, { x, y: ty + th + 13, angle: 0, cls: 'is-type' })
    }
    return svg
  }

  const proj = (room, v) => {
    let svg = ''
    const seats = []
    const kx = v.x + v.w * 0.42
    const kw = v.w * 0.52
    const ky = Math.max(room.y, 0) + 10
    svg += kanban(kx, ky, kw)
    svg += longTable(v, seats)
    svg += plant(v.x + 12, v.y + v.h - 12, 9)
    return { svg, seats, visit: { x: kx + kw * 0.5, y: ky + 54, angle: 0, point: true } }
  }

  /**
   * Open space: filas de mesas enfrentadas, con un pasillo libre a la altura del hall.
   * Queda detrás del texto, así que solo lleva mobiliario: la gente taparía lo que lees.
   * Por debajo de clearY no hay mesas: ahí va la cola de la tienda.
   */
  const openSpace = (o, hallY, W, H, clearY = Infinity) => {
    let svg = ''
    for (let y = o.y + 70; y < o.y + o.h - 20; y += 118) {
      if (Math.abs(y - 19 - hallY) < 48 || y + 12 > clearY) continue
      for (let x = o.x + 70; x < o.x + o.w - 40; x += 128) {
        if (x < 0 || y < 0 || x > W || y > H + 40) continue
        svg += station(x, y, 'up').svg + station(x, y - 38, 'down').svg
      }
    }
    return svg
  }

  PF.define('features.office.rooms', { compose: { ideas, prod, test, proj }, openSpace })
})()
