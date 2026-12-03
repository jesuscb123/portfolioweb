/* =====================================================================
   STACK · LA RED DE APARATOS
   El viaje de una petición por todo lo que sé hacer, en horizontal:
   clientes (web y Android) → backend (Java, Spring Boot, PHP) → IA (Python, FastAPI…).
   Cada área del stack (js/data.js) con `device` es un aparato; el backend es el
   centro y un cable lo une con cada uno de los demás.
   ===================================================================== */
;(function () {
  const { $, $$, esc } = PF.core.dom
  const { wait, debounce } = PF.core.timing
  const { easeInOutQuad } = PF.core.math

  const HUB = 'server'
  const SPOKES = ['pc', 'phone', 'robot']

  /* Dibujo de cada aparato (HTML + CSS en sections.css) */
  const ART = {
    pc: `<span class="art-pc"><span class="pc-screen"><i></i><i></i><i></i><i></i><i></i></span><span class="pc-neck"></span><span class="pc-foot"></span></span>`,
    phone: `<span class="art-phone"><span class="ph-screen"><i class="ph-top"></i><i class="ph-card"></i><i class="ph-card"></i><i class="ph-btn"></i></span></span>`,
    server: `<span class="art-server">${'<span class="sv-unit"><i></i><i></i><b></b></span>'.repeat(3)}</span>`,
    robot: `<span class="art-robot"><i class="rb-ant"></i><span class="rb-head"><i class="rb-eye"></i><i class="rb-eye"></i><i class="rb-mouth"></i></span><span class="rb-body"><i></i></span></span>`
  }
  const ROLE = { pc: 'Cliente web', phone: 'Cliente móvil', server: 'Backend', robot: 'Servicio de IA' }

  /* La petición: cada paso dice qué aparato habla y con qué tecnología.
     { from, to } = el paquete viaja por el cable · { at } = ese aparato "piensa" */
  const FLOW = [
    { from: 'phone', to: 'server', tech: 'Kotlin', text: 'La app Android envía la petición al backend' },
    { at: 'server', tech: 'Spring Boot', text: 'Spring Boot la recibe y valida los datos' },
    { from: 'server', to: 'robot', tech: 'Java', text: 'El backend consulta al servicio de IA' },
    { at: 'robot', tech: 'Python · Pandas', text: 'FastAPI recibe los datos y Pandas los prepara' },
    { at: 'robot', tech: 'IA', text: 'El modelo de IA calcula la predicción' },
    { from: 'robot', to: 'server', tech: 'FastAPI', text: 'FastAPI devuelve la predicción en JSON' },
    { from: 'server', to: 'phone', tech: 'Spring Boot', text: 'El backend responde a la app' },
    { at: 'phone', tech: 'Jetpack Compose', text: 'Compose pinta el resultado en la pantalla' },
    { from: 'pc', to: 'server', tech: 'JavaScript', text: 'Mientras, el panel web pide las estadísticas' },
    { at: 'server', tech: 'PHP', text: 'PHP, en el servidor, consulta los datos y monta la respuesta' },
    { from: 'server', to: 'pc', tech: 'PHP', text: 'El servidor devuelve las estadísticas al panel web' },
    { at: 'pc', tech: 'HTML · CSS · JavaScript', text: 'El navegador las muestra con HTML y CSS, y JavaScript las hace interactivas' }
  ]

  // Pausas de cada paso (ms). Con "menos movimiento" no hay viaje animado, así que se espera más
  const THINK_MS = { motion: 1400, reduced: 1800 }
  const HIT_MS = { motion: 600, reduced: 1600 }
  const DONE_TEXT = '<span class="net-step-n">✓</span>Petición completada: de la app a la IA y de vuelta, pasando por la web.'

  /* ---------- Plantillas ---------- */
  const deviceHTML = area => `<div class="dev dev-${area.device}" data-device="${area.device}" tabindex="0" style="--c:${area.color};--t:${area.text}"
          aria-label="${esc(`${area.name}: ${area.items.map(it => it.name).join(', ')}`)}">
        <span class="dev-role">${esc(ROLE[area.device] || '')}</span>
        <span class="dev-art" aria-hidden="true">${ART[area.device] || ''}</span>
        <span class="dev-name">${esc(area.name)}</span>
        <span class="dev-techs">${area.items
          .map(it => `<span><i>${esc(it.abbr || it.name.slice(0, 2))}</i>${esc(it.name)}</span>`)
          .join('')}</span>
      </div>`

  const stepHTML = (step, i, total) => `<span class="net-step-n">${i + 1}/${total}</span><b>${esc(step.tech)}</b> · ${esc(step.text)}`

  /** Curva suave entre dos puntos: sale en horizontal si están lado a lado, en vertical si están uno encima del otro. */
  const cablePath = (a, b) => {
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    return Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
      ? `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
      : `M ${a.x} ${a.y} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`
  }

  /**
   * Monta la red dentro de #net. Devuelve { start } para dibujar los cables
   * y empezar a vigilar el tamaño cuando el resto de la sección ya está pintado.
   */
  const mount = net => {
    const scene = $('#net-scene')
    const cablesEl = $('#net-cables')
    const devicesEl = $('#net-devices')
    const packet = $('#net-packet')
    const runButton = $('#net-run')
    const stepEl = $('#net-step')
    const reduced = PF.core.env.prefersReducedMotion()
    const timing = reduced ? 'reduced' : 'motion'

    const areas = PF.data.stack.filter(a => a.device)
    const areaByDevice = Object.fromEntries(areas.map(a => [a.device, a]))

    devicesEl.innerHTML = areas.map(deviceHTML).join('')
    const deviceEls = $$('.dev', devicesEl)
    const deviceEl = device => deviceEls.find(el => el.dataset.device === device)

    // Solo los pasos cuyos aparatos existen
    const flow = FLOW.filter(s => (s.at ? deviceEl(s.at) : deviceEl(s.from) && deviceEl(s.to)))
    // Quién habla en cada paso: el color sale de ese aparato
    const speaker = step => areaByDevice[step.at || step.from]

    /* ---------- Cables: del backend a cada aparato ---------- */
    let cables = {}

    /** Centro del dibujo de un aparato, relativo a la escena. */
    const centerOf = el => {
      const s = scene.getBoundingClientRect()
      const r = $('.dev-art', el).getBoundingClientRect()
      return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }
    }

    const drawCables = () => {
      const hub = deviceEl(HUB)
      cablesEl.setAttribute('viewBox', `0 0 ${scene.clientWidth} ${scene.clientHeight}`)
      cables = {}
      if (!hub) {
        cablesEl.innerHTML = ''
        return
      }
      const a = centerOf(hub)
      let html = ''
      SPOKES.forEach(device => {
        const el = deviceEl(device)
        if (!el) return
        const d = cablePath(a, centerOf(el))
        html += `<path class="cable-base" d="${d}"/><path class="cable" data-to="${device}" d="${d}" style="--c:${areaByDevice[device].color}"/>`
      })
      cablesEl.innerHTML = html
      $$('.cable', cablesEl).forEach(path => (cables[path.dataset.to] = path))
    }

    /* ---------- El paquete ---------- */
    /** Mueve el paquete por el cable que une dos aparatos (siempre pasa por el backend). */
    const travel = (from, to, color) =>
      new Promise(resolve => {
        const path = cables[from === HUB ? to : from]
        if (!path || reduced) return resolve()
        const total = path.getTotalLength()
        // Los cables se dibujan desde el backend: si sale de otro aparato, se recorren al revés
        const reverse = from !== HUB
        const duration = Math.max(700, total * 3)
        packet.style.setProperty('--c', color)
        packet.classList.add('is-on')
        path.classList.add('is-hot')
        const start = performance.now()
        const frame = now => {
          const k = Math.min(1, (now - start) / duration)
          const eased = easeInOutQuad(k)
          const p = path.getPointAtLength(total * (reverse ? 1 - eased : eased))
          packet.style.transform = `translate(${p.x}px, ${p.y}px)`
          if (k < 1) requestAnimationFrame(frame)
          else {
            path.classList.remove('is-hot')
            resolve()
          }
        }
        requestAnimationFrame(frame)
      })

    /* ---------- Cada paso ---------- */
    /** Un aparato procesa la petición. */
    const think = async device => {
      const el = deviceEl(device)
      el.classList.add('is-busy', 'is-think')
      await wait(THINK_MS[timing])
      el.classList.remove('is-think')
    }

    /** La petición viaja de un aparato a otro y "golpea" al que la recibe. */
    const send = async (step, color) => {
      deviceEl(step.from).classList.add('is-busy')
      await travel(step.from, step.to, color)
      const target = deviceEl(step.to)
      target.classList.add('is-busy', 'is-hit')
      await wait(HIT_MS[timing])
      target.classList.remove('is-hit')
    }

    const runStep = async (step, i) => {
      stepEl.innerHTML = stepHTML(step, i, flow.length)
      deviceEls.forEach(el => el.classList.remove('is-busy'))
      if (step.at) await think(step.at)
      else await send(step, speaker(step).color)
    }

    /* ---------- Toda la petición ---------- */
    let running = false

    const setRunning = on => {
      running = on
      runButton.disabled = on
      net.classList.toggle('is-running', on)
    }

    const finish = () => {
      packet.classList.remove('is-on')
      deviceEls.forEach(el => el.classList.remove('is-busy'))
      net.classList.remove('is-running')
      stepEl.innerHTML = DONE_TEXT
      $('.net-run-label', runButton).textContent = 'Repetir petición'
      runButton.disabled = false
      running = false
    }

    const runFlow = async () => {
      if (running || !flow.length) return
      setRunning(true)
      for (let i = 0; i < flow.length; i++) await runStep(flow[i], i)
      finish()
    }

    runButton.addEventListener('click', runFlow)
    if (!flow.length) runButton.hidden = true

    /* ---------- Arranque: cables y entrada al hacer scroll ---------- */
    const start = () => {
      drawCables()
      new ResizeObserver(debounce(drawCables, 100)).observe(scene)
      document.fonts?.ready.then(drawCables)
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          seen.disconnect()
          net.classList.add('is-in')
          drawCables()
        },
        { rootMargin: '0px 0px -25% 0px' }
      )
      seen.observe(net)
    }

    return { start }
  }

  PF.define('features.stackNetwork', { mount })
})()
