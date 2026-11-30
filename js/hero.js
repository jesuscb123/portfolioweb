/* Hero: texto animado, mapa de papel interactivo y splash de entrada */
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
  $('#hero-proof-a-label').textContent = D.profile.years ? 'años programando' : 'tecnologías principales'

  /* =====================================================================
     MAPA DE PAPEL — la misma ciudad del prompt, con calles de código
     ===================================================================== */
  const CITY = { angle: -12, avenueEvery: 4, centerY: 0.55 }
  const plan = $('#map-plan')
  const labelsEl = $('#map-labels')
  const packetsEl = $('#map-packets')
  const mapEl = $('#map')
  const cursor = $('#map-cursor')
  const cursorName = $('b', cursor)

  let city = null
  let packets = []

  const range = reach => Array.from({ length: reach * 2 + 1 }, (_, k) => k - reach)

  // Pseudo-aleatorio estable por manzana: los tonos no cambian entre renders
  const tone = (i, j) => {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
    return n - Math.floor(n)
  }

  const createCity = (width, height, spacing) => {
    const angle = (CITY.angle * Math.PI) / 180
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const center = { x: width / 2, y: height * CITY.centerY }
    const reach = Math.ceil(Math.hypot(width, height) / spacing / 2) + 2

    const toWorld = (i, j) => ({
      x: center.x + i * spacing * cos - j * spacing * sin,
      y: center.y + i * spacing * sin + j * spacing * cos
    })
    const nearestNode = (x, y) => {
      const dx = x - center.x
      const dy = y - center.y
      return { i: Math.round((dx * cos + dy * sin) / spacing), j: Math.round((-dx * sin + dy * cos) / spacing) }
    }
    const inside = (node, margin = spacing) => {
      const p = toWorld(node.i, node.j)
      return p.x > -margin && p.x < width + margin && p.y > -margin && p.y < height + margin
    }
    return { width, height, spacing, center, reach, toWorld, nearestNode, inside }
  }

  const riverPath = (w, h) =>
    `M ${w * 0.36} ${h * 1.04} C ${w * 0.5} ${h * 0.74}, ${w * 0.6} ${h * 0.66}, ${w * 0.74} ${h * 0.5} S ${w * 0.93} ${h * 0.12}, ${w * 1.04} ${h * 0.02}`

  const drawPlan = c => {
    const { width, height, spacing, center, reach } = c
    const lines = range(reach)
    const rad = (CITY.angle * Math.PI) / 180
    const gap = spacing * 0.09
    const far = reach * spacing
    const parks = [
      { x: 0.6, y: 0.4 },
      { x: 0.84, y: 0.82 },
      { x: 0.44, y: 0.62 },
      { x: 0.74, y: 0.12 }
    ].map(p => c.nearestNode(p.x * width, p.y * height))

    let blocks = ''
    lines.forEach(i =>
      lines.forEach(j => {
        const shade = tone(i, j)
        if (shade <= 0.28) return
        const cx = center.x + (i + 0.5) * spacing * Math.cos(rad) - (j + 0.5) * spacing * Math.sin(rad)
        const cy = center.y + (i + 0.5) * spacing * Math.sin(rad) + (j + 0.5) * spacing * Math.cos(rad)
        if (cx < -spacing || cx > width + spacing || cy < -spacing || cy > height + spacing) return
        blocks += `<rect x="${(i * spacing + gap).toFixed(1)}" y="${(j * spacing + gap).toFixed(1)}" width="${(spacing - gap * 2).toFixed(1)}" height="${(spacing - gap * 2).toFixed(1)}" rx="2" fill-opacity="${(0.35 + shade * 0.65).toFixed(2)}"/>`
      })
    )

    const parksSvg = parks
      .map(
        p =>
          `<rect x="${p.i * spacing + gap}" y="${p.j * spacing + gap}" width="${spacing * 2 - gap * 2}" height="${spacing - gap * 2}" rx="3" style="fill:var(--paper-park)"/>
           <rect x="${p.i * spacing + gap}" y="${p.j * spacing + gap}" width="${spacing * 2 - gap * 2}" height="${spacing - gap * 2}" rx="3" fill="url(#map-dots)"/>`
      )
      .join('')

    let streets = ''
    lines.forEach(k => {
      const avenue = k % CITY.avenueEvery === 0
      const stroke = avenue ? spacing * 0.2 : 1
      const color = avenue ? '#FFFFFF' : '#14161B'
      const opacity = avenue ? 1 : 0.07
      streets += `<line x1="${k * spacing}" x2="${k * spacing}" y1="${-far}" y2="${far}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${stroke}"/>`
      streets += `<line x1="${-far}" x2="${far}" y1="${k * spacing}" y2="${k * spacing}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${stroke}"/>`
    })

    // Cada avenida lleva su nombre una vez, como en un plano impreso
    const roads = D.roads || []
    const avenues = lines.filter(k => k % CITY.avenueEvery === 0 && Math.abs(k) < reach - 1)
    const fs = spacing * 0.17
    const names = roads.length
      ? avenues
          .map((k, index) => {
            const vy = (index % 2 ? 1.5 : -2.5) * spacing
            const hx = (index % 2 ? -1.5 : 2.5) * spacing
            return `<text x="${k * spacing}" y="${vy}" transform="rotate(-90 ${k * spacing} ${vy})" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" letter-spacing="0.18em">${esc(roads[index % roads.length].toUpperCase())}</text>
                    <text x="${hx}" y="${k * spacing}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" letter-spacing="0.18em">${esc(roads[(index + 3) % roads.length].toUpperCase())}</text>`
          })
          .join('')
      : ''

    const g = `translate(${center.x} ${center.y}) rotate(${CITY.angle})`
    plan.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" fill="none">
      <defs><pattern id="map-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" fill="#14161B" fill-opacity=".16"/></pattern></defs>
      <g transform="${g}"><g style="fill:var(--paper-block)">${blocks}</g>${parksSvg}</g>
      <path d="${riverPath(width, height)}" style="stroke:var(--paper-water)" stroke-width="${spacing * 0.8}" stroke-linecap="round"/>
      <g transform="${g}">${streets}<g fill="#14161B" fill-opacity=".32" font-family="Inter, sans-serif">${names}</g></g>
    </svg>`
  }

  const drawLabels = () => {
    labelsEl.innerHTML = D.mapLabels
      .map(
        (l, i) =>
          `<span class="map-label" data-i="${i}" style="left:${l.x * 100}%;top:${l.y * 100}%">${esc(l.name)}</span>`
      )
      .join('')
  }

  /* ---------- Paquetes de datos circulando por las calles ---------- */
  const STEPS = [
    { i: 1, j: 0 },
    { i: -1, j: 0 },
    { i: 0, j: 1 },
    { i: 0, j: -1 }
  ]

  const makePackets = c => {
    const count = c.width < 768 ? 6 : 12
    const randomNode = () => {
      for (let k = 0; k < 80; k++) {
        const node = {
          i: Math.floor(Math.random() * c.reach * 2) - c.reach,
          j: Math.floor(Math.random() * c.reach * 2) - c.reach
        }
        if (c.inside(node, -c.spacing)) return node
      }
      return { i: 0, j: 0 }
    }
    packetsEl.innerHTML = Array.from(
      { length: count },
      (_, k) => `<span class="packet ${k % 3 === 1 ? 'is-alt' : k % 3 === 2 ? 'is-acc' : ''}"><i></i></span>`
    ).join('')
    const els = $$('.packet', packetsEl)
    return els.map(el => {
      const from = randomNode()
      const step = STEPS[Math.floor(Math.random() * 4)]
      return { el, from, to: { i: from.i + step.i, j: from.j + step.j }, t: Math.random(), heading: 0 }
    })
  }

  const roam = (c, p) => {
    const back = { i: p.from.i - p.to.i, j: p.from.j - p.to.j }
    const options = STEPS.filter(s => !(s.i === back.i && s.j === back.j))
      .map(s => ({ i: p.to.i + s.i, j: p.to.j + s.j }))
      .filter(n => c.inside(n, -c.spacing * 0.5))
    return options.length ? options[Math.floor(Math.random() * options.length)] : { ...p.from }
  }

  const placePackets = dt => {
    const c = city
    packets.forEach(p => {
      let move = 0.9 * dt
      while (move > 0) {
        const remaining = 1 - p.t
        if (move < remaining) {
          p.t += move
          move = 0
        } else {
          move -= remaining
          p.from = p.to
          p.t = 0
          p.to = roam(c, p)
        }
      }
      const a = c.toWorld(p.from.i, p.from.j)
      const b = c.toWorld(p.to.i, p.to.j)
      const target = Math.atan2(b.y - a.y, b.x - a.x)
      const turn = Math.atan2(Math.sin(target - p.heading), Math.cos(target - p.heading))
      p.heading += dt ? turn * Math.min(1, dt * 10) : turn
      const x = a.x + (b.x - a.x) * p.t
      const y = a.y + (b.y - a.y) * p.t
      p.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${p.heading.toFixed(3)}rad)`
    })
  }

  // Un solo bucle mueve los paquetes; se pausa fuera de pantalla o con la pestaña oculta
  let frame = 0
  let last = 0
  let onScreen = true
  const loop = now => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (city) placePackets(dt)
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

  // El mapa se revela desde el centro del móvil
  const setRevealCenter = () => {
    const p = panel.getBoundingClientRect()
    const s = spot.getBoundingClientRect()
    mapEl.style.setProperty('--cx', `${s.left + s.width / 2 - p.left}px`)
    mapEl.style.setProperty('--cy', `${s.top + s.height / 2 - p.top}px`)
  }

  const build = () => {
    const width = panel.clientWidth
    const height = panel.clientHeight
    const spacing = width >= 1800 ? 58 : width >= 1024 ? 46 : 38
    city = createCity(width, height, spacing)
    drawPlan(city)
    packets = makePackets(city)
    placePackets(0)
    setRevealCenter()
  }

  drawLabels()
  build()
  sync()

  let size = { w: panel.clientWidth, h: panel.clientHeight }
  new ResizeObserver(
    PF.debounce(() => {
      const w = panel.clientWidth
      const h = panel.clientHeight
      // La barra del navegador móvil solo cambia un poco la altura: no hace falta redibujar
      if (w === size.w && Math.abs(h - size.h) < 140) return
      size = { w, h }
      build()
    }, 150)
  ).observe(panel)

  /* ---------- Cursor: "Ir a …" sobre el papel ---------- */
  const labelEls = $$('.map-label', labelsEl)
  let hovered = -1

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
    if (i >= 0) cursorName.textContent = D.mapLabels[i].name
  }

  if (labelEls.length) {
    panel.addEventListener('pointermove', e => {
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
      PF.go(D.mapLabels[hovered].target)
    })
  }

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
