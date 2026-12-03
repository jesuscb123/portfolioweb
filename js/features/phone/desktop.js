/* =====================================================================
   MÓVIL · ESCRITORIO ANDROID
   Fondo, barra de estado con la hora real, widgets, apps, dock, buscador,
   la notificación con la pista "toca las apps", el aviso interno y la
   barra de navegación (atrás / inicio / recientes).
   ===================================================================== */
;(function () {
  const { $, $$, esc } = PF.core.dom
  const { capitalize } = PF.core.format

  const DEFAULT_WALLPAPER = ['#F6B51E', '#E4572E', '#2E86AB']
  const CLOCK_EVERY_MS = 30000
  // La notificación entra cuando el móvil ya está en su sitio (más tarde si hay splash)
  const HINT_DELAY_MS = { splash: 3600, noSplash: 1600 }
  const HINT_EXIT_MS = 400
  const LONG_TOAST_CHARS = 38

  /* ---------- Plantilla ---------- */
  const widgetsHTML = (profile, heroTech) => {
    const I = PF.ui.icons
    return `<div class="an-glance">
        <span class="an-date"></span>
        <span class="an-loc">${I.mapPin}${esc(profile.city || profile.location)}</span>
      </div>

      <button class="an-widget" type="button" data-app="about" aria-label="Abrir Sobre mí">
        ${PF.ui.media.avatar('an-widget-photo')}
        <span class="an-widget-text">
          <b>${esc(profile.name)}</b>
          <span>${esc(profile.role)}</span>
          <span class="an-widget-pill"><i class="live-dot" aria-hidden="true"></i>${esc(profile.availability.split('·')[0].trim())}</span>
        </span>
      </button>

      <div class="an-stack-widget" aria-label="Stack: ${esc(heroTech.map(t => t.name).join(', '))}">
        ${heroTech.map(t => `<span style="--c:${t.color};--t:${t.text}">${esc(t.name)}</span>`).join('')}
      </div>`
  }

  const desktopHTML = ({ profile, heroTech, catalog }) => {
    const I = PF.ui.icons
    const { appButton } = PF.features.phone.ui
    return `
    <div class="an-wall" aria-hidden="true"></div>
    <div class="an-status" aria-hidden="true">
      <span class="an-time"></span>
      <span class="an-status-icons">${I.wifi}${I.signal}${I.battery}</span>
    </div>
    <span class="an-punch" aria-hidden="true"></span>

    <div class="an-home" aria-label="Escritorio del móvil">
      ${widgetsHTML(profile, heroTech)}

      <div class="an-spacer"></div>
      <div class="an-grid">${catalog.grid.map(a => appButton(a)).join('')}</div>
      <div class="an-dock">${catalog.dock.map(a => appButton(a, false)).join('')}</div>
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
  }

  /* ---------- Piezas vivas ---------- */
  /** Los tres colores del fondo de pantalla (variables --w1, --w2, --w3). */
  const applyWallpaper = screen => {
    const [w1, w2, w3] = PF.data.wallpaper || DEFAULT_WALLPAPER
    screen.style.setProperty('--w1', w1)
    screen.style.setProperty('--w2', w2)
    screen.style.setProperty('--w3', w3)
  }

  /** Reloj y fecha reales en la barra de estado y en el widget. */
  const startClock = screen => {
    const timeFmt = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' })
    const dateFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
    const tick = () => {
      const now = new Date()
      $('.an-time', screen).textContent = timeFmt.format(now)
      $('.an-date', screen).textContent = capitalize(dateFmt.format(now))
    }
    tick()
    setInterval(tick, CLOCK_EVERY_MS)
  }

  /**
   * Notificación con la pista "toca las apps": entra al acabar el splash y se va al
   * tocarla o al abrir una app. Devuelve { dismiss }.
   */
  const setupHint = (screen, reduced) => {
    const el = $('.an-notif', screen)
    el.tabIndex = -1

    const dismiss = () => {
      if (!el.isConnected) return
      el.classList.remove('is-on')
      setTimeout(() => el.remove(), reduced ? 0 : HINT_EXIT_MS)
    }

    el.addEventListener('click', e => {
      e.stopPropagation()
      dismiss()
    })

    const hasSplash = document.documentElement.classList.contains('has-splash')
    setTimeout(
      () => {
        if (!el.isConnected) return
        el.classList.add('is-on')
        el.tabIndex = 0
      },
      hasSplash ? HINT_DELAY_MS.splash : HINT_DELAY_MS.noSplash
    )

    return { dismiss }
  }

  /** Aviso dentro del móvil. Devuelve { show(msg, ms), hide() }. */
  const createToast = screen => {
    const el = $('.an-toast', screen)
    let timer
    const show = (msg, ms = 2000) => {
      el.textContent = msg
      el.classList.toggle('is-long', msg.length > LONG_TOAST_CHARS)
      el.classList.add('is-on')
      clearTimeout(timer)
      timer = setTimeout(() => el.classList.remove('is-on'), ms)
    }
    const hide = () => el.classList.remove('is-on')
    return { show, hide }
  }

  /**
   * Pinta el escritorio dentro de `screen` y arranca sus piezas vivas.
   * Devuelve las referencias que necesita el resto del móvil.
   */
  const mountDesktop = (screen, { catalog, reduced }) => {
    applyWallpaper(screen)
    screen.innerHTML = desktopHTML({ profile: PF.data.profile, heroTech: PF.domain.portfolio.heroTech(), catalog })

    const home = $('.an-home', screen)
    // Las apps aparecen escalonadas: cada una con su índice
    $$('.an-app', home).forEach((button, i) => button.style.setProperty('--i', i))

    startClock(screen)
    const hint = setupHint(screen, reduced)
    const toast = createToast(screen)

    return {
      home,
      windows: $('.an-windows', screen),
      recents: $('.an-recents', screen),
      recentsTrack: $('.an-rec-track', screen),
      toast,
      dismissHint: hint.dismiss
    }
  }

  PF.define('features.phone', { mountDesktop })
})()
