/* El móvil del hero: un escritorio Android donde cada app es un proyecto o una parte de ti */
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
  const reduced = PF.reduced()

  // Ancho de un móvil real: las webs se pintan a este ancho y se escalan a la pantalla
  const SITE_W = 390

  /* =====================================================================
     CATÁLOGO DE APPS
     ===================================================================== */
  const social = id => D.socials.find(s => s.id === id)

  const projectApps = D.projects.map(p => ({
    id: `p-${p.id}`,
    kind: p.app && window.NativeApps?.[p.app] ? 'native' : p.url ? 'web' : 'project',
    name: p.short || p.name,
    sub: p.kind,
    project: p,
    icon: p.icon || null,
    colors: p.colors,
    light: true
  }))

  const systemApps = [
    { id: 'about', kind: 'about', name: 'Sobre mí', sub: P.role, glyph: 'user', bg: '#F6B51E', fg: '#14161B', light: true },
    { id: 'terminal', kind: 'terminal', name: 'Terminal', sub: 'Mi stack en la consola', glyph: 'terminal', bg: '#14161B', fg: '#F6B51E' },
    { id: 'mail', kind: 'mail', name: 'Correo', sub: 'Escríbeme', glyph: 'mail', bg: '#E4572E', fg: '#FFFFFF', light: true },
    social('github') && { id: 'github', kind: 'link', name: 'GitHub', sub: 'Mi código', glyph: 'github', bg: '#0D1117', fg: '#FFFFFF', href: social('github').href },
    social('linkedin') && { id: 'linkedin', kind: 'link', name: 'LinkedIn', sub: 'Mi perfil profesional', glyph: 'linkedin', bg: '#0A66C2', fg: '#FFFFFF', href: social('linkedin').href },
    social('x') && { id: 'x', kind: 'link', name: 'X', sub: 'Mis posts', glyph: 'x', bg: '#000000', fg: '#FFFFFF', href: social('x').href }
  ].filter(Boolean)

  const searchApp = { id: 'search', kind: 'search', name: 'Buscar', light: true }
  const apps = [...projectApps, ...systemApps]
  const appById = id => (id === 'search' ? searchApp : apps.find(a => a.id === id))

  const gridApps = [...projectApps, systemApps.find(a => a.id === 'about')]
  const dockApps = systemApps.filter(a => a.id !== 'about').slice(0, 4)

  const host = url => {
    try {
      return new URL(url).hostname.replace(/^www\./, '')
    } catch {
      return url
    }
  }

  const iconHTML = (a, cls = '') => {
    if (a.icon && a.icon.glyph) {
      return `<span class="app-icon ${cls}" style="--bg:${a.icon.bg};--fg:${a.icon.color}">${I[a.icon.glyph] || ''}</span>`
    }
    if (a.icon) {
      const t = a.icon
      const text = t.accent ? `<b style="color:${t.accent}">${esc(t.text[0])}</b>${esc(t.text.slice(1))}` : esc(t.text)
      return `<span class="app-icon is-text ${cls}" style="--bg:${t.bg};--fg:${t.color}" data-len="${t.text.length}"><span>${text}</span></span>`
    }
    if (a.glyph) return `<span class="app-icon ${cls}" style="--bg:${a.bg};--fg:${a.fg}">${I[a.glyph]}</span>`
    return `<span class="app-icon is-letter ${cls}" style="--c1:${a.colors[0]};--c2:${a.colors[1]}">${esc(a.project.name[0])}</span>`
  }

  const appButton = (a, label = true) =>
    `<button class="an-app" type="button" data-app="${a.id}" aria-label="Abrir ${esc(a.name)}">
       ${iconHTML(a)}${label ? `<span class="an-label">${esc(a.name)}</span>` : ''}
     </button>`

  /* =====================================================================
     ESCRITORIO
     ===================================================================== */
  const [w1, w2, w3] = D.wallpaper || ['#F6B51E', '#E4572E', '#2E86AB']
  // En el widget del escritorio solo caben las tecnologías destacadas (hero: true)
  const heroTech = PF.heroTech()
  const techNames = heroTech.map(t => t.name)

  screen.style.setProperty('--w1', w1)
  screen.style.setProperty('--w2', w2)
  screen.style.setProperty('--w3', w3)

  screen.innerHTML = `
    <div class="an-wall" aria-hidden="true"></div>
    <div class="an-status" aria-hidden="true">
      <span class="an-time"></span>
      <span class="an-status-icons">${I.wifi}${I.signal}${I.battery}</span>
    </div>
    <span class="an-punch" aria-hidden="true"></span>

    <div class="an-home" aria-label="Escritorio del móvil">
      <div class="an-glance">
        <span class="an-date"></span>
        <span class="an-loc">${I.mapPin}${esc(P.city || P.location)}</span>
      </div>

      <button class="an-widget" type="button" data-app="about" aria-label="Abrir Sobre mí">
        ${PF.avatar('an-widget-photo')}
        <span class="an-widget-text">
          <b>${esc(P.name)}</b>
          <span>${esc(P.role)}</span>
          <span class="an-widget-pill"><i class="live-dot" aria-hidden="true"></i>${esc(P.availability.split('·')[0].trim())}</span>
        </span>
      </button>

      <div class="an-stack-widget" aria-label="Stack: ${esc(techNames.join(', '))}">
        ${heroTech.map(t => `<span style="--c:${t.color};--t:${t.text}">${esc(t.name)}</span>`).join('')}
      </div>

      <div class="an-spacer"></div>
      <div class="an-grid">${gridApps.map(a => appButton(a)).join('')}</div>
      <div class="an-dock">${dockApps.map(a => appButton(a, false)).join('')}</div>
      <button class="an-search" type="button" data-app="search">${I.search}<span>Buscar apps y proyectos</span></button>
    </div>

    <div class="an-windows"></div>

    <div class="an-recents" hidden>
      <p class="an-rec-title">Recientes</p>
      <div class="an-rec-track"></div>
      <button class="an-rec-clear" type="button">${I.trash}Borrar todo</button>
    </div>

    <div class="an-toast" role="status" aria-live="polite"></div>

    <button class="an-notif" type="button" aria-label="Toca las apps: son mis proyectos. Cerrar aviso">
      <span class="an-notif-icon" aria-hidden="true">${I.hand}</span>
      <span class="an-notif-body" aria-hidden="true">
        <span class="an-notif-head">Portfolio<i>·</i>ahora<span class="an-notif-dot"></span></span>
        <b>Toca las apps</b>
        <span>Son mis proyectos, pruébalos</span>
      </span>
    </button>

    <nav class="an-nav" aria-label="Navegación del móvil">
      <button type="button" data-nav="back" aria-label="Atrás">${I.navBack}</button>
      <button type="button" data-nav="home" aria-label="Inicio">${I.navHome}</button>
      <button type="button" data-nav="recents" aria-label="Apps recientes">${I.navRecents}</button>
    </nav>`

  const home = $('.an-home', screen)
  const windows = $('.an-windows', screen)
  const recentsEl = $('.an-recents', screen)
  const recTrack = $('.an-rec-track', screen)
  const toastEl = $('.an-toast', screen)
  $$('.an-app', home).forEach((b, i) => b.style.setProperty('--i', i))

  // Reloj y fecha reales
  const timeFmt = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })
  const dateFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  const tickClock = () => {
    const now = new Date()
    $('.an-time', screen).textContent = timeFmt.format(now)
    const d = dateFmt.format(now)
    $('.an-date', screen).textContent = d.charAt(0).toUpperCase() + d.slice(1)
  }
  tickClock()
  setInterval(tickClock, 30000)

  // Notificación con la pista "toca las apps": entra al acabar el splash y se va al abrir una app o al tocarla
  const notifEl = $('.an-notif', screen)
  notifEl.tabIndex = -1
  const dismissNotif = () => {
    if (!notifEl.isConnected) return
    notifEl.classList.remove('is-on')
    setTimeout(() => notifEl.remove(), reduced ? 0 : 400)
  }
  notifEl.addEventListener('click', e => {
    e.stopPropagation()
    dismissNotif()
  })
  setTimeout(() => {
    if (!notifEl.isConnected) return
    notifEl.classList.add('is-on')
    notifEl.tabIndex = 0
  }, document.documentElement.classList.contains('has-splash') ? 3600 : 1600)

  let toastTimer
  const toast = (msg, ms = 2000) => {
    toastEl.textContent = msg
    toastEl.classList.toggle('is-long', msg.length > 38)
    toastEl.classList.add('is-on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), ms)
  }

  /* =====================================================================
     APPS
     ===================================================================== */
  const appBar = (title, extra = '') =>
    `<div class="app-bar">
       <button class="app-bar-btn" type="button" data-nav="back" aria-label="Volver">${I.arrowLeft}</button>
       <span class="app-bar-title">${esc(title)}</span>${extra}
     </div>`

  const render = {
    // Una web en producción, vista como en el navegador del móvil
    web: a => {
      const p = a.project
      const view = p.embed
        ? `<iframe class="web-frame" src="${esc(p.url)}" title="${esc(p.name)}" referrerpolicy="strict-origin-when-cross-origin"></iframe>`
        : p.screenshot
          ? `<div class="web-shot">
               ${p.screenshotHeader ? `<img class="web-shot-head" src="${esc(p.screenshotHeader)}" alt="">` : ''}
               <img class="web-shot-page" src="${esc(p.screenshot)}" alt="Vista de ${esc(p.name)} en un móvil" decoding="async">
             </div>`
          : `<div class="web-empty">${iconHTML(a, 'is-big')}<b>${esc(p.name)}</b><span>${esc(host(p.url))}</span></div>`
      return `
        <div class="web-bar">
          <button class="app-bar-btn" type="button" data-nav="home" aria-label="Cerrar">${I.close}</button>
          <span class="web-url">${I.lock}<span>${esc(host(p.url))}</span></span>
          <a class="app-bar-btn" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(p.name)} en una pestaña nueva">${I.external}</a>
        </div>
        <span class="web-progress" aria-hidden="true"></span>
        <div class="web-view">${view}</div>
        ${p.embed ? '' : `<a class="web-chip" href="${esc(p.url)}" target="_blank" rel="noopener">${I.globe}<span>Vista previa · <b>abrir la web real</b></span>${I.external}</a>`}`
    },

    // Ficha estilo tienda de apps
    project: a => {
      const p = a.project
      return `${appBar('Detalles')}
        <div class="app-scroll">
          <div class="store-head">
            ${iconHTML(a, 'is-big')}
            <div class="store-meta">
              <b>${esc(p.name)}</b>
              <span>${esc(p.kind)} · ${esc(p.year)}</span>
              ${p.example ? '<em class="store-badge">Proyecto de ejemplo</em>' : ''}
            </div>
          </div>
          <div class="store-actions">
            <button class="store-btn is-primary" type="button" data-project="${p.id}">Ver en el portfolio</button>
            ${p.repo ? `<a class="store-btn" href="${esc(p.repo)}" target="_blank" rel="noopener">${I.github}Código</a>` : ''}
            ${p.demo ? `<a class="store-btn" href="${esc(p.demo)}" target="_blank" rel="noopener">${I.external}Demo</a>` : ''}
          </div>
          <div class="store-shot">${PF.cover(p)}</div>
          <h4 class="store-h">Sobre este proyecto</h4>
          <p class="store-desc">${esc(p.description)}</p>
          <div class="store-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        </div>`
    },

    // Ficha de contacto
    about: () => `${appBar('Contacto')}
      <div class="app-scroll about">
        ${PF.avatar('about-photo')}
        <b class="about-name">${esc(P.name)}</b>
        <span class="about-role">${esc(P.role)}</span>
        <span class="about-pill"><i class="live-dot" aria-hidden="true"></i>${esc(P.availability)}</span>
        <div class="about-actions">
          <button type="button" data-app="mail"><span>${I.mail}</span>Correo</button>
          ${social('linkedin') ? `<button type="button" data-app="linkedin"><span>${I.linkedin}</span>LinkedIn</button>` : ''}
          ${social('github') ? `<button type="button" data-app="github"><span>${I.github}</span>GitHub</button>` : ''}
          <button type="button" data-go="#proyectos"><span>${I.rocket}</span>Proyectos</button>
        </div>
        <ul class="about-list">
          <li>${I.mapPin}<span><small>Ubicación</small>${esc(P.city || P.location)}</span></li>
          <li>${I.briefcase}<span><small>Busco</small>${esc(P.lookingFor)}</span></li>
          <li>${I.code}<span><small>Stack</small>${esc(techNames.join(' · '))}</span></li>
          <li>${I.mail}<span><small>Email</small>${esc(P.email)}</span></li>
        </ul>
        <button class="about-cta" type="button" data-go="#contacto">Contactar ${I.arrowRight}</button>
      </div>`,

    // Consola interactiva con tu stack
    terminal: () => `
      <div class="term-bar">
        <button class="app-bar-btn" type="button" data-nav="back" aria-label="Cerrar terminal">${I.arrowLeft}</button>
        <span>${esc(user)}@portfolio: ~</span>
      </div>
      <div class="term-out" aria-live="polite"></div>
      <form class="term-in" autocomplete="off">
        <span class="term-prompt">$</span>
        <input type="text" aria-label="Escribe un comando" spellcheck="false" autocapitalize="off" placeholder="escribe help">
      </form>
      <div class="term-chips">${['help', 'stack', 'proyectos', 'contacto', 'clear'].map(c => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>`,

    // Redactar un correo
    mail: () => `
      ${appBar('Redactar', `<button class="app-bar-btn mail-send" type="button" aria-label="Enviar">${I.send}</button>`)}
      <form class="mail-form">
        <label class="mrow"><span>De</span><input type="email" name="from" inputmode="email" placeholder="tu@email.com" autocomplete="email" required></label>
        <label class="mrow"><span>Para</span><input type="text" value="${esc(P.email)}" readonly></label>
        <label class="mrow"><span>Asunto</span><input type="text" name="subject" placeholder="Oferta de empleo"></label>
        <textarea name="body" aria-label="Mensaje" placeholder="Hola ${esc(P.firstName)}, …"></textarea>
      </form>`,

    // Buscador de apps
    // App reconstruida e interactiva (p. ej. el TFG): la pinta su propio módulo
    native: () => '<div class="native-host"></div>',

    search: () => `
      <div class="search-top">
        <button class="app-bar-btn" type="button" data-nav="back" aria-label="Volver">${I.arrowLeft}</button>
        <input type="search" placeholder="Buscar apps y proyectos" aria-label="Buscar apps y proyectos">
      </div>
      <ul class="search-list">
        ${apps
          .map(
            a => `<li data-q="${esc(`${a.name} ${a.sub || ''} ${a.project ? a.project.name + ' ' + a.project.tags.join(' ') : ''}`.toLowerCase())}">
              <button type="button" data-app="${a.id}">${iconHTML(a)}<span><b>${esc(a.project ? a.project.name : a.name)}</b><small>${esc(a.sub || '')}</small></span>${I.chevronRight}</button>
            </li>`
          )
          .join('')}
      </ul>
      <p class="search-empty" hidden>Sin resultados</p>`
  }

  const user = P.firstName.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  /* ---------- Comportamiento de cada app al abrirse ---------- */
  const setup = {
    web: (a, el) => {
      const p = a.project
      const view = $('.web-view', el)
      const frame = $('.web-frame', el)
      if (frame) {
        const fit = () => {
          const s = view.clientWidth / SITE_W
          frame.style.width = `${SITE_W}px`
          frame.style.height = `${view.clientHeight / s}px`
          frame.style.transform = `scale(${s})`
        }
        fit()
      }
      const head = $('.web-shot-head', el)
      if (head) {
        const setHead = () => el.style.setProperty('--hh', `${head.offsetHeight}px`)
        head.complete ? setHead() : head.addEventListener('load', setHead, { once: true })
      }
    },

    terminal: (a, el) => {
      const out = $('.term-out', el)
      const input = $('input', el)
      const prompt = `<span class="t-user">${esc(user)}@portfolio</span>:<span class="t-path">~</span>$ `

      const commands = {
        help: () => [
          'Comandos disponibles:',
          '  <b>whoami</b>     quién soy',
          '  <b>stack</b>      mis tecnologías',
          '  <b>proyectos</b>  lo que he construido',
          '  <b>contacto</b>   cómo hablar conmigo',
          '  <b>clear</b>      limpiar la pantalla'
        ],
        whoami: () => [`<b>${esc(P.name)}</b> — ${esc(P.role)}`, `📍 ${esc(P.location)}`],
        stack: () => D.stack.map(l => `<span class="t-line" style="--c:${l.color}">[${esc(l.short)} ${esc(l.name)}]</span> ${l.items.map(it => esc(it.name)).join(' · ')}`),
        proyectos: () =>
          D.projects.map(p => `<span class="t-ok">▸</span> <b>${esc(p.name)}</b> <span class="t-dim">${esc(p.url ? host(p.url) : p.kind)}${p.example ? ' (ejemplo)' : ''}</span>`),
        contacto: () => [`✉  ${esc(P.email)}`, ...D.socials.map(s => `↗  ${esc(s.label)}: ${esc(s.href.replace(/^https?:\/\//, ''))}`), `<span class="t-ok">✔</span> ${esc(P.availability)}`],
        status: () => [`<span class="t-ok">✔</span> ${esc(P.lookingFor)}`],
        'sudo contratar': () => {
          setTimeout(() => {
            closeApp()
            PF.go('#contacto')
          }, 1200)
          return ['<span class="t-ok">✔ Excelente decisión.</span> Abriendo contacto…']
        }
      }

      const print = lines => {
        lines.forEach(l => out.insertAdjacentHTML('beforeend', `<div>${l}</div>`))
        out.scrollTop = out.scrollHeight
      }

      const run = raw => {
        const cmd = raw.trim().toLowerCase()
        out.insertAdjacentHTML('beforeend', `<div>${prompt}${esc(raw)}</div>`)
        if (!cmd) return
        if (cmd === 'clear') {
          out.innerHTML = ''
          return
        }
        const fn = commands[cmd]
        print(fn ? fn() : [`<span class="t-err">comando no encontrado: ${esc(cmd)}</span> · prueba <b>help</b>`])
      }

      // Escribe los primeros comandos letra a letra
      const intro = ['whoami', 'stack', 'status']
      let alive = true
      el.addEventListener('app:close', () => (alive = false))
      const typeCmd = async cmd => {
        const line = document.createElement('div')
        line.innerHTML = prompt
        const typed = document.createElement('span')
        line.appendChild(typed)
        out.appendChild(line)
        for (const ch of cmd) {
          if (!alive) return
          typed.textContent += ch
          if (!reduced) await new Promise(r => setTimeout(r, 55))
        }
        if (!reduced) await new Promise(r => setTimeout(r, 200))
        print(commands[cmd]())
      }
      ;(async () => {
        if (!reduced) await new Promise(r => setTimeout(r, 450))
        for (const c of intro) {
          if (!alive) return
          await typeCmd(c)
        }
        if (alive) print(['', 'Escribe <b>help</b> o toca un comando 👇'])
      })()

      $('.term-in', el).addEventListener('submit', e => {
        e.preventDefault()
        run(input.value)
        input.value = ''
      })
      $('.term-chips', el).addEventListener('click', e => {
        const b = e.target.closest('[data-cmd]')
        if (b) run(b.dataset.cmd)
      })
    },

    // Se envía con Formspree (PF.sendMessage): el aviso de abajo dice si ha llegado o si ha fallado
    mail: (a, el) => {
      const form = $('.mail-form', el)
      const btn = $('.mail-send', el)
      const from = $('input[name="from"]', form)
      const msg = $('textarea', form)
      let sending = false
      const mark = (input, bad) => {
        input.closest('.mrow')?.classList.toggle('is-invalid', bad)
        input.classList.toggle('is-invalid', bad)
        input.setAttribute('aria-invalid', String(bad))
      }
      const send = async () => {
        if (sending) return
        const email = from.value.trim()
        const body = msg.value.trim()
        if (!PF.isEmail(email)) {
          mark(from, true)
          toast(email ? 'Ese email no es válido: nombre@dominio.com' : 'Escribe tu email en «De»', 2600)
          from.focus()
          return
        }
        if (!body) {
          mark(msg, true)
          toast('Escribe un mensaje antes de enviar')
          msg.focus()
          return
        }
        PF.audioUnlock()
        sending = true
        btn.disabled = true
        btn.classList.add('is-sending')
        toast('Enviando…', 15000)
        const res = await PF.sendMessage({
          email,
          message: body,
          _subject: `Portfolio · ${String(new FormData(form).get('subject') || '').trim() || 'Mensaje desde el móvil'}`,
          origen: 'App Correo del móvil interactivo'
        })
        sending = false
        btn.disabled = false
        btn.classList.remove('is-sending')
        if (res.ok) {
          form.reset()
          toastEl.classList.remove('is-on')
          PF.playSent()
          PF.sentFX(el, { theme: 'light', text: `Le llegará a ${P.firstName} en un momento. ¡Gracias!`, announce: true })
        } else {
          toast(res.error, 4500)
        }
      }
      btn.addEventListener('click', send)
      form.addEventListener('submit', e => {
        e.preventDefault()
        send()
      })
      ;[from, msg].forEach(f => f.addEventListener('input', () => mark(f, false)))
    },

    search: (a, el) => {
      const input = $('input', el)
      const items = $$('li', el)
      const empty = $('.search-empty', el)
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase()
        let n = 0
        items.forEach(li => {
          const show = !q || li.dataset.q.includes(q)
          li.hidden = !show
          if (show) n++
        })
        empty.hidden = n > 0
      })
      setTimeout(() => input.focus({ preventScroll: true }), 350)
    }
  }

  /* =====================================================================
     VENTANAS: abrir desde el icono, cerrar hacia él, recientes
     ===================================================================== */
  let current = null
  let recents = []

  const iconRectFor = id => {
    const btn = $(`.an-home [data-app="${id}"] .app-icon`, screen) || $(`.an-home [data-app="${id}"]`, screen)
    return btn ? btn.getBoundingClientRect() : null
  }

  const morph = r => {
    const s = screen.getBoundingClientRect()
    const tx = r.left + r.width / 2 - (s.left + s.width / 2)
    const ty = r.top + r.height / 2 - (s.top + s.height / 2)
    return `translate(${tx}px, ${ty}px) scale(${r.width / s.width}, ${r.height / s.height})`
  }

  const syncChrome = () => {
    const open = !!current
    screen.classList.toggle('has-app', open)
    screen.classList.toggle('is-light', open && (current.light ?? !!current.app.light))
    home.inert = open || !recentsEl.hidden
  }

  function openApp(id, opts = {}) {
    const a = appById(id)
    if (!a) return
    dismissNotif()
    if (a.kind === 'link') {
      toast(`Abriendo ${a.name}…`)
      window.open(a.href, '_blank', 'noopener')
      return
    }

    hideRecents()
    if (current) dropWindow(current)

    const el = document.createElement('section')
    el.className = `an-win an-win-${a.kind}`
    el.setAttribute('role', 'dialog')
    el.setAttribute('aria-label', a.project ? a.project.name : a.name)
    el.innerHTML = render[a.kind](a)
    windows.appendChild(el)

    current = { app: a, el }
    if (id !== 'search') recents = [id, ...recents.filter(x => x !== id)].slice(0, 6)
    syncChrome()

    const r = opts.instant ? null : iconRectFor(id)
    if (!reduced && r && el.animate) {
      el.animate(
        [
          { transform: morph(r), borderRadius: '40%', opacity: 0.4 },
          { transform: 'none', borderRadius: '0', opacity: 1 }
        ],
        { duration: 420, easing: 'cubic-bezier(.2, .9, .25, 1)' }
      )
    } else if (!reduced && el.animate) {
      el.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' })
    }

    if (a.kind === 'native') {
      const win = current
      window.NativeApps[a.project.app].mount($('.native-host', el), {
        project: a.project,
        toast,
        // La app decide el color de la barra de estado (tema claro u oscuro)
        setLight: (light, bg) => {
          win.light = light
          el.style.background = bg
          if (current === win) syncChrome()
        },
        // El botón Atrás de Android navega primero dentro de la app
        registerBack: fn => (win.back = fn)
      })
    }
    setup[a.kind]?.(a, el)
    if (a.kind !== 'search' && a.kind !== 'terminal') {
      setTimeout(() => $('button, a, input', el)?.focus({ preventScroll: true }), 60)
    } else if (a.kind === 'terminal') {
      setTimeout(() => $('.term-in input', el)?.focus({ preventScroll: true }), 60)
    }
  }

  function dropWindow(win) {
    win.el.dispatchEvent(new Event('app:close'))
    win.el.remove()
  }

  function closeApp() {
    if (!current) return
    const win = current
    current = null
    syncChrome()
    win.el.dispatchEvent(new Event('app:close'))
    win.el.inert = true
    const r = iconRectFor(win.app.id)
    if (!reduced && r && win.el.animate) {
      win.el
        .animate(
          [
            { transform: 'none', borderRadius: '0', opacity: 1 },
            { transform: morph(r), borderRadius: '40%', opacity: 0 }
          ],
          { duration: 340, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }
        )
        .finished.then(() => win.el.remove())
    } else {
      win.el.remove()
    }
    $(`.an-home [data-app="${win.app.id}"]`, screen)?.focus({ preventScroll: true })
  }

  const previewFor = a => {
    if (a.kind === 'web' && a.project.screenshot) return `<img src="${esc(a.project.screenshot)}" alt="">`
    if (a.kind === 'native' && a.project.image) return `<img src="${esc(a.project.image)}" alt="">`
    if (a.project) return PF.cover(a.project)
    return `<span class="an-rec-blank" style="--bg:${a.bg}">${I[a.glyph] || ''}</span>`
  }

  function showRecents() {
    recTrack.innerHTML = recents.length
      ? recents
          .map(appById)
          .filter(Boolean)
          .map(
            a => `<div class="an-rec-card">
              <button class="an-rec-open" type="button" data-app="${a.id}" data-instant aria-label="Volver a ${esc(a.name)}">
                <span class="an-rec-head">${iconHTML(a)}${esc(a.name)}</span>
                <span class="an-rec-body">${previewFor(a)}</span>
              </button>
              <button class="an-rec-x" type="button" data-remove="${a.id}" aria-label="Cerrar ${esc(a.name)}">${I.close}</button>
            </div>`
          )
          .join('')
      : '<p class="an-rec-empty">No hay apps recientes</p>'
    $('.an-rec-clear', recentsEl).hidden = !recents.length
    recentsEl.hidden = false
    if (current) current.el.inert = true
    syncChrome()
    ;($('.an-rec-open', recentsEl) || $('.an-rec-clear', recentsEl))?.focus({ preventScroll: true })
  }

  function hideRecents() {
    if (recentsEl.hidden) return
    recentsEl.hidden = true
    if (current) current.el.inert = false
    syncChrome()
  }

  const goHome = () => {
    hideRecents()
    closeApp()
  }

  const back = () => {
    if (!recentsEl.hidden) return hideRecents()
    if (current && current.back && current.back()) return
    if (current) return closeApp()
    toast('Ya estás en el escritorio')
  }

  /* ---------- Clics dentro del móvil ---------- */
  screen.addEventListener('click', e => {
    const t = e.target

    const nav = t.closest('[data-nav]')
    if (nav) {
      const action = nav.dataset.nav
      if (action === 'back') back()
      if (action === 'home') goHome()
      if (action === 'recents') (recentsEl.hidden ? showRecents : hideRecents)()
      return
    }

    const remove = t.closest('[data-remove]')
    if (remove) {
      recents = recents.filter(x => x !== remove.dataset.remove)
      if (current && current.app.id === remove.dataset.remove) {
        dropWindow(current)
        current = null
      }
      return showRecents()
    }

    if (t.closest('.an-rec-clear')) {
      recents = []
      if (current) {
        dropWindow(current)
        current = null
      }
      hideRecents()
      return toast('Apps recientes borradas')
    }

    if (t === recentsEl || t.classList.contains('an-rec-track')) return hideRecents()

    const appBtn = t.closest('[data-app]')
    if (appBtn) return openApp(appBtn.dataset.app, { instant: appBtn.hasAttribute('data-instant') })

    const proj = t.closest('[data-project]')
    if (proj) {
      const id = proj.dataset.project
      closeApp()
      return PF.highlightProject(id)
    }

    const go = t.closest('[data-go]')
    if (go) {
      closeApp()
      PF.go(go.dataset.go)
    }
  })

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !screen.contains(document.activeElement)) return
    if (current || !recentsEl.hidden) {
      e.preventDefault()
      back()
    }
  })

  /* =====================================================================
     INCLINACIÓN 3D SIGUIENDO EL RATÓN
     ===================================================================== */
  if (!reduced && PF.fine()) {
    const target = { rx: 0, ry: 0, gx: 30, gy: 15 }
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
      const over = spot.contains(e.target) ? 0.35 : 1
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

  // Abre una app desde fuera del móvil (p. ej. el botón «Probar la app» de Proyectos)
  PF.openApp = id => {
    spot.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
    setTimeout(() => openApp(`p-${id}`), reduced ? 0 : 650)
  }

  // Las apps aparecen una tras otra cuando el móvil ya está en su sitio
  screen.style.setProperty('--apps-delay', `${PF.start() + 0.5}s`)
})()
