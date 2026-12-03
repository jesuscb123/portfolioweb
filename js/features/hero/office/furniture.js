/* =====================================================================
   OFICINA DEL HERO · MOBILIARIO (SVG)
   Piezas sueltas que se combinan en cada sala. Todas devuelven SVG en texto
   (los estilos o-* están en hero.css).
   ===================================================================== */
;(function () {
  const { toFixed1: f } = PF.core.math

  // Hacia dónde mira un puesto: [dx, dy, ángulo del muñeco sentado]
  const DIRS = { up: [0, -1, 0], down: [0, 1, Math.PI], left: [-1, 0, -Math.PI / 2], right: [1, 0, Math.PI / 2] }

  /**
   * Puesto de trabajo: silla donde se sienta el muñeco (en x, y) y mesa con pantalla y
   * teclado hacia donde mira. `screen` añade una clase a la pantalla (is-ok / is-ko).
   * Devuelve { svg, seat }.
   */
  const station = (x, y, dir, screen = '') => {
    const [dx, dy, angle] = DIRS[dir]
    const cx = x + dx * 19
    const cy = y + dy * 19
    const flat = dy !== 0 // mirando arriba/abajo la mesa va en horizontal
    const w = flat ? 46 : 20
    const h = flat ? 20 : 46
    const mw = flat ? 20 : 3.5
    const mh = flat ? 3.5 : 20
    const kw = flat ? 13 : 4
    const kh = flat ? 4 : 13
    const svg = `<circle cx="${f(x - dx * 2)}" cy="${f(y - dy * 2)}" r="9" class="o-chair"/>
      <rect x="${f(cx - w / 2)}" y="${f(cy - h / 2)}" width="${w}" height="${h}" rx="3" class="o-desk"/>
      <rect x="${f(cx + dx * 5 - mw / 2)}" y="${f(cy + dy * 5 - mh / 2)}" width="${mw}" height="${mh}" rx="1.2" class="o-screen ${screen}"/>
      <rect x="${f(cx - dx * 5 - kw / 2)}" y="${f(cy - dy * 5 - kh / 2)}" width="${kw}" height="${kh}" rx="1" class="o-keys"/>`
    return { svg, seat: { x, y, angle } }
  }

  /** Planta en maceta vista desde arriba. */
  const plant = (x, y, r = 8) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${r + 3}" class="o-pot"/>
     <circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="o-leaf"/>
     <circle cx="${f(x - r * 0.45)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.55)}" class="o-leaf2"/>
     <circle cx="${f(x + r * 0.4)}" cy="${f(y + r * 0.3)}" r="${f(r * 0.45)}" class="o-leaf2"/>`

  const line = (a, b, c, d) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}"/>`

  /**
   * Paredes de una sala con hueco de puerta y su arco de apertura, como en un plano de arquitecto.
   * door     = { wall: y de la pared con puerta, side: 'top' | 'bottom', x: centro del hueco }
   * sideDoor = (opcional) segunda puerta en la pared izquierda, a la altura sideDoor.y
   * Devuelve { walls, door } (dos trozos de SVG que van en capas distintas).
   */
  const walls = (r, door, sideDoor) => {
    const x0 = r.x
    const y0 = r.y
    const x1 = r.x + r.w
    const y1 = r.y + r.h
    const hx = door.x - 18
    // Pared horizontal: con hueco si es la de la puerta
    const side = y => (y === door.wall ? line(x0, y, hx, y) + line(door.x + 18, y, x1, y) : line(x0, y, x1, y))
    const s = door.side === 'top' ? 1 : -1
    const wy = door.wall
    let left = line(x0, y0, x0, y1)
    let leftDoor = ''
    if (sideDoor) {
      const dy = sideDoor.y
      left = line(x0, y0, x0, dy - 18) + line(x0, dy + 18, x0, y1)
      // Hoja abierta hacia dentro, apoyada en el lado de abajo del hueco
      leftDoor = `<line x1="${f(x0)}" y1="${f(dy + 18)}" x2="${f(x0 + 36)}" y2="${f(dy + 18)}" class="o-leaf-door"/>
             <path d="M ${f(x0 + 36)} ${f(dy + 18)} A 36 36 0 0 0 ${f(x0)} ${f(dy - 18)}" class="o-swing"/>`
    }
    return {
      walls: side(y0) + side(y1) + left + line(x1, y0, x1, y1),
      door: `<line x1="${f(hx)}" y1="${f(wy)}" x2="${f(hx)}" y2="${f(wy + s * 36)}" class="o-leaf-door"/>
             <path d="M ${f(hx)} ${f(wy + s * 36)} A 36 36 0 0 ${s > 0 ? 0 : 1} ${f(hx + 36)} ${f(wy)}" class="o-swing"/>${leftDoor}`
    }
  }

  /** Cintas separadoras de la cola de la tienda: dos filas de postes unidos, de `from` a `to`. */
  const queueRopes = (from, to, ys) => {
    let svg = ''
    const posts = Math.max(2, Math.round((to - from) / 64) + 1)
    ys.forEach(y => {
      svg += `<line x1="${f(from)}" y1="${f(y)}" x2="${f(to)}" y2="${f(y)}" class="o-rope"/>`
      for (let k = 0; k < posts; k++) {
        const x = from + ((to - from) * k) / (posts - 1)
        svg += `<circle cx="${f(x)}" cy="${f(y)}" r="5" class="o-post-base"/><circle cx="${f(x)}" cy="${f(y)}" r="2.8" class="o-post"/>`
      }
    })
    return svg
  }

  /** El plano completo: patrones de suelo, cuadrícula, suelos, muebles, puertas y paredes. */
  const planSVG = ({ W, H, floors, furniture, doors, walls }) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">
      <defs>
        <pattern id="o-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" style="stroke:var(--ink)" stroke-opacity=".05"/></pattern>
        <pattern id="o-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" style="fill:var(--ink)" fill-opacity=".12"/></pattern>
        <pattern id="o-tiles" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" style="stroke:rgb(var(--card-rgb))" stroke-opacity=".75"/></pattern>
        <pattern id="o-planks" width="64" height="24" patternUnits="userSpaceOnUse"><path d="M0 12H64M0 24H64M0 0V12M32 12V24" style="stroke:var(--ink)" stroke-opacity=".06"/></pattern>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#o-grid)"/>
      ${floors}
      <g>${furniture}</g>
      <g class="o-door">${doors}</g>
      <g class="o-wall">${walls}</g>
    </svg>`

  /** Suelo de una sala: su color y, encima, su textura. */
  const floorSVG = (room, color, texture) => `<rect x="${f(room.x)}" y="${f(room.y)}" width="${f(room.w)}" height="${f(room.h)}" style="fill:${color}"/>
        <rect x="${f(room.x)}" y="${f(room.y)}" width="${f(room.w)}" height="${f(room.h)}" fill="url(#${texture})"/>`

  PF.define('features.office.furniture', { station, plant, walls, queueRopes, planSVG, floorSVG })
})()
