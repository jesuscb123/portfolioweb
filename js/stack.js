/* Stack: el viaje de una petición por todo lo que sé hacer, en horizontal.
   Clientes (web y Android) → backend (Java, Spring Boot) → IA (Python, FastAPI…) */
;(function () {
  const D = window.PORTFOLIO
  const PF = window.PF
  const { $, $$, esc } = PF

  const net = $('#net')
  if (!net) return
  const scene = $('#net-scene')
  const cablesEl = $('#net-cables')
  const devicesEl = $('#net-devices')
  const packet = $('#net-packet')
  const runBtn = $('#net-run')
  const stepEl = $('#net-step')
  const reduced = PF.reduced()

  const areas = D.stack.filter(a => a.device)
  const byDevice = Object.fromEntries(areas.map(a => [a.device, a]))
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

  /* =====================================================================
     APARATOS
     ===================================================================== */
  const ART = {
    pc: `<span class="art-pc"><span class="pc-screen"><i></i><i></i><i></i><i></i><i></i></span><span class="pc-neck"></span><span class="pc-foot"></span></span>`,
    phone: `<span class="art-phone"><span class="ph-screen"><i class="ph-top"></i><i class="ph-card"></i><i class="ph-card"></i><i class="ph-btn"></i></span></span>`,
    server: `<span class="art-server">${'<span class="sv-unit"><i></i><i></i><b></b></span>'.repeat(3)}</span>`,
    robot: `<span class="art-robot"><i class="rb-ant"></i><span class="rb-head"><i class="rb-eye"></i><i class="rb-eye"></i><i class="rb-mouth"></i></span><span class="rb-body"><i></i></span></span>`
  }
  const ROLE = { pc: 'Cliente web', phone: 'Cliente móvil', server: 'Backend', robot: 'Servicio de IA' }

  devicesEl.innerHTML = areas
    .map(
      a => `<div class="dev dev-${a.device}" data-device="${a.device}" tabindex="0" style="--c:${a.color};--t:${a.text}"
          aria-label="${esc(`${a.name}: ${a.items.map(it => it.name).join(', ')}`)}">
        <span class="dev-role">${esc(ROLE[a.device] || '')}</span>
        <span class="dev-art" aria-hidden="true">${ART[a.device] || ''}</span>
        <span class="dev-name">${esc(a.name)}</span>
        <span class="dev-techs">${a.items
          .map(it => `<span><i>${esc(it.abbr || it.name.slice(0, 2))}</i>${esc(it.name)}</span>`)
          .join('')}</span>
      </div>`
    )
    .join('')
  const devEls = $$('.dev', devicesEl)
  const devEl = device => devEls.find(el => el.dataset.device === device)

  /* ---------- Cables: del backend a cada aparato ---------- */
  let cables = {}
  const center = el => {
    const s = scene.getBoundingClientRect()
    const r = $('.dev-art', el).getBoundingClientRect()
    return { x: r.left + r.width / 2 - s.left, y: r.top + r.height / 2 - s.top }
  }
  const drawCables = () => {
    const hub = devEl('server')
    cablesEl.setAttribute('viewBox', `0 0 ${scene.clientWidth} ${scene.clientHeight}`)
    cables = {}
    if (!hub) {
      cablesEl.innerHTML = ''
      return
    }
    const a = center(hub)
    let html = ''
    ;['pc', 'phone', 'robot'].forEach(device => {
      const el = devEl(device)
      if (!el) return
      const b = center(el)
      const mx = (a.x + b.x) / 2
      const my = (a.y + b.y) / 2
      // Curva suave: sale en horizontal si están lado a lado, en vertical si están uno encima del otro
      const d =
        Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
          ? `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
          : `M ${a.x} ${a.y} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`
      html += `<path class="cable-base" d="${d}"/><path class="cable" data-to="${device}" d="${d}" style="--c:${byDevice[device].color}"/>`
    })
    cablesEl.innerHTML = html
    $$('.cable', cablesEl).forEach(p => (cables[p.dataset.to] = p))
  }

  /* =====================================================================
     LA PETICIÓN: cada paso dice qué aparato habla y con qué tecnología
     ===================================================================== */
  const FLOW = [
    {
      from: 'phone', to: 'server', tech: 'Kotlin',
      text: 'La app Android envía la petición al backend'
    },
    {
      at: 'server', tech: 'Spring Boot',
      text: 'Spring Boot la recibe y valida los datos'
    },
    {
      from: 'server', to: 'robot', tech: 'Java',
      text: 'El backend consulta al servicio de IA'
    },
    {
      at: 'robot', tech: 'Python · Pandas',
      text: 'FastAPI recibe los datos y Pandas los prepara'
    },
    {
      at: 'robot', tech: 'IA',
      text: 'El modelo de IA calcula la predicción'
    },
    {
      from: 'robot', to: 'server', tech: 'FastAPI',
      text: 'FastAPI devuelve la predicción en JSON'
    },
    {
      from: 'server', to: 'phone', tech: 'Spring Boot',
      text: 'El backend responde a la app'
    },
    {
      at: 'phone', tech: 'Jetpack Compose',
      text: 'Compose pinta el resultado en la pantalla'
    },
    {
      from: 'pc', to: 'server', tech: 'JavaScript',
      text: 'Mientras, el panel web pide las estadísticas'
    },
    {
      from: 'server', to: 'pc', tech: 'HTML · CSS',
      text: 'El backend responde y la web lo pinta con HTML y CSS'
    }
  ].filter(s => (s.at ? devEl(s.at) : devEl(s.from) && devEl(s.to)))

  // Quién habla en cada paso: el color y la etiqueta salen de ese aparato
  const speaker = s => byDevice[s.at || s.from]

  // Mueve el paquete por el cable que une dos aparatos (siempre pasa por el backend)
  const travel = (from, to, color) =>
    new Promise(resolve => {
      const path = cables[from === 'server' ? to : from]
      if (!path || reduced) return resolve()
      const total = path.getTotalLength()
      const reverse = from !== 'server'
      const duration = Math.max(700, total * 3)
      packet.style.setProperty('--c', color)
      packet.classList.add('is-on')
      path.classList.add('is-hot')
      const start = performance.now()
      const frame = now => {
        const k = Math.min(1, (now - start) / duration)
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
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

  let running = false
  const runFlow = async () => {
    if (running || !FLOW.length) return
    running = true
    runBtn.disabled = true
    net.classList.add('is-running')
    for (let i = 0; i < FLOW.length; i++) {
      const s = FLOW[i]
      const a = speaker(s)
      stepEl.innerHTML = `<span class="net-step-n">${i + 1}/${FLOW.length}</span><b>${esc(s.tech)}</b> · ${esc(s.text)}`
      devEls.forEach(el => el.classList.remove('is-busy'))
      if (s.at) {
        const el = devEl(s.at)
        el.classList.add('is-busy', 'is-think')
        await pause(reduced ? 1800 : 1400)
        el.classList.remove('is-think')
      } else {
        devEl(s.from).classList.add('is-busy')
        await travel(s.from, s.to, a.color)
        devEl(s.to).classList.add('is-busy', 'is-hit')
        await pause(reduced ? 1600 : 600)
        devEl(s.to).classList.remove('is-hit')
      }
    }
    packet.classList.remove('is-on')
    devEls.forEach(el => el.classList.remove('is-busy'))
    net.classList.remove('is-running')
    stepEl.innerHTML = '<span class="net-step-n">✓</span>Petición completada: de la app a la IA y de vuelta, pasando por la web.'
    $('.net-run-label', runBtn).textContent = 'Repetir petición'
    runBtn.disabled = false
    running = false
  }
  runBtn.addEventListener('click', runFlow)
  if (!FLOW.length) runBtn.hidden = true

  /* =====================================================================
     FORMACIÓN Y CERTIFICADOS
     ===================================================================== */
  const I = window.ICONS || {}
  const edu = D.education || []
  const certs = D.certifications || []
  const certArea = [...new Set(certs.map(c => c.title.replace(/^Certificados? (de |en )?/i, '')))].join(' · ')
  const techInfo = Object.fromEntries(
    D.stack.flatMap(a => a.items.map(it => [it.name.toLowerCase(), { abbr: it.abbr, color: a.color, text: a.text }]))
  )

  // Cada tarjeta es un botón que abre su ventana
  const STATUS = {
    done: { cls: 'is-done', label: 'Terminado', color: '#5BAA6E', icon: '✓' },
    now: { cls: 'is-now', label: 'Cursando ahora', color: '#F6B51E', icon: '<i class="live-dot"></i>' },
    cert: { cls: 'is-cert', label: 'Certificados', color: '#2E86AB' }
  }
  const cards = [
    ...edu.map((e, i) => ({ kind: e.status === 'now' ? 'now' : 'done', i, title: e.title })),
    ...(certs.length ? [{ kind: 'cert', title: certArea }] : [])
  ]
  $('#net-edu').innerHTML = cards
    .map((c, k) => {
      const st = STATUS[c.kind]
      const label = c.kind === 'cert' ? (certs.length === 1 ? 'Certificado' : 'Certificados') : st.label
      return `<button class="edu ${st.cls}" type="button" data-k="${k}" aria-haspopup="dialog">
          <span class="edu-icon" aria-hidden="true">${c.kind === 'cert' ? certs.length : st.icon}</span>
          <span class="edu-text"><span class="edu-k">${label}</span><b>${esc(c.title)}</b></span>
          <span class="edu-more" aria-hidden="true">${I.plus || '+'}</span>
        </button>`
    })
    .join('')

  /* ---------- La ventana: crece desde la tarjeta y lo aprendido entra en cascada ---------- */
  const modal = $('#edu-modal')
  const glyph = item => {
    const t = item.tech && techInfo[item.tech.toLowerCase()]
    if (t) return `<span class="em-ic" style="--ic:${t.color};--it:${t.text}">${esc(t.abbr || item.tech.slice(0, 2))}</span>`
    return `<span class="em-ic is-icon">${I[item.icon] || '•'}</span>`
  }

  const modalHtml = c => {
    const st = STATUS[c.kind]
    const head = (status, title, summary) => `<header class="em-head">
        <span class="em-status ${st.cls}">${status}</span>
        <h3 class="em-title" id="edu-modal-title">${esc(title)}</h3>
        ${summary ? `<p class="em-sum">${esc(summary)}</p>` : ''}
        <button class="em-close" type="button" aria-label="Cerrar">${I.close || '×'}</button>
      </header>`

    if (c.kind === 'cert') {
      return `${head(`${certs.length} ${certs.length === 1 ? 'certificado' : 'certificados'}`, `Certificados de ${certArea}`, '')}
        <p class="em-k">Mis certificados</p>
        <ul class="em-certs">${certs
          .map(
            (cert, i) => `<li style="--i:${i}">${
              cert.image
                ? `<a class="em-cert-img" href="${esc(cert.image)}" target="_blank" rel="noopener"><img src="${esc(cert.image)}" alt="${esc(cert.title)}" loading="lazy"></a>`
                : `<span class="em-cert-art" aria-hidden="true"><i></i><i></i><i></i><b></b></span>`
            }<span class="em-cert-name">${esc(cert.title)}</span></li>`
          )
          .join('')}</ul>`
    }

    const e = edu[c.i]
    const status = c.kind === 'now' ? '<i class="live-dot"></i>Cursando ahora' : '✓ Terminado'
    return `${head(status, e.title, e.summary)}
      <p class="em-k">Lo que he aprendido</p>
      <ul class="em-list">${(e.learned || [])
        .map(
          (item, i) => `<li style="--i:${i}">${glyph(item)}<span class="em-item"><b>${esc(item.title)}</b>${
            item.text ? `<span>${esc(item.text)}</span>` : ''
          }</span></li>`
        )
        .join('')}</ul>`
  }

  let opener = null
  const openModal = btn => {
    if (modal.open) return
    const c = cards[+btn.dataset.k]
    opener = btn
    modal.style.setProperty('--c', STATUS[c.kind].color)
    // El foco va a la ventana (no a la X), así no aparece el anillo de foco nada más abrir
    modal.innerHTML = `<div class="em-card" tabindex="-1" autofocus>${modalHtml(c)}</div>`
    modal.showModal()
    document.documentElement.classList.add('has-modal')
    if (reduced || !modal.animate) return
    // Sale desde la tarjeta pulsada y crece hasta el centro
    const from = btn.getBoundingClientRect()
    const to = modal.getBoundingClientRect()
    const dx = from.left + from.width / 2 - (to.left + to.width / 2)
    const dy = from.top + from.height / 2 - (to.top + to.height / 2)
    modal.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0 },
        { transform: 'none', opacity: 1 }
      ],
      { duration: 480, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    )
  }

  let closing = false
  const closeModal = async () => {
    if (!modal.open || closing) return
    closing = true
    modal.classList.add('is-closing')
    if (!reduced && modal.animate && opener) {
      const from = opener.getBoundingClientRect()
      const to = modal.getBoundingClientRect()
      const dx = from.left + from.width / 2 - (to.left + to.width / 2)
      const dy = from.top + from.height / 2 - (to.top + to.height / 2)
      const anim = modal.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0 }
        ],
        { duration: 300, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }
      )
      // Por si la animación no llega a terminar (pestaña en segundo plano…), se cierra igual
      await Promise.race([anim.finished, new Promise(resolve => setTimeout(resolve, 380))])
    }
    modal.close()
    cleanup()
  }
  // Deja la ventana lista para la próxima vez y desbloquea el scroll de la página
  const cleanup = () => {
    modal.getAnimations().forEach(a => a.cancel())
    modal.classList.remove('is-closing')
    document.documentElement.classList.remove('has-modal')
    closing = false
  }
  modal.addEventListener('close', cleanup)
  // Esc: se cierra con la misma animación
  modal.addEventListener('cancel', e => {
    e.preventDefault()
    closeModal()
  })
  // Clic en la X o fuera de la ventana
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('.em-close')) closeModal()
  })
  $('#net-edu').addEventListener('click', e => {
    const btn = e.target.closest('.edu')
    if (btn) openModal(btn)
  })

  /* ---------- Arranque ---------- */
  drawCables()
  new ResizeObserver(PF.debounce(drawCables, 100)).observe(scene)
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
})()
