/* El móvil del hero: tu perfil de Instagram, interactivo */
;(function () {
  const D = window.PORTFOLIO
  const P = D.profile
  const I = window.ICONS
  const PF = window.PF
  const { $, $$, esc } = PF

  const screen = $('#phone-screen')
  const spot = $('#phone-spot')
  const tiltEl = $('#phone-tilt')
  const glare = $('#phone-glare')
  const panel = $('#hero-panel')

  const state = {
    following: false,
    followers: P.followers,
    liked: {},
    saved: {},
    seen: false,
    tab: 'grid',
    post: null
  }

  const projectById = id => D.projects.find(p => p.id === id)
  const likesOf = p => p.likes + (state.liked[p.id] ? 1 : 0)

  /* ---------- Historias: grupos a partir de los datos ---------- */
  const darken = hex => {
    const n = parseInt(hex.slice(1), 16)
    const f = v => Math.max(0, Math.round(v * 0.55))
    return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`
  }

  const groups = D.highlights.map(h => {
    let slides = h.stories || []
    if (h.auto === 'stack') {
      slides = D.stack.map(l => ({
        kicker: `${l.short} · Mi stack`,
        title: l.name,
        list: l.items.map(it => it.name),
        colors: [l.color, darken(l.color)]
      }))
    }
    if (h.auto === 'projects') {
      slides = D.projects.map(p => ({
        cover: p,
        kicker: `${p.kind} · ${p.year}`,
        title: p.name,
        text: p.description,
        cta: { label: 'Ver proyecto', project: p.id }
      }))
    }
    return { ...h, slides }
  })

  /* ---------- Plantillas ---------- */
  const gridHTML = () => {
    if (state.tab === 'tagged') {
      return `<div class="ig-empty"><span class="ig-empty-icon">${I.tagged}</span><b>Fotos y vídeos tuyos</b>Aquí aparecerían las colaboraciones. ¿Hacemos la primera?</div>`
    }
    return `<div class="ig-grid ${state.tab === 'reels' ? 'is-reels' : ''}">
      ${D.projects
        .map(
          (p, i) => `<button class="ig-cell" type="button" data-post="${p.id}" style="--i:${i}" aria-label="Abrir publicación: ${esc(p.name)}">
            ${PF.cover(p)}
            ${state.tab === 'reels' ? `<span class="ig-cell-badge">${I.reels}</span>` : ''}
            <span class="ig-cell-likes">${I.heartFill}<span>${PF.nf.format(likesOf(p))}</span></span>
          </button>`
        )
        .join('')}
    </div>`
  }

  const profileHTML = () => `
    <div class="ig-top">
      <span class="ig-user">${I.lock}<span>${esc(P.username)}</span>${I.chevronDown}</span>
      <div class="ig-top-actions">
        <button class="ig-icon-btn" type="button" data-go="#contacto" aria-label="Nuevo proyecto: ir a contacto">${I.plusSquare}</button>
        <button class="ig-icon-btn" type="button" data-go="#stack" aria-label="Menú: ver mi stack">${I.menu}</button>
      </div>
    </div>

    <div class="ig-head">
      <button class="ig-avatar is-unseen" type="button" data-story="${groups[0]?.id || ''}" aria-label="Ver la historia de ${esc(P.name)}">
        <span class="ring"></span>
        ${PF.avatar()}
      </button>
      <ul class="ig-stats">
        <li><b data-count="${D.projects.length}">0</b><span>posts</span></li>
        <li><b class="js-followers" data-count="${P.followers}">0</b><span>seguidores</span></li>
        <li><b data-count="${P.following}">0</b><span>seguidos</span></li>
      </ul>
    </div>

    <div class="ig-bio">
      <b class="ig-name">${esc(P.name)}</b>
      <span class="ig-cat">${esc(P.role)}</span>
      <p>${P.bio.map(esc).join('<br>')}</p>
      <a class="ig-link" href="${esc(P.link.href)}" target="_blank" rel="noopener">${I.link}${esc(P.link.label)}</a>
    </div>

    <div class="ig-actions">
      <button class="ig-btn ig-follow" type="button" aria-pressed="false"><span class="ig-follow-label">Seguir</span></button>
      <button class="ig-btn" type="button" data-go="#contacto">Mensaje</button>
      <button class="ig-btn ig-btn-sq" type="button" data-go="#proyectos" aria-label="Ver todos los proyectos">${I.userPlus}</button>
    </div>

    <div class="ig-highlights" role="list">
      ${groups
        .map(
          g => `<button class="ig-hl" type="button" role="listitem" data-story="${g.id}" aria-label="Historia destacada: ${esc(g.label)}">
            <span class="ig-hl-ring"><span class="ig-hl-in">${I[g.icon] || I.user}</span></span>
            <span class="ig-hl-label">${esc(g.label)}</span>
          </button>`
        )
        .join('')}
    </div>

    <div class="ig-tabs" role="tablist" aria-label="Contenido del perfil">
      <button class="ig-tab" type="button" role="tab" data-tab="grid" aria-selected="true" aria-label="Publicaciones">${I.grid}</button>
      <button class="ig-tab" type="button" role="tab" data-tab="reels" aria-selected="false" aria-label="Reels">${I.reels}</button>
      <button class="ig-tab" type="button" role="tab" data-tab="tagged" aria-selected="false" aria-label="Etiquetadas">${I.tagged}</button>
    </div>
    <div class="ig-feed" role="tabpanel">${gridHTML()}</div>`

  const postHTML = p => `
    <div class="ig-top ig-post-top">
      <button class="ig-icon-btn ig-back" type="button" aria-label="Volver al perfil">${I.arrowLeft}</button>
      <span class="ig-post-title"><small>${esc(P.username)}</small><b>Publicaciones</b></span>
    </div>
    <article>
      <header class="ig-card-head">
        ${PF.avatar()}
        <span><b>${esc(P.username)}</b><small>${esc(p.kind)}</small></span>
        <button class="ig-icon-btn" type="button" aria-label="Más opciones" data-go="#proyectos">${I.more}</button>
      </header>
      <div class="ig-media" role="img" aria-label="Portada de ${esc(p.name)}. Doble toque para dar me gusta">
        ${PF.cover(p)}
        <span class="ig-burst">${I.heartFill}</span>
      </div>
      <div class="ig-post-actions">
        <button class="ig-like ${state.liked[p.id] ? 'is-on' : ''}" type="button" aria-pressed="${!!state.liked[p.id]}" aria-label="Me gusta">${state.liked[p.id] ? I.heartFill : I.heart}</button>
        <button type="button" data-go="#contacto" aria-label="Comentar: ir a contacto">${I.comment}</button>
        <button class="ig-share" type="button" aria-label="Copiar enlace del proyecto">${I.send}</button>
        <button class="ig-save" type="button" aria-pressed="${!!state.saved[p.id]}" aria-label="Guardar">${state.saved[p.id] ? I.bookmarkFill : I.bookmark}</button>
      </div>
      <p class="ig-likes"><b class="ig-like-count">${PF.nf.format(likesOf(p))}</b> Me gusta</p>
      <p class="ig-caption"><b>${esc(P.username)}</b> ${esc(p.description)} <span class="ig-hashtags">${p.tags.map(t => '#' + esc(t.replace(/[^\wÀ-ÿ]/g, '').toLowerCase())).join(' ')}</span></p>
      <button class="ig-post-cta" type="button" data-project="${p.id}">Ver proyecto completo ${I.arrowRight}</button>
      <time class="ig-post-date">${esc(p.year)}</time>
    </article>`

  /* ---------- Montaje ---------- */
  screen.innerHTML = `
    <div class="ig-status" aria-hidden="true"><span>9:41</span><span class="ig-status-icons">${I.signal}${I.wifi}${I.battery}</span></div>
    <span class="ig-island" aria-hidden="true"></span>
    <div class="ig-views">
      <section class="ig-view ig-profile" aria-label="Perfil de Instagram de ${esc(P.name)}">${profileHTML()}</section>
      <section class="ig-view ig-post" aria-label="Publicación" inert></section>
    </div>
    <nav class="ig-tabbar" aria-label="Barra de la app">
      <button type="button" data-home aria-label="Inicio del perfil">${I.home}</button>
      <button type="button" data-go="#stack" aria-label="Explorar mi stack">${I.search}</button>
      <button type="button" data-go="#contacto" aria-label="Nuevo proyecto: contactar">${I.plusSquare}</button>
      <button type="button" data-tab="reels" aria-label="Reels">${I.reels}</button>
      <button type="button" data-home aria-label="Perfil">${PF.avatar()}</button>
    </nav>
    <div class="ig-snack" role="status" aria-live="polite"></div>
    <div class="ig-story" role="dialog" aria-label="Historias" hidden></div>`

  const profileView = $('.ig-profile', screen)
  const postView = $('.ig-post', screen)
  const storyEl = $('.ig-story', screen)
  const snackEl = $('.ig-snack', screen)

  /* ---------- Snackbar dentro de la app ---------- */
  let snackTimer
  const snack = message => {
    snackEl.textContent = message
    snackEl.classList.add('is-on')
    clearTimeout(snackTimer)
    snackTimer = setTimeout(() => snackEl.classList.remove('is-on'), 2200)
  }

  /* ---------- Corazones flotantes ---------- */
  const floatHearts = (fromEl, count = 7) => {
    if (PF.reduced()) return
    const s = screen.getBoundingClientRect()
    const r = fromEl.getBoundingClientRect()
    const x = r.left + r.width / 2 - s.left
    const y = r.top + r.height / 2 - s.top
    for (let k = 0; k < count; k++) {
      const h = document.createElement('span')
      h.className = 'ig-float'
      h.innerHTML = I.heartFill
      h.style.left = `${x + (Math.random() - 0.5) * r.width * 0.6}px`
      h.style.top = `${y}px`
      h.style.setProperty('--dx', `${(Math.random() - 0.5) * 90}px`)
      h.style.setProperty('--s', (0.7 + Math.random() * 0.8).toFixed(2))
      h.style.setProperty('--r', `${(Math.random() - 0.5) * 50}deg`)
      h.style.animationDelay = `${k * 60}ms`
      if (k % 3 === 1) h.style.color = '#F6B51E'
      screen.appendChild(h)
      h.addEventListener('animationend', () => h.remove())
    }
  }

  /* ---------- Contadores ---------- */
  const startCounters = () => {
    $$('[data-count]', profileView).forEach((el, i) => {
      setTimeout(() => PF.countUp(el, +el.dataset.count, 1300), i * 120)
    })
  }

  const setFollowers = () => {
    const el = $('.js-followers', profileView)
    el.textContent = PF.nf.format(state.followers)
    el.classList.remove('bump')
    void el.offsetWidth
    el.classList.add('bump')
  }

  /* ---------- Seguir ---------- */
  const toggleFollow = btn => {
    state.following = !state.following
    state.followers += state.following ? 1 : -1
    btn.classList.toggle('is-following', state.following)
    btn.setAttribute('aria-pressed', String(state.following))
    $('.ig-follow-label', btn).innerHTML = state.following ? `Siguiendo` : 'Seguir'
    if (state.following) btn.insertAdjacentHTML('beforeend', I.chevronDown)
    else $('svg', btn)?.remove()
    setFollowers()
    if (state.following) {
      floatHearts(btn, 9)
      snack(`Ahora sigues a ${P.username} ✨`)
    } else {
      snack(`Has dejado de seguir a ${P.username}`)
    }
  }

  /* ---------- Pestañas ---------- */
  const setTab = tab => {
    state.tab = tab
    $$('.ig-tab', profileView).forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === tab)))
    $('.ig-feed', profileView).innerHTML = gridHTML()
  }

  /* ---------- Publicación ---------- */
  let lastCell = null
  const openPost = id => {
    const p = projectById(id)
    if (!p) return
    state.post = id
    postView.innerHTML = postHTML(p)
    postView.scrollTop = 0
    screen.classList.add('is-post')
    postView.inert = false
    profileView.inert = true
    setTimeout(() => $('.ig-back', postView)?.focus({ preventScroll: true }), 50)
  }

  const closePost = () => {
    if (!state.post) return
    state.post = null
    screen.classList.remove('is-post')
    postView.inert = true
    profileView.inert = false
    $$('.ig-cell-likes span', profileView).forEach((span, i) => (span.textContent = PF.nf.format(likesOf(D.projects[i]))))
    lastCell?.focus({ preventScroll: true })
  }

  const setLike = (p, on) => {
    state.liked[p.id] = on
    const btn = $('.ig-like', postView)
    btn.classList.toggle('is-on', on)
    btn.setAttribute('aria-pressed', String(on))
    btn.innerHTML = on ? I.heartFill : I.heart
    btn.classList.remove('pop')
    void btn.offsetWidth
    btn.classList.add('pop')
    $('.ig-like-count', postView).textContent = PF.nf.format(likesOf(p))
  }

  const burst = () => {
    const b = $('.ig-burst', postView)
    b.classList.remove('is-on')
    void b.offsetWidth
    b.classList.add('is-on')
  }

  // Doble toque en la imagen = me gusta (como en la app)
  let lastTap = 0
  postView.addEventListener('pointerup', e => {
    const media = e.target.closest('.ig-media')
    if (!media) return
    const now = performance.now()
    if (now - lastTap < 320) {
      const p = projectById(state.post)
      burst()
      if (!state.liked[p.id]) setLike(p, true)
      lastTap = 0
    } else {
      lastTap = now
    }
  })

  /* ---------- Historias ---------- */
  const DURATION = 5000
  const story = { group: null, index: 0, elapsed: 0, paused: false, raf: 0, last: 0, opener: null, liked: false }

  const slideHTML = s => {
    const colors = s.colors || ['#F6B51E', '#E4572E']
    return `<div class="st-slide ${s.cover ? 'is-cover' : ''}" style="--s1:${colors[0]};--s2:${colors[1]}">
      ${s.cover ? `<div class="st-cover">${PF.cover(s.cover)}</div>` : ''}
      ${s.photo ? PF.avatar('st-photo') : ''}
      <div class="st-body">
        ${s.kicker ? `<span class="st-kicker">${esc(s.kicker)}</span>` : ''}
        <h3 class="st-title">${esc(s.title)}</h3>
        ${s.text ? `<p class="st-text">${esc(s.text)}</p>` : ''}
        ${s.list ? `<ul class="st-list">${s.list.map((x, i) => `<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>` : ''}
        ${s.cta ? `<button class="st-cta" type="button" data-href="${esc(s.cta.href || '')}" data-project="${esc(s.cta.project || '')}">${esc(s.cta.label)} ${I.arrowUpRight}</button>` : ''}
      </div>
    </div>`
  }

  const renderStory = () => {
    const g = story.group
    storyEl.innerHTML = `
      <div class="st-bars">${g.slides.map((_, i) => `<span class="st-bar ${i < story.index ? 'is-done' : ''}"><i></i></span>`).join('')}</div>
      <div class="st-head">
        ${PF.avatar()}
        <span><b>${esc(P.username)}</b> <small>${esc(g.label)}</small> <small class="st-pause">· en pausa</small></span>
        <button class="st-close" type="button" aria-label="Cerrar historias">${I.close}</button>
      </div>
      <div class="st-stage">
        ${slideHTML(g.slides[story.index])}
        <button class="st-zone st-prev" type="button" aria-label="Historia anterior"></button>
        <button class="st-zone st-next" type="button" aria-label="Historia siguiente"></button>
      </div>
      <div class="st-foot">
        <button class="st-reply" type="button" data-go="#contacto">Enviar mensaje…</button>
        <button class="st-like ${story.liked ? 'is-on' : ''}" type="button" aria-pressed="${story.liked}" aria-label="Me gusta la historia">${story.liked ? I.heartFill : I.heart}</button>
        <button type="button" class="st-send" aria-label="Copiar mi email">${I.send}</button>
      </div>`
    story.bar = $$('.st-bar i', storyEl)[story.index]
  }

  const tick = now => {
    if (!story.paused && !document.hidden) story.elapsed += now - story.last
    story.last = now
    if (story.bar) story.bar.style.transform = `scaleX(${Math.min(1, story.elapsed / DURATION)})`
    if (story.elapsed >= DURATION) {
      nextSlide()
    }
    if (story.group) story.raf = requestAnimationFrame(tick)
  }

  const goSlide = i => {
    story.index = i
    story.elapsed = 0
    story.liked = false
    const focused = document.activeElement
    const zone = focused && focused.classList.contains('st-zone') ? focused.className : null
    renderStory()
    if (zone) $(`.${zone.split(' ').join('.')}`, storyEl)?.focus({ preventScroll: true })
  }

  const nextSlide = () => {
    const g = story.group
    if (story.index < g.slides.length - 1) goSlide(story.index + 1)
    else {
      // Al acabar un grupo pasa al siguiente destacado, como en la app
      const gi = groups.indexOf(g)
      if (story.fromHighlights && gi < groups.length - 1) {
        story.group = groups[gi + 1]
        goSlide(0)
      } else closeStory()
    }
  }

  const prevSlide = () => {
    if (story.index > 0) goSlide(story.index - 1)
    else goSlide(0)
  }

  const openStory = (id, opener) => {
    const g = groups.find(x => x.id === id)
    if (!g || !g.slides.length) return
    story.group = g
    story.opener = opener
    story.fromHighlights = opener?.classList.contains('ig-hl')
    story.paused = false
    storyEl.hidden = false
    storyEl.classList.remove('is-closing', 'is-paused')
    goSlide(0)
    story.last = performance.now()
    cancelAnimationFrame(story.raf)
    story.raf = requestAnimationFrame(tick)
    $('.st-close', storyEl).focus({ preventScroll: true })

    if (id === groups[0].id && !state.seen) {
      state.seen = true
      const av = $('.ig-avatar', profileView)
      av.classList.remove('is-unseen')
      av.classList.add('is-seen')
    }
  }

  const closeStory = () => {
    if (!story.group) return
    cancelAnimationFrame(story.raf)
    story.group = null
    if (PF.reduced()) {
      storyEl.hidden = true
    } else {
      storyEl.classList.add('is-closing')
      storyEl.addEventListener('animationend', () => (storyEl.hidden = true), { once: true })
    }
    story.opener?.focus({ preventScroll: true })
  }

  // Mantener pulsado = pausa; toque corto = anterior / siguiente
  let holdTimer = 0
  let held = false
  const pause = on => {
    story.paused = on
    storyEl.classList.toggle('is-paused', on)
  }
  storyEl.addEventListener('pointerdown', e => {
    if (!e.target.closest('.st-zone')) return
    held = false
    holdTimer = setTimeout(() => {
      held = true
      pause(true)
    }, 200)
  })
  const release = () => {
    clearTimeout(holdTimer)
    if (held) setTimeout(() => pause(false), 0)
  }
  storyEl.addEventListener('pointerup', release)
  storyEl.addEventListener('pointercancel', release)
  storyEl.addEventListener('pointerleave', release)

  storyEl.addEventListener('click', e => {
    const t = e.target
    if (t.closest('.st-close')) return closeStory()
    if (t.closest('.st-zone')) {
      if (held) {
        held = false
        return
      }
      return t.closest('.st-prev') ? prevSlide() : nextSlide()
    }
    const cta = t.closest('.st-cta')
    if (cta) {
      closeStory()
      if (cta.dataset.project) setTimeout(() => PF.highlightProject(cta.dataset.project), 150)
      else if (cta.dataset.href) PF.go(cta.dataset.href)
      return
    }
    const like = t.closest('.st-like')
    if (like) {
      story.liked = !story.liked
      like.classList.toggle('is-on', story.liked)
      like.setAttribute('aria-pressed', String(story.liked))
      like.innerHTML = story.liked ? I.heartFill : I.heart
      if (story.liked) floatHearts(like, 5)
      return
    }
    if (t.closest('.st-send')) {
      PF.copy(P.email).then(ok => ok && snack('Email copiado 📬'))
      return
    }
    const go = t.closest('[data-go]')
    if (go) {
      closeStory()
      PF.go(go.dataset.go)
    }
  })

  document.addEventListener('keydown', e => {
    if (story.group) {
      if (e.key === 'Escape') closeStory()
      if (e.key === 'ArrowRight') nextSlide()
      if (e.key === 'ArrowLeft') prevSlide()
      return
    }
    if (state.post && e.key === 'Escape' && screen.contains(document.activeElement)) closePost()
  })

  /* ---------- Clics dentro de la app ---------- */
  screen.addEventListener('click', e => {
    const t = e.target
    if (storyEl.contains(t)) return

    const storyBtn = t.closest('[data-story]')
    if (storyBtn) return openStory(storyBtn.dataset.story, storyBtn)

    if (t.closest('.ig-follow')) return toggleFollow(t.closest('.ig-follow'))

    const tab = t.closest('[data-tab]')
    if (tab) {
      closePost()
      profileView.scrollTo({ top: Math.min(profileView.scrollTop, 300), behavior: 'smooth' })
      return setTab(tab.dataset.tab)
    }

    const cell = t.closest('[data-post]')
    if (cell) {
      lastCell = cell
      return openPost(cell.dataset.post)
    }

    if (t.closest('.ig-back')) return closePost()

    if (t.closest('[data-home]')) {
      closePost()
      if (state.tab !== 'grid') setTab('grid')
      profileView.scrollTo({ top: 0, behavior: PF.reduced() ? 'auto' : 'smooth' })
      return
    }

    const like = t.closest('.ig-like')
    if (like) {
      const p = projectById(state.post)
      const on = !state.liked[p.id]
      setLike(p, on)
      if (on) floatHearts(like, 5)
      return
    }

    const save = t.closest('.ig-save')
    if (save) {
      const on = !state.saved[state.post]
      state.saved[state.post] = on
      save.setAttribute('aria-pressed', String(on))
      save.innerHTML = on ? I.bookmarkFill : I.bookmark
      save.classList.remove('pop')
      void save.offsetWidth
      save.classList.add('pop')
      snack(on ? 'Guardado en tu colección' : 'Eliminado de guardados')
      return
    }

    if (t.closest('.ig-share')) {
      const p = projectById(state.post)
      const url = p.demo && p.demo !== '#' ? new URL(p.demo, location.href).href : `${location.href.split('#')[0]}#project-${p.id}`
      PF.copy(url).then(ok => ok && snack('Enlace copiado'))
      return
    }

    const cta = t.closest('.ig-post-cta')
    if (cta) {
      const id = cta.dataset.project
      closePost()
      PF.highlightProject(id)
      return
    }

    const go = t.closest('[data-go]')
    if (go) PF.go(go.dataset.go)
  })

  /* ---------- Inclinación 3D siguiendo el ratón ---------- */
  if (!PF.reduced() && PF.fine()) {
    const target = { rx: 0, ry: 0, gx: 30, gy: 15, go: 0 }
    const now = { rx: 0, ry: 0, gx: 30, gy: 15 }
    let raf = 0

    const loop = () => {
      now.rx += (target.rx - now.rx) * 0.1
      now.ry += (target.ry - now.ry) * 0.1
      now.gx += (target.gx - now.gx) * 0.1
      now.gy += (target.gy - now.gy) * 0.1
      tiltEl.style.transform = `rotateX(${now.rx.toFixed(2)}deg) rotateY(${now.ry.toFixed(2)}deg)`
      glare.style.setProperty('--gx', `${now.gx.toFixed(1)}%`)
      glare.style.setProperty('--gy', `${now.gy.toFixed(1)}%`)
      const moving = Math.abs(target.rx - now.rx) + Math.abs(target.ry - now.ry) > 0.02
      raf = moving ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    panel.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return
      const r = spot.getBoundingClientRect()
      const dx = PF.clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1)
      const dy = PF.clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1)
      // Sobre el propio móvil la inclinación se suaviza para poder usarlo con comodidad
      const over = spot.contains(e.target) ? 0.45 : 1
      target.rx = -dy * 9 * over
      target.ry = dx * 12 * over
      target.gx = 50 + dx * 45
      target.gy = 30 + dy * 40
      glare.style.setProperty('--go', '1')
      kick()
    })
    panel.addEventListener('pointerleave', () => {
      target.rx = 0
      target.ry = 0
      glare.style.setProperty('--go', '0')
      kick()
    })
  }

  /* ---------- Arranque: contadores cuando el móvil se ve ---------- */
  const startDelay = (PF.start() + 0.6) * 1000
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    io.disconnect()
    setTimeout(startCounters, startDelay)
  })
  io.observe(screen)
})()
