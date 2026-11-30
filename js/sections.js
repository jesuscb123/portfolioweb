/* Navegación, textos enlazados, Stack (metro), Proyectos y Contacto */
;(function () {
  const D = window.PORTFOLIO
  const P = D.profile
  const I = window.ICONS
  const { $, $$, esc } = window.PF
  const PF = window.PF

  /* ---------- Textos y iconos enlazados a los datos ---------- */
  const binds = { ...P, tickerPrefix: D.tickerPrefix, tickerPrefixShort: D.tickerPrefixShort }
  const yearsText = y => `${y} ${y === 1 ? 'año' : 'años'}`
  $$('[data-bind]').forEach(el => {
    const value = binds[el.dataset.bind]
    if (value !== undefined) el.textContent = value
  })
  $$('[data-icon]').forEach(el => {
    el.innerHTML = I[el.dataset.icon] || ''
  })
  document.title = `${P.name} — ${P.role}`
  $('#year').textContent = new Date().getFullYear()

  /* ---------- Navegación ---------- */
  const nav = $('#nav')
  const onScroll = () => nav.setAttribute('data-scrolled', String(window.scrollY > 12))
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // Una "píldora" suave se desliza bajo el enlace señalado
  const links = $('#nav-links')
  const pill = $('.nav-pill', links)
  const movePill = a => {
    if (!a) {
      pill.style.opacity = '0'
      return
    }
    pill.style.width = `${a.offsetWidth}px`
    pill.style.transform = `translateX(${a.offsetLeft}px)`
    pill.style.opacity = '1'
  }
  $$('a', links).forEach(a => {
    a.addEventListener('pointerenter', () => movePill(a))
    a.addEventListener('focus', () => movePill(a))
    a.addEventListener('blur', () => movePill(null))
  })
  links.addEventListener('pointerleave', () => movePill(null))

  // Sección activa
  const sectionLinks = $$('a[data-section]', links)
  const activeObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        sectionLinks.forEach(a => {
          const on = a.dataset.section === entry.target.id
          a.classList.toggle('is-active', on)
          if (on) a.setAttribute('aria-current', 'true')
          else a.removeAttribute('aria-current')
        })
      })
    },
    { rootMargin: '-45% 0px -50% 0px' }
  )
  ;['inicio', 'stack', 'proyectos', 'contacto'].forEach(id => activeObserver.observe(document.getElementById(id)))

  // Menú móvil
  const toggle = $('#nav-toggle')
  const menu = $('#nav-menu')
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
    menu.hidden = !open
    nav.setAttribute('data-scrolled', String(open || window.scrollY > 12))
  }
  toggle.addEventListener('click', () => setMenu(menu.hidden))
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)))
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) {
      setMenu(false)
      toggle.focus()
    }
  })
  window.matchMedia('(min-width: 1024px)').addEventListener('change', e => e.matches && setMenu(false))

  /* ---------- Revelado al hacer scroll ---------- */
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        revealObserver.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -12% 0px' }
  )
  PF.observeReveal = root => $$('.reveal', root).forEach(el => revealObserver.observe(el))

  /* =====================================================================
     STACK — mapa de metro
     ===================================================================== */
  const metro = $('#metro')
  const board = $('#metro-board')
  const mapEl = $('#metro-map')
  const tip = $('#metro-tip')
  const legend = $('#metro-legend')
  const lines = D.stack

  $('#metro-year').textContent = new Date().getFullYear()

  const usedIn = name =>
    D.projects.filter(p => p.tags.some(t => t.toLowerCase() === name.toLowerCase())).map(p => p.name)

  legend.innerHTML = lines
    .map(
      l => `<button class="legend-btn" type="button" data-line="${l.id}" aria-pressed="false" style="--c:${l.color};--t:${l.text}">
        <span class="legend-badge">${esc(l.short)}</span>${esc(l.name)}<span class="legend-count">${l.items.length}</span>
      </button>`
    )
    .join('')

  // Lista para pantallas estrechas
  $('#metro-list').innerHTML = lines
    .map(
      l => `<div class="ml" data-line="${l.id}" style="--c:${l.color}">
        <div class="ml-head"><span class="legend-badge" style="--c:${l.color};--t:${l.text}">${esc(l.short)}</span>${esc(l.name)}</div>
        <ol class="ml-stops">${l.items
          .map(
            it => `<li><span class="ml-name">${esc(it.name)}</span><span class="ml-years">${it.years ? yearsText(it.years) : ''}</span>${it.level ? `<span class="ml-bar"><i style="--w:${it.level}%"></i></span>` : ''}</li>`
          )
          .join('')}</ol>
      </div>`
    )
    .join('')

  // Dibuja el plano con líneas que salen de un intercambiador ("Estás aquí")
  const drawMetro = () => {
    const W = board.clientWidth
    const mode = W < 720 ? 'list' : 'map'
    board.dataset.mode = mode
    hideTip()
    if (mode === 'list') {
      mapEl.innerHTML = ''
      return
    }

    const n = lines.length
    const gap = 96
    const top = 112
    const bottom = 60
    const H = top + (n - 1) * gap + bottom
    const midY = top + ((n - 1) * gap) / 2
    const hubX = 70
    const off = 16
    const maxDy = Math.max(...lines.map((_, i) => Math.abs(top + i * gap - (midY + (i - (n - 1) / 2) * off))))
    const sx = hubX + 30 + maxDy + 70
    const ex = W - 90
    const maxCount = Math.max(...lines.map(l => l.items.length))
    const step = (ex - sx) / Math.max(1, maxCount - 1)

    let paths = ''
    let stations = ''
    let ends = ''

    lines.forEach((l, i) => {
      const y = top + i * gap
      const y0 = midY + (i - (n - 1) / 2) * off
      const dy = Math.abs(y - y0)
      const lastX = sx + (l.items.length - 1) * step
      const d = `M ${hubX} ${y0} H ${hubX + 30} L ${hubX + 30 + dy} ${y} H ${lastX + 44}`
      const delay = i * 0.15

      paths += `<g class="m-line" data-line="${l.id}"><path class="m-path" d="${d}" pathLength="1" stroke="${l.color}" style="--d:${delay}s"/></g>`

      stations += `<g class="m-line" data-line="${l.id}" style="--c:${l.color}">`
      l.items.forEach((it, k) => {
        const x = sx + k * step
        const label = [`${it.name}, línea ${l.name}`, it.years && yearsText(it.years), it.level && `nivel ${it.level} de 100`].filter(Boolean).join(', ')
        stations += `<g class="m-st" tabindex="0" role="button" aria-label="${esc(label)}" data-line="${l.id}" data-k="${k}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">
            <g class="m-st-in" style="--d:${(delay + 0.5 + k * 0.08).toFixed(2)}s">
              <circle class="m-ring" r="15"/>
              <circle class="m-dot" r="9"/>
              <text class="m-label" x="16" y="-2" transform="rotate(-35)">${esc(it.name)}</text>
            </g>
          </g>`
      })
      stations += '</g>'

      ends += `<g class="m-line" data-line="${l.id}"><g class="m-end" style="--d:${(delay + 1.2).toFixed(2)}s" transform="translate(${lastX + 62} ${y})">
          <circle r="14" fill="${l.color}"/>
          <text text-anchor="middle" dominant-baseline="central" fill="${l.text}">${esc(l.short)}</text>
        </g></g>`
    })

    const span = (n - 1) * off
    const hub = `<g class="m-hub">
        <text class="m-hub-tag" x="${hubX}" y="${midY - span / 2 - 40}" text-anchor="middle">ESTÁS AQUÍ</text>
        <rect x="${hubX - 25}" y="${midY - span / 2 - 25}" width="50" height="${span + 50}" rx="25"/>
        <text x="${hubX}" y="${midY}" text-anchor="middle" dominant-baseline="central">${esc(P.initials)}</text>
      </g>`

    mapEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Mapa de mi stack tecnológico">${paths}${ends}${hub}${stations}</svg>`
  }

  // Ficha flotante de cada estación
  let tipFor = null
  function showTip(st) {
    const l = lines.find(x => x.id === st.dataset.line)
    const it = l.items[+st.dataset.k]
    const used = usedIn(it.name)
    const x = +st.dataset.x
    const y = +st.dataset.y
    tipFor = st
    $$('.m-st.is-on', mapEl).forEach(s => s.classList.remove('is-on'))
    st.classList.add('is-on')

    tip.style.setProperty('--c', l.color)
    tip.innerHTML = `
      <span class="tip-line"><i></i>${esc(l.short)} · ${esc(l.name)}</span>
      <b class="tip-name">${esc(it.name)}</b>
      ${it.years || it.level ? `<span class="tip-meta"><span>${it.years ? `${yearsText(it.years)} usándolo` : ''}</span><span>${it.level ? `${it.level}/100` : ''}</span></span>` : ''}
      ${it.level ? `<span class="tip-bar"><i style="width:${it.level}%"></i></span>` : ''}
      <span class="tip-used">${used.length ? `Usado en <b>${used.map(esc).join(', ')}</b>` : `Parada ${+st.dataset.k + 1} de ${l.items.length} en la línea ${esc(l.name)}`}</span>`
    tip.hidden = false

    const tw = 230
    const bw = board.clientWidth
    const left = Math.min(bw - tw / 2 - 12, Math.max(tw / 2 + 12, x))
    const below = y + 26 + tip.offsetHeight < board.clientHeight
    tip.classList.toggle('is-above', !below)
    tip.style.left = `${left}px`
    tip.style.top = below ? `${y + 26}px` : `${y - 26 - tip.offsetHeight}px`
    // La flecha apunta a la estación aunque la ficha se haya desplazado
    tip.style.setProperty('--arrow', `${x - left}px`)
  }
  function hideTip() {
    tip.hidden = true
    if (tipFor) tipFor.classList.remove('is-on')
    tipFor = null
  }

  mapEl.addEventListener('pointerover', e => {
    const st = e.target.closest('.m-st')
    if (st && st !== tipFor) showTip(st)
  })
  mapEl.addEventListener('pointerleave', hideTip)
  mapEl.addEventListener('focusin', e => {
    const st = e.target.closest('.m-st')
    if (st) showTip(st)
  })
  mapEl.addEventListener('focusout', hideTip)
  mapEl.addEventListener('click', e => {
    const st = e.target.closest('.m-st')
    if (st) showTip(st)
  })
  mapEl.addEventListener('keydown', e => {
    const st = e.target.closest('.m-st')
    if (st && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      showTip(st)
    }
    if (e.key === 'Escape') hideTip()
  })

  // Leyenda: enfoca una línea y atenúa las demás
  legend.addEventListener('click', e => {
    const btn = e.target.closest('.legend-btn')
    if (!btn) return
    const id = btn.dataset.line
    const same = metro.dataset.focus === id
    $$('.legend-btn', legend).forEach(b => b.setAttribute('aria-pressed', String(!same && b === btn)))
    $$('.m-line', mapEl).forEach(g => g.classList.toggle('is-focus', !same && g.dataset.line === id))
    $$('.ml', board).forEach(g => (g.hidden = !same && g.dataset.line !== id))
    if (same) delete metro.dataset.focus
    else metro.dataset.focus = id
  })

  drawMetro()
  let lastW = board.clientWidth
  new ResizeObserver(
    PF.debounce(() => {
      if (board.clientWidth === lastW) return
      lastW = board.clientWidth
      drawMetro()
      if (metro.dataset.focus) {
        $$('.m-line', mapEl).forEach(g => g.classList.toggle('is-focus', g.dataset.line === metro.dataset.focus))
      }
    }, 120)
  ).observe(board)

  /* =====================================================================
     PROYECTOS
     ===================================================================== */
  const filters = $('#filters')
  const plist = $('#plist')
  const empty = $('#plist-empty')
  const tags = [...new Set(D.projects.flatMap(p => p.tags))]

  filters.innerHTML = [
    `<button class="chip" type="button" data-tag="*" aria-pressed="true">Todos <sup>${D.projects.length}</sup></button>`,
    ...tags.map(t => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`)
  ].join('')

  plist.innerHTML = D.projects
    .map(
      (p, i) => `<li class="prow reveal" id="project-${p.id}" data-id="${p.id}" data-tags="${esc(p.tags.join('|'))}">
        <span class="prow-num">${String(i + 1).padStart(2, '0')}</span>
        <div class="prow-thumb">${PF.cover(p)}</div>
        <div class="prow-main">
          <h3 class="prow-name">${esc(p.name)}<span class="prow-arrow" aria-hidden="true">${I.arrowUpRight}</span></h3>
          <p class="prow-desc">${esc(p.description)}</p>
        </div>
        <div class="prow-meta">
          <span class="prow-kind">${esc(p.kind)} · ${esc(p.year)}${p.example ? ' <em class="prow-example">Ejemplo</em>' : ''}</span>
          <ul class="prow-tags" aria-label="Tecnologías">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="prow-links">
          ${p.app ? `<button class="plink plink-main" type="button" data-try="${p.id}">Probar la app ${I.arrowUpRight}</button>` : ''}
          ${p.demo ? `<a class="plink plink-main" href="${esc(p.demo)}" target="_blank" rel="noopener">${p.url ? 'Ver web' : 'Ver demo'} ${I.arrowUpRight}<span class="sr-only"> de ${esc(p.name)}</span></a>` : ''}
          ${p.repo ? `<a class="plink" href="${esc(p.repo)}" target="_blank" rel="noopener">${I.github} Código<span class="sr-only"> de ${esc(p.name)}</span></a>` : ''}
        </div>
      </li>`
    )
    .join('')

  $('#hero-project-count').textContent = D.projects.length

  plist.addEventListener('click', e => {
    const btn = e.target.closest('[data-try]')
    if (btn) PF.openApp?.(btn.dataset.try)
  })

  filters.addEventListener('click', e => {
    const chip = e.target.closest('.chip')
    if (!chip) return
    const tag = chip.dataset.tag
    $$('.chip', filters).forEach(c => c.setAttribute('aria-pressed', String(c === chip)))
    let shown = 0
    $$('.prow', plist).forEach(row => {
      const match = tag === '*' || row.dataset.tags.split('|').includes(tag)
      row.classList.toggle('is-hidden', !match)
      row.classList.remove('is-enter')
      if (match) {
        row.classList.add('is-in')
        row.style.setProperty('--i', shown++)
        void row.offsetWidth
        row.classList.add('is-enter')
      }
    })
    empty.hidden = shown > 0
  })

  // Lleva a un proyecto (desde el móvil) y lo resalta
  PF.highlightProject = id => {
    const row = document.getElementById(`project-${id}`)
    if (!row) return
    if (row.classList.contains('is-hidden')) $('.chip[data-tag="*"]', filters).click()
    row.classList.add('is-in')
    row.scrollIntoView({ behavior: PF.reduced() ? 'auto' : 'smooth', block: 'center' })
    row.classList.remove('is-flash')
    void row.offsetWidth
    row.classList.add('is-flash')
    setTimeout(() => row.classList.remove('is-flash'), 2400)
  }

  // Vista previa de la portada que sigue al cursor (escritorio)
  const preview = $('#preview')
  if (PF.fine()) {
    let target = { x: 0, y: 0 }
    let pos = { x: 0, y: 0 }
    let raf = 0
    let active = false

    const loop = () => {
      const vx = target.x - pos.x
      pos.x += vx * 0.16
      pos.y += (target.y - pos.y) * 0.16
      const rot = PF.clamp(vx * 0.06, -10, 10)
      preview.style.transform = `translate(${pos.x + 28}px, ${pos.y - 110}px) rotate(${rot}deg)`
      if (active || Math.abs(vx) > 0.5) raf = requestAnimationFrame(loop)
      else raf = 0
    }

    plist.addEventListener('pointerover', e => {
      const row = e.target.closest('.prow')
      if (!row || window.innerWidth < 900 || e.target.closest('.prow-links')) {
        if (e.target.closest('.prow-links')) preview.classList.remove('is-on')
        return
      }
      const p = D.projects.find(x => x.id === row.dataset.id)
      if (preview.dataset.id !== p.id) {
        preview.innerHTML = PF.cover(p)
        preview.dataset.id = p.id
      }
      if (!active) {
        pos = { x: e.clientX, y: e.clientY }
        target = { ...pos }
      }
      active = true
      preview.classList.add('is-on')
      if (!raf) raf = requestAnimationFrame(loop)
    })
    plist.addEventListener('pointermove', e => {
      target = { x: e.clientX, y: e.clientY }
    })
    plist.addEventListener('pointerleave', () => {
      active = false
      preview.classList.remove('is-on')
    })
  }

  /* =====================================================================
     CONTACTO
     ===================================================================== */
  const mailLink = $('#mail-link')
  mailLink.href = `mailto:${P.email}`

  const copyBtn = $('#copy-mail')
  copyBtn.addEventListener('click', async () => {
    const ok = await PF.copy(P.email)
    if (!ok) return
    copyBtn.classList.add('is-done')
    $('.copy-label', copyBtn).textContent = 'Copiado'
    copyBtn.querySelector('[data-icon]').innerHTML = I.check
    PF.toast('Email copiado al portapapeles')
    setTimeout(() => {
      copyBtn.classList.remove('is-done')
      $('.copy-label', copyBtn).textContent = 'Copiar'
      copyBtn.querySelector('[data-icon]').innerHTML = I.copy
    }, 2200)
  })

  $('#socials').innerHTML = [
    ...D.socials.map(
      s => `<li><a class="social" href="${esc(s.href)}" target="_blank" rel="noopener">${I[s.id] || I.link}${esc(s.label)}</a></li>`
    ),
    `<li><a class="social" href="mailto:${esc(P.email)}">${I.mail}Email</a></li>`
  ].join('')

  $('#contact-phrase-sr').textContent = D.contactPhrases[0]
  PF.wordRotator($('#contact-phrase'), D.contactPhrases, { every: 3000, first: 3000 })

  // Formulario: sin backend, abre el cliente de correo con el mensaje ya escrito
  const form = $('#contact-form')
  const error = $('#form-error')
  form.addEventListener('submit', e => {
    e.preventDefault()
    const fields = $$('input, textarea', form)
    let firstBad = null
    fields.forEach(f => {
      const bad = !f.checkValidity() || !f.value.trim()
      f.closest('.field').classList.toggle('is-invalid', bad)
      f.setAttribute('aria-invalid', String(bad))
      if (bad && !firstBad) firstBad = f
    })
    if (firstBad) {
      error.textContent = firstBad.type === 'email' && firstBad.value ? 'Revisa el email, parece que falta algo.' : 'Completa todos los campos para enviar el mensaje.'
      error.hidden = false
      firstBad.focus()
      return
    }
    error.hidden = true
    const data = new FormData(form)
    const subject = `Contacto desde tu portfolio — ${data.get('name')}`
    const body = `${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`
    window.location.href = `mailto:${P.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    PF.toast('Abriendo tu correo…')
  })
  $$('input, textarea', form).forEach(f =>
    f.addEventListener('input', () => {
      f.closest('.field').classList.remove('is-invalid')
      f.removeAttribute('aria-invalid')
    })
  )

  /* ---------- Activa los revelados ---------- */
  PF.observeReveal(document)
  const metroObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      metro.classList.add('is-in')
      metroObserver.disconnect()
    },
    { rootMargin: '0px 0px -20% 0px' }
  )
  metroObserver.observe(metro)
})()
