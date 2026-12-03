/* Navegación, textos enlazados, Proyectos y Contacto (el Stack está en stack.js) */
;(function () {
  const D = window.PORTFOLIO
  const P = D.profile
  const I = window.ICONS
  const { $, $$, esc } = window.PF
  const PF = window.PF

  /* ---------- Textos y iconos enlazados a los datos ---------- */
  const binds = { ...P, tickerPrefix: D.tickerPrefix, tickerPrefixShort: D.tickerPrefixShort }
  $$('[data-bind]').forEach(el => {
    const value = binds[el.dataset.bind]
    if (value !== undefined) el.textContent = value
  })
  $$('[data-icon]').forEach(el => {
    el.innerHTML = I[el.dataset.icon] || ''
  })
  // Logo de la barra: el mismo avatar que el widget del móvil (o las iniciales si no hay foto)
  $('#brand-mark').innerHTML = PF.avatar('brand-avatar')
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

  // Modo claro / oscuro. El tema inicial lo pone el <head> antes de pintar
  const root = document.documentElement
  const themeBtn = $('#theme-toggle')
  const themeMeta = $('meta[name="theme-color"]')
  const isDark = () => root.dataset.theme === 'dark'
  const syncThemeBtn = () => {
    themeBtn.setAttribute('aria-pressed', String(isDark()))
    themeBtn.title = isDark() ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  }
  const applyTheme = dark => {
    root.dataset.theme = dark ? 'dark' : 'light'
    themeMeta.content = dark ? '#0E1013' : '#F4F0E8'
    syncThemeBtn()
  }
  syncThemeBtn()
  themeBtn.addEventListener('click', () => {
    const dark = !isDark()
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light')
    } catch (e) {}
    if (!document.startViewTransition || PF.reduced()) return applyTheme(dark)
    // El tema nuevo se abre en un círculo que sale del botón
    const r = themeBtn.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    document.startViewTransition(() => applyTheme(dark)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
  })
  // Si nunca se ha pulsado el botón, sigue al sistema cuando este cambia
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let saved = null
    try {
      saved = localStorage.getItem('theme')
    } catch (err) {}
    if (!saved) applyTheme(e.matches)
  })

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

  // Formulario: se envía con Formspree (PF.sendMessage) y avisa aquí mismo de si ha ido bien o no
  const form = $('#contact-form')
  const error = $('#form-error')
  const okMsg = $('#form-ok')
  const sendBtn = $('button[type="submit"]', form)
  const sendLabel = $('.cta-rest', sendBtn)
  let sending = false
  form.addEventListener('submit', async e => {
    e.preventDefault()
    if (sending) return
    okMsg.hidden = true
    const fields = $$('.field input, .field textarea', form)
    let firstBad = null
    fields.forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !PF.isEmail(f.value))
      f.closest('.field').classList.toggle('is-invalid', bad)
      f.setAttribute('aria-invalid', String(bad))
      if (bad && !firstBad) firstBad = f
    })
    if (firstBad) {
      error.textContent =
        firstBad.type === 'email' && firstBad.value.trim()
          ? 'Ese email no tiene un formato válido. Escríbelo así: nombre@dominio.com'
          : 'Completa todos los campos para enviar el mensaje.'
      error.hidden = false
      firstBad.focus()
      return
    }
    error.hidden = true

    const data = new FormData(form)
    const name = data.get('name').trim()
    PF.audioUnlock()
    sending = true
    sendBtn.disabled = true
    sendBtn.setAttribute('aria-busy', 'true')
    sendLabel.textContent = 'Enviando…'
    const res = await PF.sendMessage({
      name,
      email: data.get('email').trim(),
      message: data.get('message').trim(),
      _subject: `Portfolio · Mensaje de ${name}`,
      origen: 'Formulario de contacto de la web',
      _gotcha: data.get('_gotcha') || ''
    })
    sending = false
    sendBtn.disabled = false
    sendBtn.removeAttribute('aria-busy')
    sendLabel.textContent = 'Enviar mensaje'

    if (res.ok) {
      form.reset()
      okMsg.textContent = `¡Mensaje enviado! Gracias, ${name}. Te responderé lo antes posible.`
      okMsg.hidden = false
      PF.playSent()
      PF.sentFX(form, { text: `Gracias, ${name}. Te responderé lo antes posible.` })
    } else {
      error.textContent = res.error
      error.hidden = false
    }
  })
  $$('.field input, .field textarea', form).forEach(f =>
    f.addEventListener('input', () => {
      f.closest('.field').classList.remove('is-invalid')
      f.removeAttribute('aria-invalid')
    })
  )

  /* ---------- Activa los revelados ---------- */
  PF.observeReveal(document)
})()
