/* =====================================================================
   ACOMPÁÑAME — mi TFG, reconstruido como app interactiva dentro del móvil
   Pantallas: inicio, sesiones (reserva real), notas + resumen IA, tareas,
   perfil de la psicóloga, chat, ajustes (tema oscuro) y capturas reales.
   Los datos son de demostración y viven solo mientras la página está abierta.

   Este archivo monta la app: el armazón (barra, menú lateral, diálogo y aviso),
   la navegación entre pantallas y el chat. Las pantallas están en screens.js,
   los botones en actions.js y los datos en demo-data.js.
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom
  const { clock } = PF.features.tfg.dates
  const { IMG, PSY, TITLES, DRAWER_ITEMS, REPLIES, FALLBACK, LIGHT_BG, DARK_BG, state } = PF.features.tfg.data
  const screens = PF.features.tfg.screens
  const actions = PF.features.tfg.actions

  const SNACK_MS = 2300
  const AI_THINK_MS = 1600
  const DIALOG_FOCUS_MS = 30
  const CHAT_FOCUS_MS = 350

  /** Tiempo que "tarda en escribir" la psicóloga: más cuanto más largo sea tu mensaje. */
  const replyDelay = text => 1400 + Math.min(text.length * 18, 1200)

  /* ---------- Armazón de la app ---------- */
  const drawerItemsHTML = () =>
    DRAWER_ITEMS.map(([to, icon, label]) => `<button type="button" data-a="drawerGo" data-to="${to}">${PF.ui.icons[icon]}<span>${label}</span></button>`).join('')

  const shellHTML = () => `
      <div class="ac" data-theme="${state.dark ? 'dark' : 'light'}">
        <header class="ac-bar">
          <button class="ac-bar-btn" type="button" data-a="nav"></button>
          <h3 class="ac-title"></h3>
          <button class="ac-me" type="button" data-a="drawer" aria-label="Mi cuenta"><img src="${IMG.me}" alt=""></button>
        </header>
        <div class="ac-stage"></div>
        <div class="ac-scrim" data-a="closeDrawer" hidden></div>
        <nav class="ac-drawer" aria-label="Menú de Acompáñame" inert>
          <div class="ac-drawer-head"><img src="${IMG.me}" alt=""><b>Mi cuenta</b><span>Paciente · modo demo</span></div>
          <div class="ac-drawer-items">
            ${drawerItemsHTML()}
          </div>
          <p class="ac-drawer-foot">TFG · Jesús Conde Barba</p>
        </nav>
        <div class="ac-dialog" hidden></div>
        <div class="ac-snack" role="status" aria-live="polite"></div>
      </div>`

  const dialogHTML = ({ title, html, text, ok, cancel }) => `
        <div class="ac-dialog-box" role="alertdialog" aria-label="${esc(title)}">
          <h4>${esc(title)}</h4>
          ${text ? `<p>${esc(text)}</p>` : ''}${html}
          <div class="ac-dialog-actions">
            ${cancel ? `<button type="button" data-d="cancel">${esc(cancel)}</button>` : ''}
            <button type="button" data-d="ok">${esc(ok)}</button>
          </div>
        </div>`

  /** Título de la barra: el nombre de la pantalla, o la psicóloga con su foto en el chat. */
  const titleHTML = name =>
    name === 'chat'
      ? `<span class="ac-chat-title"><img src="${IMG.psySm}" alt=""><span><b>${PSY}</b><small>En línea</small></span></span>`
      : esc(TITLES[name])

  /** Respuesta automática al mensaje: la primera que encaje o, si no, `nextFallback()`. */
  const replyTo = (text, nextFallback) => {
    const hit = REPLIES.find(([pattern]) => pattern.test(text))
    return hit ? hit[1] : nextFallback()
  }

  /* =====================================================================
     MONTAJE (lo llama el móvil cada vez que se abre la app)
     ===================================================================== */
  function mount(host, ctx) {
    let stack = ['home'] // historial de pantallas: la última es la visible
    let typingTimer = 0
    let aiTimer = 0
    let fallbackCount = 0

    host.innerHTML = shellHTML()

    const root = host.firstElementChild
    const stage = root.querySelector('.ac-stage')
    const bar = root.querySelector('.ac-bar')
    const navBtn = root.querySelector('[data-a="nav"]')
    const titleEl = root.querySelector('.ac-title')
    const drawer = root.querySelector('.ac-drawer')
    const scrim = root.querySelector('.ac-scrim')
    const dialogEl = root.querySelector('.ac-dialog')
    const snackEl = root.querySelector('.ac-snack')

    const applyStatusBar = () => ctx.setLight(!state.dark, state.dark ? DARK_BG : LIGHT_BG)
    applyStatusBar()

    /* ---------- Aviso (snackbar) ---------- */
    let snackTimer
    const snack = msg => {
      snackEl.textContent = msg
      snackEl.classList.add('is-on')
      clearTimeout(snackTimer)
      snackTimer = setTimeout(() => snackEl.classList.remove('is-on'), SNACK_MS)
    }

    /* ---------- Diálogo ---------- */
    // El foco se pone un instante después de abrir. Si el diálogo se cierra (o se
    // abre otro) antes de ese instante, hay que cancelarlo: la caja ya no existe.
    let dialogFocusTimer
    const cancelDialogFocus = () => clearTimeout(dialogFocusTimer)

    /** Pone el foco en el primer campo del diálogo (o en su botón principal). */
    const focusDialog = () => {
      const target = dialogEl.querySelector('input, textarea') || dialogEl.querySelector('[data-d="ok"]')
      if (target) target.focus({ preventScroll: true })
    }

    const closeDialog = () => {
      cancelDialogFocus()
      dialogEl.hidden = true
      dialogEl.innerHTML = ''
    }

    /**
     * Abre un diálogo. onOk(caja) se llama al pulsar el botón principal;
     * si devuelve false, el diálogo se queda abierto.
     */
    const dialog = ({ title, html = '', text = '', ok = 'Aceptar', cancel = 'Cancelar', onOk }) => {
      dialogEl.innerHTML = dialogHTML({ title, html, text, ok, cancel })
      dialogEl.hidden = false
      dialogEl.onclick = e => {
        const button = e.target.closest('[data-d]')
        // Clic fuera de la caja o en Cancelar: se cierra
        if (e.target === dialogEl || (button && button.dataset.d === 'cancel')) return closeDialog()
        if (button && button.dataset.d === 'ok') {
          const keepOpen = onOk && onOk(dialogEl) === false
          if (!keepOpen) closeDialog()
        }
      }
      cancelDialogFocus()
      dialogFocusTimer = setTimeout(focusDialog, DIALOG_FOCUS_MS)
    }

    /* ---------- Menú lateral ---------- */
    const setDrawer = open => {
      drawer.classList.toggle('is-open', open)
      drawer.inert = !open
      scrim.hidden = !open
      if (open) drawer.querySelector('button').focus({ preventScroll: true })
    }

    /* =====================================================================
       NAVEGACIÓN ENTRE PANTALLAS
       ===================================================================== */
    const current = () => stack[stack.length - 1]

    const screenHTML = (name, dir) => `<section class="ac-screen ac-s-${name}${dir === undefined ? '' : ` ${dir}`}">${screens[name](state, ctx)}</section>`

    /** Barra superior: menú en el inicio, flecha atrás en el resto; título de la pantalla. */
    const renderBar = name => {
      const I = PF.ui.icons
      const isHome = stack.length === 1
      navBtn.innerHTML = isHome ? I.menu : I.arrowLeft
      navBtn.setAttribute('aria-label', isHome ? 'Abrir menú' : 'Atrás')
      titleEl.innerHTML = titleHTML(name)
      bar.classList.toggle('is-chat', name === 'chat')
    }

    /** Pinta la pantalla actual entrando con la animación `dir` ('is-push' o 'is-pop'). */
    const show = (dir = '') => {
      const name = current()
      renderBar(name)
      stage.innerHTML = screenHTML(name, dir)
      afterRender(name)
    }

    /** Vuelve a pintar la pantalla actual tras un cambio de estado, sin perder el scroll. */
    const refresh = () => {
      const scr = stage.querySelector('.ac-screen')
      const top = scr ? scr.scrollTop : 0
      stage.innerHTML = screenHTML(current())
      stage.querySelector('.ac-screen').scrollTop = top
      afterRender(current(), true)
    }

    /* ---------- Lo que necesita cada pantalla después de pintarse ---------- */
    const setupChatScreen = isRefresh => {
      state.unread = 0
      const msgs = stage.querySelector('.ac-msgs')
      msgs.scrollTop = msgs.scrollHeight
      const form = stage.querySelector('.ac-compose')
      form.addEventListener('submit', e => {
        e.preventDefault()
        const input = form.querySelector('input')
        sendChat(input.value)
        input.value = ''
      })
      if (!isRefresh) setTimeout(() => form.querySelector('input').focus({ preventScroll: true }), CHAT_FOCUS_MS)
    }

    // En citas, el día elegido queda a la vista en la fila de días
    const setupAppointmentsScreen = () => {
      stage.querySelector('.ac-day.is-on')?.scrollIntoView({ block: 'nearest', inline: 'center' })
    }

    const afterRender = (name, isRefresh) => {
      if (name === 'chat') setupChatScreen(isRefresh)
      if (name === 'citas' && !isRefresh) setupAppointmentsScreen()
    }

    /** Va a una pantalla (si ya estaba en el historial, se mueve al final). */
    const go = (name, opts = {}) => {
      if (opts.tab) state.tab = opts.tab
      if (current() === name) return refresh()
      stack = name === 'home' ? ['home'] : [...stack.filter(s => s !== name), name]
      show('is-push')
    }

    /** Atrás: cierra el diálogo o el menú, o vuelve a la pantalla anterior. true si ha hecho algo. */
    const back = () => {
      if (!dialogEl.hidden) return closeDialog(), true
      if (drawer.classList.contains('is-open')) return setDrawer(false), true
      if (stack.length > 1) {
        stack.pop()
        show('is-pop')
        return true
      }
      return false
    }
    ctx.registerBack(back)

    /* =====================================================================
       CHAT: tu mensaje, "escribiendo…" y la respuesta automática
       ===================================================================== */
    // Las respuestas genéricas se van alternando (solo avanzan cuando se usan)
    const nextFallback = () => FALLBACK[fallbackCount++ % FALLBACK.length]

    const receiveReply = text => {
      state.chat = state.chat.filter(m => !m.typing)
      state.chat.push({ me: false, text: replyTo(text, nextFallback), time: clock() })
      if (current() === 'chat') return refresh()
      // Fuera del chat: cuenta como no leído y avisa
      state.unread++
      if (state.notif) snack(`Nuevo mensaje de ${PSY.split(' ')[0]}`)
      if (current() === 'home') refresh()
    }

    const sendChat = raw => {
      const text = raw.trim()
      if (!text) return
      state.chat.push({ me: true, text, time: clock() })
      state.chat.push({ typing: true })
      if (current() === 'chat') refresh()
      clearTimeout(typingTimer)
      typingTimer = setTimeout(() => receiveReply(text), replyDelay(text))
    }

    /* ---------- Resumen con IA (simulado) ---------- */
    const startAiSummary = () => {
      if (state.ai === 'done') state.aiVariant++
      state.ai = 'loading'
      refresh()
      clearTimeout(aiTimer)
      aiTimer = setTimeout(() => {
        state.ai = 'done'
        if (current() === 'notas') refresh()
      }, AI_THINK_MS)
    }

    const cancelAiSummary = () => {
      clearTimeout(aiTimer)
      state.ai = 'off'
      refresh()
    }

    /* ---------- Tema de la app ---------- */
    const setDarkTheme = dark => {
      root.dataset.theme = dark ? 'dark' : 'light'
      applyStatusBar()
    }

    /* =====================================================================
       BOTONES: cada data-a="acción" se resuelve en actions.js
       ===================================================================== */
    const app = {
      state,
      stage,
      project: ctx.project,
      current,
      stackDepth: () => stack.length,
      go,
      back,
      refresh,
      setDrawer,
      dialog,
      snack,
      sendChat,
      startAiSummary,
      cancelAiSummary,
      setDarkTheme
    }

    root.addEventListener('click', e => {
      const el = e.target.closest('[data-a]')
      if (!el || !root.contains(el)) return
      actions[el.dataset.a]?.(el, app)
    })

    show()
  }

  PF.features.nativeApps.register('acompaname', { mount })
})()
