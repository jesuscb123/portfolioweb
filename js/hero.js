/* Hero: texto animado, plano de oficina con muñequitos trabajando y splash de entrada */
;(function () {
  const D = window.PORTFOLIO
  const PF = window.PF
  const { $, $$, esc } = PF

  const root = document.documentElement
  const panel = $('#hero-panel')
  const copy = $('#hero-copy')
  const spot = $('#phone-spot')
  const reduced = PF.reduced()
  const start = PF.start()

  /* =====================================================================
     TEXTO
     ===================================================================== */
  // Frase en color que va cambiando palabra a palabra
  $('#hero-phrase-sr').textContent = D.phrases[0]
  PF.wordRotator($('#hero-phrase'), D.phrases, { every: 2800, first: (start + 1.4 + 2.8) * 1000 })

  // Ticker: en qué estás trabajando ahora mismo
  const slot = $('#ticker-slot')
  slot.innerHTML =
    D.ticker.map(t => `<span class="t-ghost" aria-hidden="true">${esc(t)}</span>`).join('') +
    `<span class="t-live">${esc(D.ticker[0])}</span>`
  if (!reduced && D.ticker.length > 1) {
    let k = 0
    PF.repeatWhileShown(copy, 3200, (start + 3.2) * 1000, () => {
      k = (k + 1) % D.ticker.length
      const old = $('.t-live', slot)
      old.classList.remove('t-live', 't-in')
      old.classList.add('t-out')
      old.addEventListener('animationend', () => old.remove(), { once: true })
      slot.insertAdjacentHTML('beforeend', `<span class="t-live t-in">${esc(D.ticker[k])}</span>`)
    })
  }

  // Pila de tecnologías destacadas
  const tech = D.stack.flatMap(l => l.items.filter(it => it.hero).map(it => ({ ...it, color: l.color, text: l.text })))
  $('#hero-tech').innerHTML = tech
    .map(
      (t, i) =>
        `<span class="tech-dot" title="${esc(t.name)}" style="background:${t.color};color:${t.text};z-index:${tech.length - i}">${esc(t.abbr)}</span>`
    )
    .join('')
  $('#hero-tech').setAttribute('aria-label', `Tecnologías principales: ${tech.map(t => t.name).join(', ')}`)
  $('#hero-tech').setAttribute('role', 'img')

  // Primera cifra: años de experiencia si los has indicado; si no, cuántas tecnologías usas
  const techCount = D.stack.reduce((n, l) => n + l.items.length, 0)
  $('#hero-proof-a').textContent = D.profile.years || techCount
  $('#hero-proof-a-label').textContent = D.profile.years ? 'años programando' : 'tecnologías'

  /* =====================================================================
     OFICINA — plano visto desde arriba con muñequitos trabajando en cada sala
     ===================================================================== */
  const plan = $('#map-plan')
  const labelsEl = $('#map-labels')
  const peopleEl = $('#map-people')
  const mapEl = $('#map')
  const cursor = $('#map-cursor')
  const cursorName = $('b', cursor)

  // Dónde va cada sala (fracción del ancho / alto del hero). Las cuatro miden lo mismo y
  // forman una cuadrícula simétrica de 2 × 2 alrededor del pasillo, en el sentido de las
  // agujas del reloj: ideas → proyectos → test → producción.
  // hall = altura del pasillo por el que se cruzan los muñecos de una sala a otra
  const grid = ({ x0, x1, y0, y1, w, h }) => ({
    ideas: { x: x0, y: y0, w, h },
    proj: { x: x1, y: y0, w, h },
    test: { x: x1, y: y1, w, h },
    prod: { x: x0, y: y1, w, h }
  })
  // En escritorio las salas empiezan en x0, justo a la derecha de donde acaba el texto,
  // y las dos columnas se reparten el ancho que queda hasta el borde
  const wideRooms = x0 => {
    const gap = 0.04
    const w = (0.985 - x0 - gap) / 2
    return grid({ x0, x1: x0 + w + gap, y0: 0.03, y1: 0.57, w, h: 0.4 })
  }
  const LAYOUT = {
    wide: {
      hall: 0.5,
      open: { x: -0.02, y: -0.02, w: 0.46, h: 1.04 },
      rooms: wideRooms(0.465)
    },
    // En móvil el texto va arriba y el móvil debajo: la oficina queda en la mitad inferior
    narrow: {
      hall: 0.77,
      open: { x: -0.02, y: -0.02, w: 1.04, h: 0.52 },
      rooms: grid({ x0: 0.02, x1: 0.52, y0: 0.55, y1: 0.79, w: 0.46, h: 0.2 })
    }
  }

  // Suelo de cada sala: color + textura
  const FLOOR = {
    ideas: ['var(--floor-ideas)', 'o-dots'],
    prod: ['var(--floor-prod)', 'o-tiles'],
    test: ['var(--floor-test)', 'o-tiles'],
    proj: ['var(--floor-proj)', 'o-planks']
  }
  const TINT = { ideas: '#F6B51E', prod: '#2E86AB', test: '#5BAA6E', proj: '#E86A92' }
  const CATCH = ['bug fixed ✓', '¡pillado!', 'issue cerrada']

  const SHIRTS = ['#F6B51E', '#2E86AB', '#E86A92', '#5BAA6E', '#7A5CC2', '#3D4A5C', '#E5734B', '#14161B', '#4FB3BF']
  const SKINS = ['#F2C9A0', '#E0A97E', '#C68863', '#8D5A3B', '#F5D6BA']
  const HAIRS = ['#2B1E16', '#5A3A22', '#14161B', '#A8642A', '#D9B26A', '#8A8F98', '#3A2A1E']
  const STICKY = ['#F6B51E', '#F7D774', '#E86A92', '#7CC4E4', '#9ED39A']

  const f = n => n.toFixed(1)
  const pick = list => list[Math.floor(Math.random() * list.length)]
  const tpl = document.createElement('template')
  const toEl = html => {
    tpl.innerHTML = html.trim()
    return tpl.content.firstChild
  }

  /* ---------- Piezas de mobiliario (SVG) ---------- */
  const DIRS = { up: [0, -1, 0], down: [0, 1, Math.PI], left: [-1, 0, -Math.PI / 2], right: [1, 0, Math.PI / 2] }

  // Puesto de trabajo: silla donde se sienta el muñeco y mesa con pantalla hacia donde mira
  const station = (x, y, dir, screen = '') => {
    const [dx, dy, angle] = DIRS[dir]
    const cx = x + dx * 19
    const cy = y + dy * 19
    const flat = dy !== 0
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

  const plant = (x, y, r = 8) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${r + 3}" class="o-pot"/>
     <circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="o-leaf"/>
     <circle cx="${f(x - r * 0.45)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.55)}" class="o-leaf2"/>
     <circle cx="${f(x + r * 0.4)}" cy="${f(y + r * 0.3)}" r="${f(r * 0.45)}" class="o-leaf2"/>`

  // Paredes con hueco de puerta y su arco de apertura, como en un plano de arquitecto
  // sideDoor (opcional) = segunda puerta en la pared izquierda, a la altura sideDoor.y
  const walls = (r, door, sideDoor) => {
    const x0 = r.x
    const y0 = r.y
    const x1 = r.x + r.w
    const y1 = r.y + r.h
    const hx = door.x - 18
    const line = (a, b, c, d) => `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}"/>`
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

  /* ---------- Contenido de cada sala (v = la parte visible, libre del móvil) ---------- */
  const COMPOSE = {
    ideas(room, v) {
      let svg = ''
      const seats = []
      const top = Math.max(room.y, 0) + 10
      const bx = v.x + v.w * 0.1
      const bw = v.w * 0.8
      // Pared de post-its
      svg += `<rect x="${f(bx)}" y="${f(top)}" width="${f(bw)}" height="14" rx="2" class="o-board"/>`
      for (let k = 0, n = Math.floor((bw - 8) / 13); k < n; k++)
        svg += `<rect x="${f(bx + 5 + k * 13)}" y="${f(top + (k % 2 ? 4 : 2))}" width="8" height="8" rx="1" fill="${STICKY[(k * 3) % STICKY.length]}"/>`
      seats.push({ x: bx + bw * 0.5, y: top + 36, angle: 0, cls: 'is-point' })

      // Mesa redonda con la bombilla encendida y gente dándole vueltas a algo
      const tx = v.x + v.w * 0.45
      const ty = v.y + v.h * 0.62
      const r = PF.clamp(v.w * 0.13, 18, 28)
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

      svg += `<ellipse cx="${f(v.x + v.w * 0.86)}" cy="${f(v.y + v.h * 0.86)}" rx="14" ry="12" class="o-beanbag"/>`
      svg += plant(v.x + v.w * 0.08, v.y + v.h * 0.9)
      return { svg, seats, visit: { x: bx + bw * 0.22, y: top + 34, angle: 0, point: true } }
    },

    prod(room, v, shop) {
      let svg = ''
      const seats = []
      // Con tienda: estantería de móviles junto a la puerta lateral y franja libre para el dependiente
      const left = shop ? 56 : 0
      if (shop) {
        const sx = room.x + 5
        const sy = shop.y - 60
        svg += `<rect x="${f(sx)}" y="${f(sy)}" width="14" height="36" rx="2" class="o-shelf"/>`
        for (let k = 0; k < 6; k++)
          svg += `<rect x="${f(sx + 2.5 + (k % 2) * 5)}" y="${f(sy + 3 + Math.floor(k / 2) * 11)}" width="4" height="8" rx="1" class="o-phone"/>`
      }
      const top = Math.max(room.y, 0) + 10
      // Pantalla grande con la gráfica de tráfico en vivo
      const sw = Math.min(v.w - 50, 130)
      const sx = v.x + 6
      let pts = ''
      for (let k = 0; k <= 12; k++) pts += `${f(sx + 6 + ((sw - 12) * k) / 12)},${f(top + 12 - Math.abs(Math.sin(k * 1.7)) * 6 - (k % 3) * 1.2)} `
      svg += `<rect x="${f(sx)}" y="${f(top)}" width="${f(sw)}" height="20" rx="3" class="o-tv"/>
        <polyline points="${pts}" class="o-spark"/>
        <circle cx="${f(sx + sw - 7)}" cy="${f(top + 6)}" r="2" class="o-led"/>`

      // Racks de servidores con LEDs parpadeando
      const rx = v.x + v.w - 20
      const ry = v.y + v.h * 0.14
      for (let k = 0; k < 3; k++) {
        const y = ry + k * 40
        svg += `<rect x="${f(rx)}" y="${f(y)}" width="18" height="34" rx="2" class="o-rack"/>`
        for (let l = 0; l < 4; l++)
          svg += `<circle cx="${f(rx + 5 + (l % 2) * 8)}" cy="${f(y + 7 + Math.floor(l / 2) * 10)}" r="1.7" class="o-led ${(k + l) % 3 ? '' : 'is-amber'}" style="animation-delay:-${(((k * 4 + l) * 0.37) % 1.4).toFixed(2)}s"/>`
      }

      const uw = v.w - 34 - left
      const cols = PF.clamp(Math.floor(uw / 72), 1, 3)
      ;[0.5, 0.84].forEach(fy => {
        for (let c = 0; c < cols; c++) {
          const s = station(v.x + left + (uw * (c + 0.5)) / cols, v.y + v.h * fy, 'up')
          svg += s.svg
          seats.push({ ...s.seat, cls: 'is-type' })
        }
      })
      return { svg, seats, visit: { x: rx - 12, y: ry + 52, angle: Math.PI / 2, point: true } }
    },

    test(_room, v) {
      let svg = ''
      const seats = []
      const uw = v.w - 10
      const cols = PF.clamp(Math.floor(uw / 72), 1, 3)
      let k = 0
      ;[0.36, 0.72].forEach(fy => {
        for (let c = 0; c < cols; c++) {
          const s = station(v.x + (uw * (c + 0.5)) / cols, v.y + v.h * fy, 'up', k++ % 4 === 1 ? 'is-ko' : 'is-ok')
          svg += s.svg
          seats.push({ ...s.seat, cls: 'is-type' })
        }
      })
      svg += plant(v.x + v.w - 12, v.y + v.h - 12, 9)
      // Zona por la que corretea el bug (y la tester que lo persigue)
      const arena = { x: v.x + 10, y: v.y + 10, w: Math.max(v.w - 20, 20), h: Math.max(v.h - 20, 20) }
      return { svg, seats, arena, visit: { x: v.x + v.w * 0.5, y: v.y + v.h * 0.14, angle: 0 } }
    },

    proj(room, v) {
      let svg = ''
      const seats = []
      // Tablero kanban en la pared
      const kx = v.x + v.w * 0.42
      const kw = v.w * 0.52
      const ky = Math.max(room.y, 0) + 10
      const col = kw / 3
      svg += `<rect x="${f(kx)}" y="${f(ky)}" width="${f(kw)}" height="36" rx="3" class="o-board"/>`
      ;['TODO', 'DOING', 'DONE'].forEach((name, c) => {
        const x = kx + c * col
        if (c) svg += `<line x1="${f(x)}" y1="${f(ky + 4)}" x2="${f(x)}" y2="${f(ky + 32)}" class="o-kan-line"/>`
        svg += `<text x="${f(x + col / 2)}" y="${f(ky + 9)}" class="o-kan-title">${name}</text>`
        for (let n = 0; n < 3 - c + (c === 2 ? 2 : 0); n++)
          svg += `<rect x="${f(x + 4 + (n % 2) * (col / 2 - 2))}" y="${f(ky + 13 + Math.floor(n / 2) * 10)}" width="${f(col / 2 - 6)}" height="7" rx="1" fill="${STICKY[(c * 2 + n) % STICKY.length]}"/>`
      })

      // Mesa larga compartida, con portátiles a ambos lados
      const tw = PF.clamp(v.w * 0.7, 56, 280)
      const th = 24
      const tx = v.x + (v.w - tw) / 2
      const ty = v.y + v.h * 0.6 - th / 2
      const n = Math.max(1, Math.floor(tw / 46))
      svg += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(tw)}" height="${th}" rx="4" class="o-desk"/>`
      for (let k = 0; k < n; k++) {
        const x = tx + (tw * (k + 0.5)) / n
        svg += `<circle cx="${f(x)}" cy="${f(ty - 15)}" r="9" class="o-chair"/>
          <circle cx="${f(x)}" cy="${f(ty + th + 15)}" r="9" class="o-chair"/>
          <rect x="${f(x - 7)}" y="${f(ty + 2)}" width="14" height="8" rx="1.5" class="o-laptop"/>
          <rect x="${f(x - 7)}" y="${f(ty + th - 10)}" width="14" height="8" rx="1.5" class="o-laptop"/>`
        seats.push({ x, y: ty - 13, angle: Math.PI, cls: 'is-type' }, { x, y: ty + th + 13, angle: 0, cls: 'is-type' })
      }
      svg += plant(v.x + 12, v.y + v.h - 12, 9)
      return { svg, seats, visit: { x: kx + kw * 0.5, y: ky + 54, angle: 0, point: true } }
    }
  }

  // Open space: filas de mesas enfrentadas, con un pasillo libre a la altura del hall.
  // Queda detrás del texto, así que solo lleva mobiliario: la gente taparía lo que lees.
  // Por debajo de clearY no hay mesas: ahí va la cola de la tienda
  const composeOpen = (o, hallY, W, H, clearY = Infinity) => {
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

  /* ---------- Muñequitos ---------- */
  let seq = 0
  const makePerson = cls => {
    const k = seq++
    const el = toEl(`<span class="worker ${cls}" style="--shirt:${SHIRTS[(k * 5 + 1) % SHIRTS.length]};--skin:${SKINS[(k * 3 + 2) % SKINS.length]};--hair:${HAIRS[(k * 4 + 1) % HAIRS.length]};--dl:-${((k * 0.61) % 2.4).toFixed(2)}s">
      <span class="w-rot"><i class="w-foot l"></i><i class="w-foot r"></i><i class="w-arm l"></i><i class="w-arm r"></i><i class="w-phone"></i><i class="w-torso"></i><i class="w-head"></i></span>
      <span class="w-pop"></span></span>`)
    return { el, rot: $('.w-rot', el), popEl: $('.w-pop', el), x: 0, y: 0, a: 0, walking: false }
  }
  const makeBug = () => {
    const el = toEl('<span class="bug"><span class="w-rot"><i class="b-legs"></i><i class="b-body"></i></span></span>')
    return { el, rot: $('.w-rot', el), x: 0, y: 0, a: 0 }
  }

  const place = p => {
    p.el.style.transform = `translate(${f(p.x)}px, ${f(p.y)}px)`
    p.rot.style.transform = `rotate(${p.a.toFixed(3)}rad)`
  }
  const turnTo = (p, target, dt) => {
    const diff = Math.atan2(Math.sin(target - p.a), Math.cos(target - p.a))
    p.a += dt ? diff * Math.min(1, dt * 10) : diff
  }
  // Avanza hacia (tx, ty); devuelve true al llegar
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
  const setWalking = (p, on) => {
    if (p.walking === on) return
    p.walking = on
    p.el.classList.toggle('is-walk', on)
  }

  let world = null

  const pop = (p, text, tint) => {
    if (!text || world.covered(p.x, p.y, -4)) return
    const el = p.popEl
    el.textContent = text
    el.style.setProperty('--tint', tint)
    el.classList.remove('is-on')
    void el.offsetWidth
    el.classList.add('is-on')
    p.el.classList.add('has-pop')
    el.onanimationend = () => p.el.classList.remove('has-pop')
  }

  /* ---------- Construir la oficina ---------- */
  // Dónde termina el texto, medido desde arriba del panel
  const copyBottomNow = () => copy.getBoundingClientRect().bottom - panel.getBoundingClientRect().top
  // Dónde termina el texto por la derecha, medido desde la izquierda del panel. Tiene en cuenta
  // la frase más larga de las que van rotando, que no se parte en líneas y puede salirse del bloque
  const range = document.createRange()
  const textRightNow = () => {
    let right = copy.getBoundingClientRect().right
    $$('.hero-title .line-in', copy).forEach(el => {
      range.selectNodeContents(el)
      right = Math.max(right, range.getBoundingClientRect().right)
    })
    const phrase = $('#hero-phrase')
    if (phrase && D.phrases?.length) {
      const probe = document.createElement('span')
      probe.className = 'phrase'
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none'
      phrase.parentNode.appendChild(probe)
      const start = phrase.getBoundingClientRect().left
      D.phrases.forEach(text => {
        probe.innerHTML = text
          .split(' ')
          .map(w => `<span class="w">${esc(w)}</span>`)
          .join('')
        right = Math.max(right, start + probe.getBoundingClientRect().width)
      })
      probe.remove()
    }
    return right - panel.getBoundingClientRect().left
  }
  const copyMoved = () =>
    !world ||
    Math.abs(copyBottomNow() - world.copyBottom) > 4 ||
    (!world.narrow && Math.abs(textRightNow() - world.textRight) > 4)
  const phoneBox = () => {
    const p = panel.getBoundingClientRect()
    const s = spot.getBoundingClientRect()
    return { x: s.left - p.left, y: s.top - p.top, r: s.right - p.left, b: s.bottom - p.top }
  }

  const build = () => {
    const W = panel.clientWidth
    const H = panel.clientHeight
    const narrow = W < 960
    // Las salas nunca se meten debajo del texto: empiezan a 28 px de donde acaba
    const textRight = narrow ? 0 : textRightNow()
    const x0 = Math.max(0.465, (textRight + 28) / W)
    const L = narrow
      ? LAYOUT.narrow
      : { ...LAYOUT.wide, open: { ...LAYOUT.wide.open, w: x0 - 0.005 }, rooms: wideRooms(x0) }
    const phone = phoneBox()
    const hallY = L.hall * H
    // Lo que toca el borde inferior se alarga por si la barra del navegador móvil estira el panel
    const OVER = 160
    const px = r => ({ x: r.x * W, y: r.y * H, w: r.w * W, h: r.h * H + (r.y + r.h >= 1 ? OVER : 0) })
    const covered = (x, y, m = 6) =>
      (x > phone.x - m && x < phone.r + m && y > phone.y - m && y < phone.b + m) || x < 4 || y < 4 || x > W - 4 || y > H - 4

    // La parte de la sala que no tapa el móvil (si queda muy estrecha, se usa la sala entera)
    const visible = room => {
      const x0 = Math.max(room.x + 14, 8)
      const y0 = Math.max(room.y + 14, 8)
      const v = { x: x0, y: y0, w: Math.min(room.x + room.w - 14, W - 8) - x0, h: Math.min(room.y + room.h - 14, H - 8) - y0 }
      if (phone.b < v.y || phone.y > v.y + v.h || phone.r < v.x || phone.x > v.x + v.w) return v
      const left = phone.x - 14 - v.x
      const right = v.x + v.w - (phone.r + 14)
      const best = left >= right ? { ...v, w: left } : { ...v, x: phone.r + 14, w: right }
      return best.w >= 110 ? best : v
    }

    let floors = ''
    let furniture = ''
    let wallSvg = ''
    let doorSvg = ''
    const seated = []
    const stations = []
    const labels = []
    let arena = null
    let shop = null

    // Hasta dónde llega el texto: el fundido que lo protege termina ahí y debajo cabe la cola
    const copyBottom = copyBottomNow()
    panel.style.setProperty('--fade-end', `${f(copyBottom + 12)}px`)

    const rooms = (D.office || []).filter(r => L.rooms[r.id] && COMPOSE[r.id])
    rooms.forEach(def => {
      const room = px(L.rooms[def.id])
      const v = visible(room)
      const side = room.y + room.h / 2 < hallY ? 'bottom' : 'top'
      const wall = side === 'bottom' ? room.y + room.h : room.y
      const door = { side, wall, x: PF.clamp(v.x + v.w * 0.2, room.x + 30, room.x + room.w - 30) }
      const [color, texture] = FLOOR[def.id]
      floors += `<rect x="${f(room.x)}" y="${f(room.y)}" width="${f(room.w)}" height="${f(room.h)}" style="fill:${color}"/>
        <rect x="${f(room.x)}" y="${f(room.y)}" width="${f(room.w)}" height="${f(room.h)}" fill="url(#${texture})"/>`

      // Producción abre una puerta lateral donde se entregan los móviles (solo en escritorio)
      // Si bajo el texto no cabe la cola (pantallas muy bajas), Producción se queda sin tienda
      const laneY = Math.max(copyBottom + 40, room.y + 90)
      const shopSpec =
        def.id === 'prod' && !narrow && room.x > 200 && laneY <= room.y + room.h - 48 ? { x: room.x, y: laneY } : null
      const w = walls(room, door, shopSpec)
      wallSvg += w.walls
      doorSvg += w.door

      const c = COMPOSE[def.id](room, v, shopSpec)
      if (shopSpec) shop = { ...shopSpec, def, tint: TINT.prod }
      furniture += c.svg
      const tint = TINT[def.id]
      c.seats.forEach(s => seated.push({ ...s, pops: def.pops, tint }))
      if (c.arena) arena = { ...c.arena, tint }
      const inward = side === 'bottom' ? -22 : 22
      stations.push({
        ...c.visit,
        door: { x: door.x, y: wall + inward },
        pops: def.pops,
        tint
      })
      // Nombre de la sala en vertical, pegado a una pared: la primera franja que no tape el móvil
      const top = v.y + 40
      const free = x => !covered(x - 11, top + 30, 2) && !covered(x + 11, top + 30, 2)
      const spots = [v.x + 16, room.x + 17, v.x + v.w - 16, room.x + room.w - 17]
      // En producción, el nombre termina antes de la estantería de la tienda
      const bottom = shopSpec ? shopSpec.y - 66 : v.y + v.h - 12
      labels.push({
        name: def.name,
        target: def.target,
        x: spots.find(free) ?? spots[0],
        top,
        max: Math.max(60, bottom - top)
      })
    })

    // Cola de clientes: cuántos caben entre el borde y la puerta, y cintas separadoras
    const GAP = 32
    const slotX = i => shop.x - 40 - i * GAP
    const queueLen = shop ? PF.clamp(Math.floor((shop.x - 70) / GAP), 3, 12) : 0
    if (shop) {
      const from = slotX(queueLen - 1) - 18
      const to = shop.x - 24
      const posts = Math.max(2, Math.round((to - from) / 64) + 1)
      ;[shop.y - 15, shop.y + 14].forEach(y => {
        furniture += `<line x1="${f(from)}" y1="${f(y)}" x2="${f(to)}" y2="${f(y)}" class="o-rope"/>`
        for (let k = 0; k < posts; k++) {
          const x = from + ((to - from) * k) / (posts - 1)
          furniture += `<circle cx="${f(x)}" cy="${f(y)}" r="5" class="o-post-base"/><circle cx="${f(x)}" cy="${f(y)}" r="2.8" class="o-post"/>`
        }
      })
    }

    furniture = composeOpen(px(L.open), hallY, W, H, shop ? shop.y - 56 : Infinity) + furniture
    if (!narrow) furniture += plant(x0 * W - 22, hallY - 40, 10) + plant(x0 * W - 22, hallY + 40, 10)

    plan.innerHTML = `<svg viewBox="0 0 ${W} ${H + OVER}" width="${W}" height="${H + OVER}" fill="none">
      <defs>
        <pattern id="o-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" stroke="#14161B" stroke-opacity=".05"/></pattern>
        <pattern id="o-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" fill="#14161B" fill-opacity=".12"/></pattern>
        <pattern id="o-tiles" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#fff" stroke-opacity=".75"/></pattern>
        <pattern id="o-planks" width="64" height="24" patternUnits="userSpaceOnUse"><path d="M0 12H64M0 24H64M0 0V12M32 12V24" stroke="#14161B" stroke-opacity=".06"/></pattern>
      </defs>
      <rect width="${W}" height="${H + OVER}" fill="url(#o-grid)"/>
      ${floors}
      <g>${furniture}</g>
      <g class="o-door">${doorSvg}</g>
      <g class="o-wall">${wallSvg}</g>
    </svg>`

    // Etiquetas de cada sala (clic = ir a la sección)
    labelsEl.innerHTML = labels
      .map((l, i) => `<span class="map-label" data-i="${i}" data-top="${f(l.top)}" data-max="${f(l.max)}" style="left:${f(l.x)}px;top:${f(l.top)}px">${esc(l.name)}</span>`)
      .join('')

    // Gente: sentados en su puesto, paseando entre salas y una tester persiguiendo un bug
    seq = 0
    const people = []
    const sitters = seated
      .filter(s => !covered(s.x, s.y))
      .map(s => {
        const p = makePerson(s.cls)
        Object.assign(p, { x: s.x, y: s.y, a: s.angle, pops: s.pops, tint: s.tint })
        people.push(p)
        return p
      })

    const walkers = Array.from({ length: stations.length > 1 ? (narrow ? 2 : 3) : 0 }, (_, k) => {
      const p = makePerson('is-mover')
      const at = (k * 2 + 1) % stations.length
      const st = stations[at]
      Object.assign(p, { x: st.x, y: st.y, a: st.angle || 0, at, path: [], wait: 0.6 + k * 1.3, lane: (k - 1) * 8, speed: 42 + k * 4 })
      people.push(p)
      return p
    })

    let bug = null
    let chaser = null
    if (arena) {
      bug = makeBug()
      const t = { x: arena.x + arena.w * 0.8, y: arena.y + arena.h * 0.5 }
      Object.assign(bug, { x: t.x, y: t.y, tx: t.x, ty: t.y })
      chaser = makePerson('is-mover')
      Object.assign(chaser, { x: arena.x + arena.w * 0.2, y: arena.y + arena.h * 0.9, wait: 1.5 })
      people.push(chaser)
    }

    // Tienda: un dependiente coge móviles de la estantería y se los da al primero de la cola
    let store = null
    if (shop) {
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
      store = {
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

    peopleEl.replaceChildren(...people.map(p => p.el), ...(bug ? [bug.el] : []))
    people.forEach(place)
    if (bug) place(bug)

    world = { W, H, hallY, covered, stations, sitters, walkers, bug, chaser, arena, labels, store, copyBottom, textRight, narrow, popClock: 2 }
    renderLabels()
  }

  // Ruta de una sala a otra: salir por la puerta, recorrer el pasillo y entrar por la otra puerta
  const route = (from, to, lane) => {
    const hall = world.hallY + lane
    const path = []
    if (from.door) path.push({ ...from.door }, { x: from.door.x, y: hall })
    if (to.door) path.push({ x: to.door.x, y: hall }, { ...to.door }, { x: to.x, y: to.y })
    else path.push({ x: to.x, y: hall })
    return path
  }

  const stepWalker = (w, dt) => {
    const S = world.stations
    if (w.wait > 0) {
      w.wait -= dt
      if (S[w.at].angle !== undefined) turnTo(w, S[w.at].angle, dt)
      if (w.wait <= 0) {
        let next = w.at
        while (next === w.at) next = Math.floor(Math.random() * S.length)
        w.path = route(S[w.at], S[next], w.lane)
        w.at = next
        w.el.classList.remove('is-point')
        setWalking(w, true)
      }
    } else if (walkTo(w, w.path[0].x, w.path[0].y, w.speed, dt)) {
      w.path.shift()
      if (!w.path.length) {
        const st = S[w.at]
        w.wait = 2.5 + Math.random() * 3.5
        setWalking(w, false)
        w.el.classList.toggle('is-point', !!st.point)
        if (st.pops) pop(w, pick(st.pops), st.tint)
      }
    }
    place(w)
  }

  const randomIn = a => ({ x: a.x + Math.random() * a.w, y: a.y + Math.random() * a.h })

  const stepBug = dt => {
    const { bug, chaser, arena } = world
    if (walkTo(bug, bug.tx, bug.ty, 26, dt)) {
      const t = randomIn(arena)
      bug.tx = t.x
      bug.ty = t.y
    }
    place(bug)

    if (chaser.wait > 0) {
      chaser.wait -= dt
    } else if (Math.hypot(bug.x - chaser.x, bug.y - chaser.y) < 13) {
      setWalking(chaser, false)
      chaser.wait = 1.8
      pop(chaser, pick(CATCH), arena.tint)
      // El bug "reaparece" en otra parte de la sala
      let t = randomIn(arena)
      for (let k = 0; k < 6 && Math.hypot(t.x - chaser.x, t.y - chaser.y) < arena.w * 0.4; k++) t = randomIn(arena)
      Object.assign(bug, { x: t.x, y: t.y, tx: t.x, ty: t.y })
      bug.el.classList.remove('is-new')
      void bug.el.offsetWidth
      bug.el.classList.add('is-new')
    } else {
      setWalking(chaser, true)
      walkTo(chaser, bug.x, bug.y, 31, dt)
    }
    place(chaser)
  }

  /* ---------- Tienda de producción: cola, entrega del móvil y vuelta a la cola ---------- */
  const LEFT = -Math.PI / 2
  const RIGHT = Math.PI / 2

  const stepClerk = (s, dt) => {
    const { clerk } = s
    const front = s.queue[0]
    s.timer -= dt
    if (s.phase === 'fetch') {
      // Va a la estantería y coge un móvil
      const there = walkTo(clerk, s.shelf.x, s.shelf.y, 40, dt)
      setWalking(clerk, !there)
      if (there) {
        turnTo(clerk, LEFT, dt)
        if (s.timer <= 0) {
          clerk.el.classList.add('has-phone')
          s.phase = 'bring'
        }
      }
    } else if (s.phase === 'bring') {
      // Lo lleva a la puerta
      const there = walkTo(clerk, s.counter.x, s.counter.y, 40, dt)
      setWalking(clerk, !there)
      if (there) s.phase = 'call'
    } else {
      turnTo(clerk, LEFT, dt)
      if (s.phase === 'call' && front && front.state === 'ready') {
        front.state = 'approach'
        s.phase = 'serve'
      } else if (s.phase === 'serve' && front.state === 'arrived') {
        clerk.el.classList.add('is-point')
        s.phase = 'give'
        s.timer = 0.9
      } else if (s.phase === 'give' && s.timer <= 0) {
        // Entrega: el móvil pasa de manos y el cliente se va mirándolo
        clerk.el.classList.remove('has-phone', 'is-point')
        front.el.classList.remove('is-idle')
        front.el.classList.add('has-phone')
        pop(clerk, pick(s.give), s.tint)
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
    }
    place(clerk)
  }

  const stepQueue = (s, dt) => {
    s.queue.forEach((p, i) => {
      if (p.state === 'approach') {
        const there = walkTo(p, s.hand.x, s.hand.y, 34, dt)
        setWalking(p, !there)
        if (there) p.state = 'arrived'
      } else if (p.state !== 'arrived') {
        // Avanza hasta su hueco en la cola y espera mirando a la puerta
        const there = walkTo(p, s.slotX(i), s.y, 34, dt)
        setWalking(p, !there)
        if (there) {
          turnTo(p, RIGHT, dt)
          p.state = i === 0 ? 'ready' : 'wait'
        } else p.state = 'move'
      } else turnTo(p, RIGHT, dt)
      place(p)
    })

    s.leaving = s.leaving.filter(p => {
      setWalking(p, true)
      if (walkTo(p, p.path[0].x, p.path[0].y, 40, dt)) p.path.shift()
      if (!p.thanked && p.x < s.hand.x - 70) {
        p.thanked = true
        pop(p, pick(s.thanks), s.tint)
      }
      if (!p.path.length) {
        // Sale por la izquierda y vuelve a entrar como cliente nuevo, al final de la cola
        p.el.classList.remove('has-phone')
        p.el.classList.add('is-idle')
        p.el.style.setProperty('--shirt', pick(SHIRTS))
        p.el.style.setProperty('--hair', pick(HAIRS))
        Object.assign(p, { x: -24, y: s.y, a: RIGHT, state: 'move' })
        s.queue.push(p)
        place(p)
        return false
      }
      place(p)
      return true
    })

    // Alguien de la cola se impacienta de vez en cuando
    s.popClock -= dt
    if (s.popClock <= 0) {
      s.popClock = 2.2 + Math.random() * 2
      const bored = s.queue.filter(p => p.state === 'wait' && !p.el.classList.contains('has-pop'))
      if (bored.length && s.waiting.length) pop(pick(bored), pick(s.waiting), s.tint)
    }
  }

  const tick = dt => {
    // Una vez por segundo: si el texto se ha movido (cargan fuentes o imágenes), se recoloca todo
    world.checkClock = (world.checkClock ?? 1) - dt
    if (world.checkClock <= 0) {
      world.checkClock = 1
      if (copyMoved()) {
        build()
        setRevealCenter()
        return
      }
    }
    world.walkers.forEach(w => stepWalker(w, dt))
    if (world.bug) stepBug(dt)
    if (world.store) {
      stepClerk(world.store, dt)
      stepQueue(world.store, dt)
    }
    // De vez en cuando alguien sentado comenta lo que está haciendo
    world.popClock -= dt
    if (world.popClock <= 0) {
      world.popClock = 1 + Math.random() * 1.2
      const talkers = world.sitters.filter(s => s.pops && !s.el.classList.contains('has-pop'))
      if (talkers.length) {
        const s = pick(talkers)
        pop(s, pick(s.pops), s.tint)
      }
    }
  }

  // Un solo bucle mueve a todos; se pausa fuera de pantalla o con la pestaña oculta
  let frame = 0
  let last = 0
  let onScreen = true
  const loop = now => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (world) tick(dt)
    frame = requestAnimationFrame(loop)
  }
  const sync = () => {
    const run = onScreen && !document.hidden && !reduced
    if (run && !frame) {
      last = performance.now()
      frame = requestAnimationFrame(loop)
    } else if (!run && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  }).observe(panel)
  document.addEventListener('visibilitychange', sync)

  // La oficina se revela desde el centro del móvil
  const setRevealCenter = () => {
    const p = panel.getBoundingClientRect()
    const s = spot.getBoundingClientRect()
    mapEl.style.setProperty('--cx', `${s.left + s.width / 2 - p.left}px`)
    mapEl.style.setProperty('--cy', `${s.top + s.height / 2 - p.top}px`)
  }

  /* ---------- Cursor: "Ir a …" sobre el plano ---------- */
  let labelEls = []
  let hovered = -1

  function renderLabels() {
    labelEls = $$('.map-label', labelsEl)
    hovered = -1
    // Van giradas: el largo del texto pasa a ser su alto, así que empiezan en data-top y bajan desde ahí.
    // Si no caben en el hueco libre (data-max), se encogen un poco
    labelEls.forEach(el => {
      el.style.fontSize = ''
      const max = +el.dataset.max
      if (el.offsetWidth > max) {
        const size = parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize = `${Math.max(11, (size * max) / el.offsetWidth).toFixed(1)}px`
      }
      el.style.top = `${f(+el.dataset.top + el.offsetWidth / 2)}px`
    })
  }

  build()
  setRevealCenter()
  sync()

  let size = { w: panel.clientWidth, h: panel.clientHeight }
  new ResizeObserver(
    PF.debounce(() => {
      const w = panel.clientWidth
      const h = panel.clientHeight
      // En táctil, la barra del navegador solo cambia un poco la altura: no hace falta redibujar
      // (salvo que el texto se haya movido y la cola de la tienda tenga que seguirle)
      if (w === size.w && (h === size.h || (!PF.fine() && Math.abs(h - size.h) < 140)) && !copyMoved()) return
      size = { w, h }
      build()
      setRevealCenter()
    }, 150)
  ).observe(panel)

  // Si el texto cambia de alto o de sitio (p. ej. al cargar las fuentes), la cola se recoloca
  const onCopyResize = () => {
    if (!copyMoved()) return
    size = { w: panel.clientWidth, h: panel.clientHeight }
    build()
    setRevealCenter()
  }
  new ResizeObserver(PF.debounce(onCopyResize, 150)).observe(copy)
  document.fonts?.ready.then(() => {
    renderLabels()
    onCopyResize()
  })

  const onCopy = (x, y) => {
    const r = copy.getBoundingClientRect()
    const m = 28
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m
  }
  const freeAt = e => e.pointerType === 'mouse' && !spot.contains(e.target) && !onCopy(e.clientX, e.clientY)

  const nearestLabel = (x, y) => {
    let best = -1
    let dist = Infinity
    labelEls.forEach((el, i) => {
      const r = el.getBoundingClientRect()
      if (!r.width) return
      const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y)
      if (d < dist) {
        dist = d
        best = i
      }
    })
    return best
  }

  const setHover = i => {
    if (i === hovered) return
    labelEls[hovered]?.classList.remove('is-hover')
    hovered = i
    labelEls[hovered]?.classList.add('is-hover')
    if (i >= 0) cursorName.textContent = world.labels[i].name
  }

  panel.addEventListener('pointermove', e => {
    if (!labelEls.length) return
    const box = panel.getBoundingClientRect()
    const free = freeAt(e) && window.innerWidth >= 960
    cursor.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`
    cursor.style.opacity = free ? '1' : '0'
    panel.style.cursor = free ? 'pointer' : ''
    setHover(free ? nearestLabel(e.clientX, e.clientY) : -1)
  })
  panel.addEventListener('pointerleave', () => {
    cursor.style.opacity = '0'
    setHover(-1)
  })
  panel.addEventListener('click', e => {
    if (!freeAt(e) || hovered < 0 || window.innerWidth < 960) return
    PF.go(world.labels[hovered].target)
  })

  /* =====================================================================
     SPLASH — se encoge hasta la pantalla del móvil y se convierte en la app
     ===================================================================== */
  const splash = $('#splash')
  const splashContent = $('#splash-content')

  const endSplash = () => {
    splash.remove()
    setRevealCenter()
  }

  if (!root.classList.contains('has-splash') || !splash.animate) {
    endSplash()
  } else {
    window.scrollTo(0, 0)
    setTimeout(async () => {
      try {
        const screenEl = $('#phone-screen')
        const r = screenEl.getBoundingClientRect()
        const W = window.innerWidth
        const H = window.innerHeight
        const ease = 'cubic-bezier(.22, 1, .36, 1)'

        // Si la pantalla del móvil no está a la vista, el splash simplemente se desvanece
        if (r.bottom < H + 20 && r.top > -20) {
          const inset = [r.top, W - r.right, H - r.bottom, r.left].map(v => `${Math.round(v)}px`).join(' ')
          const radius = Math.round(parseFloat(getComputedStyle(screenEl).borderTopLeftRadius) || r.width * 0.15)
          splashContent.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.42)', opacity: 0 }], {
            duration: 630,
            easing: ease,
            fill: 'forwards'
          })
          await splash.animate(
            [{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${inset} round ${radius}px)` }],
            { duration: 900, easing: 'cubic-bezier(.76, 0, .24, 1)', fill: 'forwards' }
          ).finished
        }
        await splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished
      } finally {
        endSplash()
      }
    }, 1700)
  }
})()
