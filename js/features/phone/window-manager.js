/* =====================================================================
   MÓVIL · VENTANAS
   Abre cada app creciendo desde su icono y la cierra encogiéndola hacia él.
   Lleva la lista de recientes y decide qué hace el botón Atrás.
   Cómo se pinta y se comporta cada tipo de app está en apps/*.js
   (PF.features.phone.kinds[kind] = { render, setup, focus }).
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom

  const MAX_RECENTS = 6
  const OPEN_MS = 420
  const OPEN_PLAIN_MS = 260
  const CLOSE_MS = 340
  const FOCUS_DELAY_MS = 60
  const DEFAULT_FOCUS = 'button, a, input'

  /**
   * `phone`   → contexto compartido del móvil (screen, catalog, toast, reduced…)
   * `desktop` → referencias del escritorio (home, windows, recents, recentsTrack, dismissHint)
   */
  const createWindowManager = (phone, desktop) => {
    const { screen, catalog, reduced } = phone
    const { home, windows, recents: recentsEl, recentsTrack } = desktop
    const kinds = () => PF.features.phone.kinds

    let current = null // ventana abierta: { app, el, light?, back? }
    let recents = [] // ids de las apps usadas, la más reciente primero

    /* ---------- Animación desde / hacia el icono ---------- */
    /** Rectángulo del icono de la app en el escritorio (o null si no tiene). */
    const iconRectFor = id => {
      const btn = $(`.an-home [data-app="${id}"] .app-icon`, screen) || $(`.an-home [data-app="${id}"]`, screen)
      return btn ? btn.getBoundingClientRect() : null
    }

    /** Transform que encoge la pantalla entera hasta ocupar el rectángulo `r`. */
    const morph = r => {
      const s = screen.getBoundingClientRect()
      const tx = r.left + r.width / 2 - (s.left + s.width / 2)
      const ty = r.top + r.height / 2 - (s.top + s.height / 2)
      return `translate(${tx}px, ${ty}px) scale(${r.width / s.width}, ${r.height / s.height})`
    }

    const animateOpen = (el, iconRect) => {
      if (reduced || !el.animate) return
      if (iconRect) {
        el.animate(
          [
            { transform: morph(iconRect), borderRadius: '40%', opacity: 0.4 },
            { transform: 'none', borderRadius: '0', opacity: 1 }
          ],
          { duration: OPEN_MS, easing: 'cubic-bezier(.2, .9, .25, 1)' }
        )
      } else {
        el.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: OPEN_PLAIN_MS, easing: 'ease-out' })
      }
    }

    const animateCloseAndRemove = (el, iconRect) => {
      if (!reduced && iconRect && el.animate) {
        el.animate(
          [
            { transform: 'none', borderRadius: '0', opacity: 1 },
            { transform: morph(iconRect), borderRadius: '40%', opacity: 0 }
          ],
          { duration: CLOSE_MS, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }
        ).finished.then(() => el.remove())
      } else {
        el.remove()
      }
    }

    /* ---------- Estado visual del móvil ---------- */
    /** Barra de estado clara/oscura y escritorio inactivo mientras hay una app o los recientes encima. */
    const syncChrome = () => {
      const open = !!current
      screen.classList.toggle('has-app', open)
      screen.classList.toggle('is-light', open && (current.light ?? !!current.app.light))
      home.inert = open || !recentsEl.hidden
    }

    const isCurrent = win => current === win

    /* ---------- Abrir ---------- */
    const createWindowEl = app => {
      const el = document.createElement('section')
      el.className = `an-win an-win-${app.kind}`
      el.setAttribute('role', 'dialog')
      el.setAttribute('aria-label', app.project ? app.project.name : app.name)
      el.innerHTML = kinds()[app.kind].render(app, phone)
      return el
    }

    const rememberRecent = id => {
      if (id !== 'search') recents = [id, ...recents.filter(x => x !== id)].slice(0, MAX_RECENTS)
    }

    /** Pone el foco dentro de la app recién abierta (cada tipo puede elegir dónde, o nada). */
    const focusInside = (kind, el) => {
      const selector = kind.focus === undefined ? DEFAULT_FOCUS : kind.focus
      if (selector) setTimeout(() => $(selector, el)?.focus({ preventScroll: true }), FOCUS_DELAY_MS)
    }

    /** Las redes no tienen ventana: se abren en otra pestaña. */
    const openLink = app => {
      phone.toast(`Abriendo ${app.name}…`)
      window.open(app.href, '_blank', 'noopener')
    }

    /** Abre una app. Con { instant: true } no crece desde su icono (p. ej. desde recientes). */
    const open = (id, opts = {}) => {
      const app = catalog.byId(id)
      if (!app) return
      desktop.dismissHint()
      if (app.kind === 'link') return openLink(app)

      hideRecents()
      if (current) dropWindow(current)

      const el = createWindowEl(app)
      windows.appendChild(el)
      current = { app, el }
      rememberRecent(id)
      syncChrome()

      animateOpen(el, opts.instant ? null : iconRectFor(id))

      const kind = kinds()[app.kind]
      kind.setup?.(app, el, phone, current)
      focusInside(kind, el)
    }

    /* ---------- Cerrar ---------- */
    /** Quita una ventana al momento (sin animación). */
    function dropWindow(win) {
      win.el.dispatchEvent(new Event('app:close'))
      win.el.remove()
    }

    /** Cierra la app abierta encogiéndola hacia su icono y devuelve el foco a él. */
    const close = () => {
      if (!current) return
      const win = current
      current = null
      syncChrome()
      win.el.dispatchEvent(new Event('app:close'))
      win.el.inert = true
      animateCloseAndRemove(win.el, iconRectFor(win.app.id))
      $(`.an-home [data-app="${win.app.id}"]`, screen)?.focus({ preventScroll: true })
    }

    /** Si la ventana abierta es la de esa app, la quita. */
    const dropIfCurrent = id => {
      if (current && current.app.id === id) {
        dropWindow(current)
        current = null
      }
    }

    /* ---------- Recientes ---------- */
    /** Miniatura de una app en recientes: su captura, su portada o su icono. */
    const previewFor = app => {
      if (app.kind === 'web' && app.project.screenshot) return `<img src="${esc(app.project.screenshot)}" alt="">`
      if (app.kind === 'native' && app.project.image) return `<img src="${esc(app.project.image)}" alt="">`
      if (app.project) return PF.ui.media.cover(app.project)
      return `<span class="an-rec-blank" style="--bg:${app.bg}">${PF.ui.icons[app.glyph] || ''}</span>`
    }

    const recentCardHTML = app => {
      const { iconHTML } = PF.features.phone.ui
      return `<div class="an-rec-card">
              <button class="an-rec-open" type="button" data-app="${app.id}" data-instant aria-label="Volver a ${esc(app.name)}">
                <span class="an-rec-head">${iconHTML(app)}${esc(app.name)}</span>
                <span class="an-rec-body">${previewFor(app)}</span>
              </button>
              <button class="an-rec-x" type="button" data-remove="${app.id}" aria-label="Cerrar ${esc(app.name)}">${PF.ui.icons.close}</button>
            </div>`
    }

    function showRecents() {
      recentsTrack.innerHTML = recents.length
        ? recents.map(catalog.byId).filter(Boolean).map(recentCardHTML).join('')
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

    const toggleRecents = () => (recentsEl.hidden ? showRecents : hideRecents)()

    const recentsOpen = () => !recentsEl.hidden

    /** Quita una app de recientes (y su ventana, si estaba abierta). */
    const removeRecent = id => {
      recents = recents.filter(x => x !== id)
      dropIfCurrent(id)
      showRecents()
    }

    /** Borra todos los recientes y la ventana abierta. */
    const clearRecents = () => {
      recents = []
      if (current) {
        dropWindow(current)
        current = null
      }
      hideRecents()
      phone.toast('Apps recientes borradas')
    }

    /* ---------- Botones de Android ---------- */
    const goHome = () => {
      hideRecents()
      close()
    }

    /** Atrás: cierra recientes; si no, deja que la app navegue hacia atrás; si no, cierra la app. */
    const back = () => {
      if (!recentsEl.hidden) return hideRecents()
      if (current && current.back && current.back()) return
      if (current) return close()
      phone.toast('Ya estás en el escritorio')
    }

    return {
      open,
      close,
      back,
      goHome,
      toggleRecents,
      hideRecents,
      recentsOpen,
      removeRecent,
      clearRecents,
      syncChrome,
      isCurrent,
      hasOpenApp: () => !!current
    }
  }

  PF.define('features.phone', { createWindowManager })
})()
