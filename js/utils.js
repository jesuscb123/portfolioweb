/* Utilidades compartidas: window.PF */
;(function () {
  const D = window.PORTFOLIO
  const PF = (window.PF = {})

  PF.$ = (sel, root = document) => root.querySelector(sel)
  PF.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel))
  PF.reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  PF.fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
  PF.clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  PF.nf = new Intl.NumberFormat('es-ES')

  PF.esc = value =>
    String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

  // Segundos que tardan en empezar las entradas del hero (después del splash)
  PF.start = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--start')) || 0

  /* Llama a `run` cada `every` ms (la primera vez tras `first` ms), contando solo mientras
     `target` esté en pantalla y la pestaña visible. Devuelve la función de limpieza */
  PF.repeatWhileShown = (target, every, first, run) => {
    let timer
    let onScreen = true
    let due = first
    let since = 0

    const schedule = () => {
      since = performance.now()
      timer = setTimeout(() => {
        run()
        due = every
        schedule()
      }, due)
    }

    const sync = () => {
      const go = onScreen && !document.hidden
      if (go && timer === undefined) schedule()
      else if (!go && timer !== undefined) {
        clearTimeout(timer)
        timer = undefined
        due = Math.max(0, due - (performance.now() - since))
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    schedule()
    observer.observe(target)
    document.addEventListener('visibilitychange', sync)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }

  /* Frase que cambia palabra a palabra: cada palabra sube desde un blur suave y sale
     hacia arriba difuminándose, como un fundido lento en lugar de un cambio brusco */
  PF.wordRotator = (el, phrases, { every = 2800, first = 4000 } = {}) => {
    let index = 0

    const words = (text, animate) =>
      text
        .split(' ')
        .map((w, i) => `<span class="w${animate ? ' w-in' : ''}" style="--i:${i}">${PF.esc(w)}</span>`)
        .join('')

    el.innerHTML = words(phrases[0], false)

    if (PF.reduced() || phrases.length < 2) return

    PF.repeatWhileShown(el, every, first, () => {
      const current = PF.$$('.w', el)
      current.forEach(w => w.classList.add('w-out'))
      const out = 400 + current.length * 50
      setTimeout(() => {
        index = (index + 1) % phrases.length
        el.innerHTML = words(phrases[index], true)
      }, out)
    })
  }

  /* Tecnologías destacadas (hero: true) con el color de su área. Las de D.heroTechFirst van
     delante, en ese orden; el resto mantiene el orden del stack. Lo usan el hero y el móvil */
  PF.heroTech = () => {
    const first = D.heroTechFirst || []
    const rank = t => (first.includes(t.name) ? first.indexOf(t.name) : first.length)
    return D.stack
      .flatMap(l => l.items.filter(it => it.hero).map(it => ({ ...it, color: l.color, text: l.text })))
      .map((t, i) => ({ t, i }))
      .sort((a, b) => rank(a.t) - rank(b.t) || a.i - b.i)
      .map(o => o.t)
  }

  // Portada de un proyecto: la imagen si existe, o una generada con sus colores
  PF.cover = (p, extra = '') =>
    p.image
      ? `<span class="cover ${extra}"><img src="${PF.esc(p.image)}" alt="" loading="lazy" decoding="async"></span>`
      : `<span class="cover cover-gen ${extra}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">
           <span class="cover-letter">${PF.esc(p.name.charAt(0))}</span>
           <span class="cover-name">${PF.esc(p.name)}</span>
         </span>`

  // Foto de perfil (o iniciales si no hay foto o no carga)
  PF.avatar = (cls = '') => {
    const P = D.profile
    const initials = `<span class="avatar-initials" aria-hidden="true">${PF.esc(P.initials)}</span>`
    return P.photo
      ? `<span class="avatar ${cls}">${initials}<img src="${PF.esc(P.photo)}" alt="${PF.esc(P.name)}" decoding="async" onerror="this.remove()"></span>`
      : `<span class="avatar ${cls}">${initials}</span>`
  }

  // Cuenta de 0 al valor con ease-out
  PF.countUp = (el, to, duration = 1200) => {
    if (PF.reduced()) {
      el.textContent = PF.nf.format(to)
      return
    }
    const t0 = performance.now()
    const tick = now => {
      const t = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      el.textContent = PF.nf.format(Math.round(to * eased))
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  // Scroll suave a una sección (respeta reduced motion)
  PF.go = selector => {
    const target = typeof selector === 'string' ? PF.$(selector) : selector
    if (!target) return
    target.scrollIntoView({ behavior: PF.reduced() ? 'auto' : 'smooth', block: 'start' })
  }

  /* Email con formato válido: usuario@dominio.ext
     usuario → letras, números y . _ % + - (sin espacios ni puntos al principio, al final o seguidos)
     dominio → una o más partes separadas por puntos, que no empiezan ni acaban en guion
     ext     → al menos dos letras */
  PF.EMAIL_RE = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/
  PF.isEmail = value => PF.EMAIL_RE.test(String(value || '').trim())

  /* Envía un mensaje con Formspree (D.formspree). Formspree usa el campo `email` como dirección de
     respuesta y `_subject` como asunto. Devuelve { ok: true } o { ok: false, error: 'texto para el usuario' } */
  PF.sendMessage = async fields => {
    if (!D.formspree) {
      console.warn('Formulario sin configurar: añade tu endpoint de Formspree en `formspree` (js/data.js)')
      return { ok: false, error: `El formulario todavía no está activo. Mientras tanto, escríbeme a ${D.profile.email}.` }
    }
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 15000)
    try {
      const res = await fetch(D.formspree, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: ctrl.signal
      })
      if (res.ok) return { ok: true }
      const data = await res.json().catch(() => ({}))
      console.warn('Formspree rechazó el envío', res.status, data)
      if (res.status === 429) return { ok: false, error: 'Se han enviado demasiados mensajes seguidos. Prueba de nuevo en unos minutos.' }
      return { ok: false, error: `No se ha podido enviar el mensaje (error ${res.status}). Inténtalo de nuevo en un rato.` }
    } catch (e) {
      return {
        ok: false,
        error: e.name === 'AbortError'
          ? 'El envío ha tardado demasiado. Revisa tu conexión e inténtalo de nuevo.'
          : 'No se ha podido conectar para enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.'
      }
    } finally {
      clearTimeout(timer)
    }
  }

  /* ---------- Sonido de "enviado" ----------
     Se genera con Web Audio (un «fush» de aire y un ding-ding), así que no hay archivos de audio.
     El navegador solo deja sonar audio tras un gesto del usuario: llama a PF.audioUnlock() en el
     propio clic de enviar, antes de esperar la respuesta, y luego a PF.playSent() */
  let actx
  PF.audioUnlock = () => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)()
      if (actx.state === 'suspended') actx.resume()
    } catch {
      actx = null
    }
  }
  PF.playSent = () => {
    PF.audioUnlock()
    if (!actx) return
    const t = actx.currentTime + 0.02
    const out = actx.createGain()
    out.gain.value = 0.22
    out.connect(actx.destination)
    const env = (g, at, peak, len) => {
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(peak, at + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, at + len)
    }

    // Fush: ruido que sube de tono, como un papel que sale volando
    const len = 0.32
    const buf = actx.createBuffer(1, Math.ceil(actx.sampleRate * len), actx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const noise = actx.createBufferSource()
    noise.buffer = buf
    const band = actx.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.8
    band.frequency.setValueAtTime(600, t)
    band.frequency.exponentialRampToValueAtTime(5000, t + len)
    const ng = actx.createGain()
    ng.gain.setValueAtTime(0.0001, t)
    ng.gain.exponentialRampToValueAtTime(0.45, t + 0.1)
    ng.gain.exponentialRampToValueAtTime(0.0001, t + len)
    noise.connect(band).connect(ng).connect(out)
    noise.start(t)
    noise.stop(t + len)

    // Ding-ding: dos notas que suben (La5 → Mi6), con un armónico suave
    ;[[880, 0.26], [1318.5, 0.4]].forEach(([freq, at]) => {
      const g = actx.createGain()
      env(g, t + at, 0.55, 0.7)
      g.connect(out)
      ;[[freq, 1], [freq * 2, 0.18]].forEach(([fq, vol]) => {
        const o = actx.createOscillator()
        const v = actx.createGain()
        o.type = 'sine'
        o.frequency.value = fq
        v.gain.value = vol
        o.connect(v).connect(g)
        o.start(t + at)
        o.stop(t + at + 0.75)
      })
    })
  }

  /* ---------- Animación de "enviado" ----------
     Cubre `host` con un tick verde que se dibuja, confeti y el avatar (el mismo dibujo
     de assets/profile.svg, con un brazo) que sube y levanta el pulgar. Se cierra sola o al hacer clic.
     theme: 'dark' (sección Contacto) o 'light' (app Correo del móvil).
     announce: true si nadie más anuncia el envío a los lectores de pantalla */
  PF.sentFX = (host, { title = '¡Mensaje enviado!', text = '', theme = 'dark', announce = false } = {}) => {
    host.querySelector('.sent-fx')?.remove()
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
    const COLORS = ['#F6B51E', '#2E86AB', '#E86A92', '#5BAA6E', '#7A5CC2', '#4FB3BF', '#E5734B']
    const bits = Array.from({ length: 16 }, (_, k) => {
      const ang = (k / 16) * Math.PI * 2 + (k % 2) * 0.2
      const dist = 62 + (k % 4) * 16
      return `<i class="sf-bit" style="--dx:${(Math.cos(ang) * dist).toFixed(1)}px;--dy:${(Math.sin(ang) * dist).toFixed(1)}px;--c:${COLORS[k % COLORS.length]};--r:${(k * 47) % 360}deg;--d:${(k % 3) * 40}ms"></i>`
    }).join('')
    const el = document.createElement('div')
    el.className = `sent-fx is-${theme}`
    if (announce) el.setAttribute('role', 'status')
    else el.setAttribute('aria-hidden', 'true')
    el.innerHTML = `
      <div class="sf-badge">
        ${bits}
        <svg viewBox="0 0 52 52" aria-hidden="true"><path class="sf-check" d="M14 27 l8 8 l16 -17"/></svg>
      </div>
      <p class="sf-title">${PF.esc(title)}</p>
      ${text ? `<p class="sf-text">${PF.esc(text)}</p>` : ''}
      <svg class="sf-guy" viewBox="0 0 120 130" aria-hidden="true">
        <defs>
          <linearGradient id="sfg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDEFC8"/><stop offset=".55" stop-color="#F6B51E"/><stop offset="1" stop-color="#E4572E"/></linearGradient>
          <linearGradient id="sfg-shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2D34"/><stop offset="1" stop-color="#14161B"/></linearGradient>
        </defs>
        <circle cx="60" cy="80" r="57" fill="url(#sfg-bg)"/>
        <g transform="translate(60 58) scale(.33) translate(-200 -178)">
          <path d="M60 400c8-78 64-122 140-122s132 44 140 122Z" fill="url(#sfg-shirt)"/>
          <path d="M170 280h60l-30 40Z" fill="#F6B51E"/>
          <rect x="176" y="232" width="48" height="52" rx="18" fill="#E9B98F"/>
        </g>
        <g class="sf-head"><g transform="translate(60 58) scale(.33) translate(-200 -178)">
          <ellipse cx="200" cy="178" rx="70" ry="78" fill="#F2C9A0"/>
          <path d="M128 168c-4-62 34-98 78-98 50 0 78 32 74 94-10-30-30-46-58-50-22 18-60 30-94 54Z" fill="#14161B"/>
          <rect x="150" y="170" width="44" height="30" rx="12" fill="none" stroke="#14161B" stroke-width="7"/>
          <rect x="206" y="170" width="44" height="30" rx="12" fill="none" stroke="#14161B" stroke-width="7"/>
          <path d="M194 182h12" stroke="#14161B" stroke-width="6"/>
          <path d="M182 222c10 9 26 9 36 0" fill="none" stroke="#14161B" stroke-width="6" stroke-linecap="round"/>
        </g></g>
        <g class="sf-arm">
          <rect x="89" y="72" width="15" height="40" rx="7.5" fill="url(#sfg-shirt)"/>
          <rect x="84" y="36" width="9" height="24" rx="4.5" fill="#F2C9A0"/>
          <rect x="84" y="53" width="23" height="22" rx="8" fill="#F2C9A0"/>
          <path class="sf-knuckle" d="M92 59.5 h11 M92 64.5 h11 M92 69.5 h10"/>
        </g>
      </svg>`
    host.appendChild(el)
    let gone = false
    const close = () => {
      if (gone) return
      gone = true
      el.classList.add('is-out')
      setTimeout(() => el.remove(), 420)
    }
    const timer = setTimeout(close, 3600)
    el.addEventListener('click', () => {
      clearTimeout(timer)
      close()
    })
  }

  // Aviso flotante global
  let toastTimer
  PF.toast = message => {
    const toast = PF.$('#toast')
    if (!toast) return
    toast.innerHTML = `${window.ICONS.check}<span>${PF.esc(message)}</span>`
    toast.classList.add('is-on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2400)
  }

  PF.copy = async text => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const area = Object.assign(document.createElement('textarea'), { value: text })
      area.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    }
  }

  PF.debounce = (fn, ms = 150) => {
    let t
    return (...args) => {
      clearTimeout(t)
      t = setTimeout(() => fn(...args), ms)
    }
  }
})()
