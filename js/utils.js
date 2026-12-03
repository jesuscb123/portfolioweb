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
