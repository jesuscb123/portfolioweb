/* =====================================================================
   ACOMPÁÑAME — mi TFG, reconstruido como app interactiva dentro del móvil
   Pantallas: inicio, sesiones (reserva real), notas + resumen IA, tareas,
   perfil de la psicóloga, chat, ajustes (tema oscuro) y capturas reales.
   Los datos son de demostración y viven solo mientras la página está abierta.
   ===================================================================== */
;(function () {
  const I = window.ICONS
  const PF = window.PF
  const { esc } = PF

  const IMG = {
    me: 'assets/tfg/yo.jpg',
    psy: 'assets/tfg/elena.jpg',
    psySm: 'assets/tfg/elena-sm.jpg'
  }
  const PSY = 'Elena Ruíz Martín'
  const HOURS = [9, 10, 11, 12, 13, 14, 15, 16]
  const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const MON = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const pad = n => String(n).padStart(2, '0')
  const longDate = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  const noteDate = d => `${d.getDate()} ${MON[d.getMonth()].toLowerCase()}, ${d.getFullYear()}`
  const daysAgo = n => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    return d
  }
  const clock = () => {
    const d = new Date()
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  // Próximos días laborables (como en la app: sin fines de semana)
  const workdays = (n = 7) => {
    const out = []
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    while (out.length < n) {
      if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d))
      d.setDate(d.getDate() + 1)
    }
    return out
  }
  const isToday = d => d.toDateString() === new Date().toDateString()
  const isFree = (d, h) => {
    if (isToday(d) && h <= new Date().getHours()) return false
    return (d.getDate() * 7 + h) % 5 !== 0 // algunas horas ya ocupadas
  }

  /* ---------- Estado de la demo (se conserva al cerrar y reabrir la app) ---------- */
  const state = {
    dark: false,
    notif: true,
    remind: true,
    appointment: null,
    selDay: 0,
    selTime: null,
    histAll: false,
    tab: 'notas',
    openNote: 0,
    ai: 'off',
    aiVariant: 0,
    unread: 1,
    notes: [
      {
        title: 'Ahora me siento un poco mejor.',
        body: 'Siento una calidez inusual hoy. Es como si, después de meses de invierno, hubiera empezado a salir el sol dentro de mí. He logrado ver las cosas con más claridad y menos miedo.',
        date: noteDate(daysAgo(3))
      },
      {
        title: 'Un día difícil',
        body: 'Por la mañana noté las pulsaciones aceleradas y un nudo en el estómago antes de salir de casa. Probé la respiración que vimos en sesión y conseguí calmarme un poco.',
        date: noteDate(daysAgo(10))
      },
      {
        title: 'Después de la primera sesión',
        body: 'Me ha costado empezar a hablar, pero al final me he sentido escuchado. Quiero seguir escribiendo aquí lo que vaya sintiendo.',
        date: noteDate(daysAgo(17))
      }
    ],
    tasks: [
      { t: 'Respiración 4-7-8 cada mañana', note: 'Cinco minutos al despertar', done: true },
      { t: 'Escribir tres cosas buenas del día', note: 'Antes de dormir, en Mis notas', done: false },
      { t: 'Paseo de 20 minutos sin móvil', note: 'Al menos tres días esta semana', done: false },
      { t: 'Identificar un pensamiento automático', note: 'Lo revisaremos en la próxima sesión', done: false }
    ],
    history: [
      { date: daysAgo(7), time: '10:00–11:00' },
      { date: daysAgo(14), time: '11:00–12:00' },
      { date: daysAgo(21), time: '10:00–11:00' },
      { date: daysAgo(28), time: '12:00–13:00' }
    ],
    chat: [{ me: false, text: '¡Hola! ¿Qué tal te has encontrado esta semana? Recuerda que puedes escribirme cuando lo necesites 😊', time: '09:12' }]
  }

  const TITLES = {
    home: 'Acompáñame',
    citas: 'Mis Sesiones',
    notas: 'Mis notas',
    perfil: 'Perfil',
    chat: PSY,
    ajustes: 'Ajustes',
    capturas: 'Capturas reales'
  }

  const AI_TEXTS = [
    notes =>
      `Resumen:\n\nEn tus últimas ${notes.length} notas se aprecia una evolución positiva de tu estado emocional. En la más reciente, «${notes[0].title.replace(/\.$/, '')}», describes una sensación de calidez y claridad mental, lo que sugiere una mejoría.\n\nEn notas anteriores aparecen pulsaciones aceleradas y un nudo en el estómago, señales compatibles con ansiedad. Las técnicas de respiración parecen estar ayudándote: conviene mantenerlas y comentar los momentos más difíciles en la próxima sesión.`,
    notes =>
      `Resumen:\n\nHe analizado ${notes.length} notas. El tono general ha pasado de la preocupación a la esperanza: hablas de sentirte escuchado y de ver las cosas «con más claridad y menos miedo».\n\nPuntos a trabajar: la activación física por las mañanas y la constancia con las tareas terapéuticas. Puntos fuertes: tu capacidad para poner en palabras lo que sientes y aplicar lo visto en sesión.`
  ]

  const REPLIES = [
    [/cita|hueco|reserv|sesi[oó]n|hora/i, 'Esta semana tengo huecos libres. Puedes reservar directamente desde «Mis citas» y te llegará la confirmación 📅'],
    [/mejor|bien|genial|contento|feliz/i, '¡Qué alegría leer eso! Apúntalo en tus notas para que podamos verlo juntos en la próxima sesión 🌱'],
    [/ansiedad|nervios|mal|agobi|triste|miedo/i, 'Gracias por contármelo. Prueba la respiración 4-7-8 ahora mismo y escribe en tus notas qué ha pasado. Lo trabajamos en la sesión 💙'],
    [/gracias/i, '¡A ti por tu constancia! Nos vemos pronto 😊'],
    [/hola|buenas/i, '¡Hola! ¿En qué puedo ayudarte hoy?']
  ]
  const FALLBACK = ['Te leo. Cuéntame un poco más, ¿cómo te has sentido al respecto?', 'Entiendo. Lo hablamos con calma en la próxima sesión, ¿te parece?']

  /* =====================================================================
     MONTAJE
     ===================================================================== */
  function mount(host, ctx) {
    let stack = ['home']
    let typingTimer = 0
    let aiTimer = 0
    let fallback = 0

    host.innerHTML = `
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
            ${[
              ['home', I.home, 'Inicio'],
              ['citas', I.mCalendar, 'Mis citas'],
              ['notas', I.mInfo, 'Mis notas'],
              ['tareas', I.mCheck, 'Mis tareas'],
              ['chat', I.comment, 'Mensajes'],
              ['perfil', I.mPerson, 'Mi psicóloga'],
              ['ajustes', I.mGear, 'Ajustes'],
              ['capturas', I.image, 'Capturas reales']
            ]
              .map(([to, icon, label]) => `<button type="button" data-a="drawerGo" data-to="${to}">${icon}<span>${label}</span></button>`)
              .join('')}
          </div>
          <p class="ac-drawer-foot">TFG · Jesús Conde Barba</p>
        </nav>
        <div class="ac-dialog" hidden></div>
        <div class="ac-snack" role="status" aria-live="polite"></div>
      </div>`

    const root = host.firstElementChild
    const stage = root.querySelector('.ac-stage')
    const bar = root.querySelector('.ac-bar')
    const navBtn = root.querySelector('[data-a="nav"]')
    const titleEl = root.querySelector('.ac-title')
    const drawer = root.querySelector('.ac-drawer')
    const scrim = root.querySelector('.ac-scrim')
    const dialogEl = root.querySelector('.ac-dialog')
    const snackEl = root.querySelector('.ac-snack')

    ctx.setLight(!state.dark, state.dark ? '#11141B' : '#E8EFFF')

    /* ---------- Utilidades de la app ---------- */
    let snackTimer
    const snack = msg => {
      snackEl.textContent = msg
      snackEl.classList.add('is-on')
      clearTimeout(snackTimer)
      snackTimer = setTimeout(() => snackEl.classList.remove('is-on'), 2300)
    }

    const dialog = ({ title, html = '', text = '', ok = 'Aceptar', cancel = 'Cancelar', onOk }) => {
      dialogEl.innerHTML = `
        <div class="ac-dialog-box" role="alertdialog" aria-label="${esc(title)}">
          <h4>${esc(title)}</h4>
          ${text ? `<p>${esc(text)}</p>` : ''}${html}
          <div class="ac-dialog-actions">
            ${cancel ? `<button type="button" data-d="cancel">${esc(cancel)}</button>` : ''}
            <button type="button" data-d="ok">${esc(ok)}</button>
          </div>
        </div>`
      dialogEl.hidden = false
      dialogEl.onclick = e => {
        const b = e.target.closest('[data-d]')
        if (e.target === dialogEl || (b && b.dataset.d === 'cancel')) return closeDialog()
        if (b && b.dataset.d === 'ok') {
          const keep = onOk && onOk(dialogEl) === false
          if (!keep) closeDialog()
        }
      }
      setTimeout(() => (dialogEl.querySelector('input, textarea') || dialogEl.querySelector('[data-d="ok"]')).focus({ preventScroll: true }), 30)
    }
    const closeDialog = () => {
      dialogEl.hidden = true
      dialogEl.innerHTML = ''
    }

    const setDrawer = open => {
      drawer.classList.toggle('is-open', open)
      drawer.inert = !open
      scrim.hidden = !open
      if (open) drawer.querySelector('button').focus({ preventScroll: true })
    }

    const tile = (to, icon, title, text, extra = '') =>
      `<button class="ac-tile" type="button" data-a="go" data-to="${to}" ${extra}>
         <span class="ac-ic">${I[icon]}</span>
         <b>${title}</b><small>${text}</small>
       </button>`

    const apptText = a => `${DOW[a.day.getDay()]} ${a.day.getDate()} ${MON[a.day.getMonth()].toLowerCase()} · ${pad(a.h)}:00`

    /* =====================================================================
       PANTALLAS
       ===================================================================== */
    const R = {
      home: () => {
        const a = state.appointment
        const pending = state.tasks.filter(t => !t.done).length
        return `
          <div class="ac-card ac-grad ac-citas-card">
            <span class="ac-round">${I.mPerson}</span>
            <div class="ac-grow">
              <b>Tus citas</b>
              <p>${a ? `Próxima sesión: <strong>${apptText(a)}</strong> con ${PSY}.` : 'No tienes citas próximas. Consulta o reserva desde Mis citas.'}</p>
            </div>
            <button class="ac-pill" type="button" data-a="go" data-to="citas">Gestionar</button>
          </div>
          <div class="ac-grid">
            ${tile('notas', 'mInfo', 'Mis notas', 'Consulta y escribe tus notas.', 'data-tab="notas"')}
            ${tile('notas', 'mCheck', 'Mis tareas', pending ? `${pending} tareas terapéuticas pendientes.` : '¡Todas tus tareas completadas!', 'data-tab="tareas"')}
            ${tile('citas', 'mCalendar', 'Citas', 'Gestiona tus próximas sesiones.')}
            ${tile('ajustes', 'mGear', 'Ajustes', 'Configura tu cuenta y tema.')}
          </div>
          <div class="ac-card ac-grad ac-psy">
            <div class="ac-psy-top">
              <img src="${IMG.psySm}" alt="">
              <div class="ac-grow"><b>Psicólogo actual</b><span>${PSY}</span></div>
              <button class="ac-pill" type="button" data-a="go" data-to="perfil">Ver perfil</button>
            </div>
            <button class="ac-pill ac-pill-wide" type="button" data-a="go" data-to="chat">
              Enviar mensaje${state.unread ? `<span class="ac-badge" aria-label="${state.unread} sin leer">${state.unread}</span>` : ''}
            </button>
          </div>`
      },

      citas: () => {
        const a = state.appointment
        const days = workdays()
        const day = days[state.selDay]
        const hist = state.history.slice(0, state.histAll ? 4 : 2)
        return `
          <div class="ac-card">
            <h4 class="ac-h">Tu Próxima Cita</h4>
            ${
              a
                ? `<div class="ac-next">
                     <span class="ac-next-date"><b>${a.day.getDate()}</b><small>${MON[a.day.getMonth()]}</small></span>
                     <div class="ac-grow"><b>${longDate.format(a.day)}</b><span>${pad(a.h)}:00 – ${pad(a.h + 1)}:00 · ${PSY}</span></div>
                   </div>
                   <div class="ac-row2">
                     <button class="ac-btn ac-btn-out" type="button" data-a="cancelAppt">Cancelar</button>
                     <button class="ac-btn" type="button" data-a="go" data-to="chat">Mensaje</button>
                   </div>`
                : `<p class="ac-empty">${I.mCalendar}<span>No tienes citas activas. Tu bienestar es lo primero.</span></p>
                   <button class="ac-btn ac-btn-block" type="button" data-a="book">Reservar Nueva Sesión</button>`
            }
          </div>

          <div class="ac-card" id="ac-quick">
            <h4 class="ac-h">Reserva Rápida</h4>
            <div class="ac-days" role="radiogroup" aria-label="Día">
              ${days
                .map(
                  (d, i) => `<button class="ac-day ${i === state.selDay ? 'is-on' : ''}" type="button" role="radio" aria-checked="${i === state.selDay}" data-a="day" data-i="${i}">
                    <small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small>
                  </button>`
                )
                .join('')}
            </div>
            <p class="ac-note">Horario de atención habitual: 09:00–17:00</p>
            <div class="ac-times" role="radiogroup" aria-label="Hora">
              ${HOURS.map(h => {
                const free = isFree(day, h)
                return `<button class="ac-time ${state.selTime === h ? 'is-on' : ''}" type="button" role="radio" aria-checked="${state.selTime === h}" data-a="time" data-h="${h}" ${free ? '' : 'disabled'}>${pad(h)}:00</button>`
              }).join('')}
            </div>
            ${
              state.selTime !== null
                ? `<button class="ac-btn ac-btn-block ac-mt" type="button" data-a="book">Reservar ${DOW[day.getDay()]} ${day.getDate()} · ${pad(state.selTime)}:00</button>`
                : ''
            }
          </div>

          <div class="ac-card">
            <h4 class="ac-h">Historial de Sesiones</h4>
            ${hist
              .map(
                r => `<div class="ac-hist">
                  <div><b>${PSY}</b><span>${pad(r.date.getDate())}/${pad(r.date.getMonth() + 1)}/${r.date.getFullYear()} · ${r.time}</span></div>
                  <span class="ac-tag">Finalizada</span>
                </div>`
              )
              .join('')}
            <button class="ac-btn ac-btn-out ac-btn-block ac-mt" type="button" data-a="histAll">${state.histAll ? 'Ver menos' : 'Ver historial completo'}</button>
          </div>`
      },

      notas: () => `
        <div class="ac-seg" role="tablist">
          <button type="button" role="tab" aria-selected="${state.tab === 'notas'}" class="${state.tab === 'notas' ? 'is-on' : ''}" data-a="tab" data-tab="notas">Notas</button>
          <button type="button" role="tab" aria-selected="${state.tab === 'tareas'}" class="${state.tab === 'tareas' ? 'is-on' : ''}" data-a="tab" data-tab="tareas">Tareas</button>
        </div>
        ${state.tab === 'notas' ? notasTab() : tareasTab()}`,

      perfil: () => `
        <div class="ac-prof">
          <span class="ac-prof-photo-wrap"><img class="ac-prof-photo" src="${IMG.psy}" alt="${PSY}"><span class="ac-verified" aria-label="Psicóloga verificada">${I.check}</span></span>
          <h4>${PSY}</h4>
          <span class="ac-soft-chip">Valoración de la comunidad — próximamente</span>
        </div>
        <div class="ac-about">
          <h5>Sobre mí</h5>
          <p>Especialista en psicología clínica con enfoque humanista. Acompaño a mis pacientes en la superación de crisis vitales, fomentando el autoconocimiento y la resiliencia. Mi objetivo es proporcionar un espacio seguro donde puedas sanar, crecer y alcanzar tu máximo equilibrio personal.</p>
          <div class="ac-info"><span class="ac-ic">${I.mInfo}</span><div><b>Educación / colegiado</b><span>AN-12345</span></div></div>
          <div class="ac-info"><span class="ac-ic">${I.mCalendar}</span><div><b>Disponibilidad</b><span>Consulta horas al agendar una cita.</span></div></div>
          <h5>Especialidades</h5>
          <div class="ac-specs">${['Crisis vitales', 'Autoconocimiento', 'Resiliencia', 'Enfoque humanista'].map(s => `<span>${s}</span>`).join('')}</div>
        </div>
        <div class="ac-row2">
          <button class="ac-btn ac-btn-out" type="button" data-a="go" data-to="chat">Mensaje</button>
          <button class="ac-btn" type="button" data-a="go" data-to="citas">Reservar</button>
        </div>
        <button class="ac-btn ac-btn-block" type="button" data-a="cancelTherapy">Cancelar terapia</button>`,

      chat: () => `
        <div class="ac-msgs" aria-live="polite">
          <span class="ac-day-chip">Hoy</span>
          <span class="ac-demo-note">Demo: Elena responde automáticamente</span>
          ${state.chat.map(bubble).join('')}
        </div>
        <div class="ac-quick">
          ${['¿Tienes hueco esta semana?', 'Hoy me siento mejor', 'Gracias por la sesión'].map(q => `<button type="button" data-a="quick">${q}</button>`).join('')}
        </div>
        <form class="ac-compose" autocomplete="off">
          <input type="text" placeholder="Escribe un mensaje…" aria-label="Mensaje">
          <button type="submit" aria-label="Enviar">${I.send}</button>
        </form>`,

      ajustes: () => `
        <div class="ac-card ac-list">
          ${sw('dark', I.moon, 'Tema oscuro', 'Cambia los colores de la app')}
          ${sw('notif', I.bell, 'Notificaciones', 'Mensajes de tu psicóloga')}
          ${sw('remind', I.mCalendar, 'Recordatorio de citas', 'Aviso 24 h antes de cada sesión')}
        </div>
        <div class="ac-card ac-list">
          <button class="ac-row" type="button" data-a="go" data-to="capturas">${I.image}<span class="ac-grow"><b>Capturas reales</b><small>Pantallas de la app en un móvil</small></span>${I.chevronRight}</button>
          <button class="ac-row" type="button" data-a="about">${I.mInfo}<span class="ac-grow"><b>Acerca de</b><small>Trabajo de Fin de Grado</small></span>${I.chevronRight}</button>
        </div>`,

      capturas: () => `
        <p class="ac-lead">Así se ve Acompáñame en un móvil Android real. Desliza para ver más.</p>
        <div class="ac-shots">
          ${(ctx.project.screens || [])
            .map(
              (src, i) => `<figure><img src="${esc(src)}" alt="Captura ${i + 1} de Acompáñame" loading="lazy"><figcaption>${['Inicio', 'Mis sesiones', 'Resumen con IA (vista del psicólogo)', 'Perfil del psicólogo'][i] || ''}</figcaption></figure>`
            )
            .join('')}
        </div>`
    }

    const sw = (key, icon, title, sub) =>
      `<button class="ac-row" type="button" role="switch" aria-checked="${state[key]}" data-a="switch" data-k="${key}">
         ${icon}<span class="ac-grow"><b>${title}</b><small>${sub}</small></span><span class="ac-switch"><i></i></span>
       </button>`

    const bubble = m =>
      m.typing
        ? `<div class="ac-bubble is-her ac-typing" aria-label="Elena está escribiendo"><i></i><i></i><i></i></div>`
        : `<div class="ac-bubble ${m.me ? 'is-me' : 'is-her'}">${esc(m.text)}<small>${m.time}${m.me ? ' ✓✓' : ''}</small></div>`

    const notasTab = () => {
      const notes = state.notes
      let ai = ''
      if (state.ai === 'off') {
        ai = `<button class="ac-ai-cta" type="button" data-a="ai">
                <span class="ac-ai-avatar">${I.sparkle}</span>
                <span class="ac-grow"><b>Resumen con IA</b><small>Analiza tus ${notes.length} notas en segundos</small></span>${I.chevronRight}
              </button>`
      } else {
        const loading = state.ai === 'loading'
        const text = AI_TEXTS[state.aiVariant % AI_TEXTS.length](notes)
        ai = `<div class="ac-ai">
          <div class="ac-ai-head"><span class="ac-ai-avatar">IA</span><b class="ac-grow">Resumen con IA</b>
            <button class="ac-icon-btn" type="button" data-a="aiClose" aria-label="Cerrar resumen">${I.close}</button></div>
          ${
            loading
              ? `<div class="ac-ai-loading"><span>Analizando ${notes.length} notas…</span><i></i><i></i><i></i></div>`
              : `<p class="ac-ai-text">${text
                  .split(/(\s+)/)
                  .map((w, i) => (w.trim() ? `<span style="--i:${i}">${esc(w)}</span>` : w))
                  .join('')}</p>`
          }
          <div class="ac-ai-foot">
            <button class="ac-regen" type="button" data-a="ai" ${loading ? 'disabled' : ''}>${I.refresh}Regenerar</button>
            <span>${I.mInfo}${notes.length} notas analizadas</span>
          </div>
          <small class="ac-ai-disclaimer">En esta demo el resumen se simula sin conexión.</small>
        </div>`
      }
      return `${ai}
        ${notes
          .map(
            (n, i) => `<article class="ac-note-card ${state.openNote === i ? 'is-open' : ''}">
              <button class="ac-note-head" type="button" data-a="note" data-i="${i}" aria-expanded="${state.openNote === i}"><b>${esc(n.title)}</b>${I.chevronDown}</button>
              <div class="ac-note-body"><p>${esc(n.body)}</p><span class="ac-note-date">${I.mCalendar}${esc(n.date)}</span></div>
            </article>`
          )
          .join('')}
        <button class="ac-fab" type="button" data-a="newNote" aria-label="Nueva nota">${I.plus}</button>`
    }

    const tareasTab = () => {
      const done = state.tasks.filter(t => t.done).length
      const pct = Math.round((done / state.tasks.length) * 100)
      return `
        <div class="ac-card">
          <div class="ac-prog-head"><b>Progreso de la semana</b><span>${done}/${state.tasks.length}</span></div>
          <div class="ac-prog"><i style="width:${pct}%"></i></div>
          <p class="ac-note">Tareas asignadas por ${PSY}</p>
        </div>
        <ul class="ac-tasks">
          ${state.tasks
            .map(
              (t, i) => `<li><button class="ac-task ${t.done ? 'is-done' : ''}" type="button" role="checkbox" aria-checked="${t.done}" data-a="task" data-i="${i}">
                <span class="ac-check">${I.check}</span><span class="ac-grow"><b>${esc(t.t)}</b><small>${esc(t.note)}</small></span>
              </button></li>`
            )
            .join('')}
        </ul>`
    }

    /* =====================================================================
       NAVEGACIÓN
       ===================================================================== */
    const current = () => stack[stack.length - 1]

    const show = (dir = '') => {
      const name = current()
      const isHome = stack.length === 1
      navBtn.innerHTML = isHome ? I.menu : I.arrowLeft
      navBtn.setAttribute('aria-label', isHome ? 'Abrir menú' : 'Atrás')
      titleEl.innerHTML =
        name === 'chat'
          ? `<span class="ac-chat-title"><img src="${IMG.psySm}" alt=""><span><b>${PSY}</b><small>En línea</small></span></span>`
          : esc(TITLES[name])
      bar.classList.toggle('is-chat', name === 'chat')
      stage.innerHTML = `<section class="ac-screen ac-s-${name} ${dir}">${R[name]()}</section>`
      after(name)
    }

    const refresh = () => {
      const scr = stage.querySelector('.ac-screen')
      const top = scr ? scr.scrollTop : 0
      stage.innerHTML = `<section class="ac-screen ac-s-${current()}">${R[current()]()}</section>`
      stage.querySelector('.ac-screen').scrollTop = top
      after(current(), true)
    }

    const after = (name, isRefresh) => {
      if (name === 'chat') {
        state.unread = 0
        const msgs = stage.querySelector('.ac-msgs')
        msgs.scrollTop = msgs.scrollHeight
        const form = stage.querySelector('.ac-compose')
        form.addEventListener('submit', e => {
          e.preventDefault()
          const input = form.querySelector('input')
          send(input.value)
          input.value = ''
        })
        if (!isRefresh) setTimeout(() => form.querySelector('input').focus({ preventScroll: true }), 350)
      }
      if (name === 'citas' && !isRefresh) {
        const sel = stage.querySelector('.ac-day.is-on')
        sel?.scrollIntoView({ block: 'nearest', inline: 'center' })
      }
    }

    const go = (name, opts = {}) => {
      if (opts.tab) state.tab = opts.tab
      if (current() === name) return refresh()
      stack = name === 'home' ? ['home'] : [...stack.filter(s => s !== name), name]
      show('is-push')
    }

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

    /* ---------- Chat ---------- */
    const send = raw => {
      const text = raw.trim()
      if (!text) return
      state.chat.push({ me: true, text, time: clock() })
      state.chat.push({ typing: true })
      if (current() === 'chat') refresh()
      clearTimeout(typingTimer)
      typingTimer = setTimeout(() => {
        state.chat = state.chat.filter(m => !m.typing)
        const hit = REPLIES.find(([re]) => re.test(text))
        state.chat.push({ me: false, text: hit ? hit[1] : FALLBACK[fallback++ % FALLBACK.length], time: clock() })
        if (current() === 'chat') refresh()
        else {
          state.unread++
          if (state.notif) snack(`Nuevo mensaje de ${PSY.split(' ')[0]}`)
          if (current() === 'home') refresh()
        }
      }, 1400 + Math.min(text.length * 18, 1200))
    }

    /* ---------- Acciones ---------- */
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-a]')
      if (!el || !root.contains(el)) return
      const a = el.dataset.a

      switch (a) {
        case 'nav':
          if (stack.length > 1) back()
          else setDrawer(true)
          break
        case 'drawer':
          setDrawer(true)
          break
        case 'closeDrawer':
          setDrawer(false)
          break
        case 'drawerGo': {
          setDrawer(false)
          const to = el.dataset.to
          if (to === 'tareas') go('notas', { tab: 'tareas' })
          else if (to === 'notas') go('notas', { tab: 'notas' })
          else go(to)
          break
        }
        case 'go':
          go(el.dataset.to, { tab: el.dataset.tab })
          break

        // Citas
        case 'day':
          state.selDay = +el.dataset.i
          state.selTime = null
          refresh()
          break
        case 'time':
          state.selTime = +el.dataset.h
          refresh()
          break
        case 'book': {
          if (state.selTime === null) {
            stage.querySelector('#ac-quick')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            snack('Elige un día y una hora en Reserva Rápida')
            break
          }
          const day = workdays()[state.selDay]
          const h = state.selTime
          dialog({
            title: state.appointment ? '¿Cambiar tu cita?' : '¿Confirmar reserva?',
            text: `Sesión con ${PSY} el ${longDate.format(day)} de ${pad(h)}:00 a ${pad(h + 1)}:00.`,
            ok: 'Reservar',
            onOk: () => {
              state.appointment = { day, h }
              state.selTime = null
              refresh()
              snack('Sesión reservada ✓ Te enviaremos un recordatorio')
              stage.querySelector('.ac-screen').scrollTo({ top: 0, behavior: 'smooth' })
            }
          })
          break
        }
        case 'cancelAppt':
          dialog({
            title: '¿Cancelar la cita?',
            text: `Se liberará tu hueco del ${apptText(state.appointment)}.`,
            ok: 'Cancelar cita',
            cancel: 'Volver',
            onOk: () => {
              state.appointment = null
              refresh()
              snack('Cita cancelada')
            }
          })
          break
        case 'histAll':
          state.histAll = !state.histAll
          refresh()
          break

        // Notas y tareas
        case 'tab':
          state.tab = el.dataset.tab
          refresh()
          break
        case 'note':
          state.openNote = state.openNote === +el.dataset.i ? -1 : +el.dataset.i
          refresh()
          break
        case 'ai':
          if (state.ai === 'done') state.aiVariant++
          state.ai = 'loading'
          refresh()
          clearTimeout(aiTimer)
          aiTimer = setTimeout(() => {
            state.ai = 'done'
            if (current() === 'notas') refresh()
          }, 1600)
          break
        case 'aiClose':
          clearTimeout(aiTimer)
          state.ai = 'off'
          refresh()
          break
        case 'newNote':
          dialog({
            title: 'Nueva nota',
            html: `<input class="ac-field" type="text" placeholder="Título" maxlength="60">
                   <textarea class="ac-field" rows="5" placeholder="¿Cómo te sientes hoy?"></textarea>`,
            ok: 'Guardar',
            onOk: box => {
              const title = box.querySelector('input').value.trim()
              const body = box.querySelector('textarea').value.trim()
              if (!title && !body) {
                box.querySelector('input').focus()
                return false
              }
              state.notes.unshift({ title: title || 'Sin título', body: body || '—', date: noteDate(new Date()) })
              state.openNote = 0
              if (state.ai !== 'off') state.ai = 'off'
              refresh()
              snack('Nota guardada')
            }
          })
          break
        case 'task': {
          const t = state.tasks[+el.dataset.i]
          t.done = !t.done
          refresh()
          if (state.tasks.every(x => x.done)) snack('¡Todas las tareas completadas! 🎉')
          break
        }

        // Perfil
        case 'cancelTherapy':
          dialog({
            title: '¿Cancelar la terapia?',
            text: `Dejarás de estar vinculado a ${PSY}. En esta demo la acción está desactivada.`,
            ok: 'Entendido',
            cancel: ''
          })
          break

        // Chat
        case 'quick':
          send(el.textContent)
          break

        // Ajustes
        case 'switch': {
          const k = el.dataset.k
          state[k] = !state[k]
          if (k === 'dark') {
            root.dataset.theme = state.dark ? 'dark' : 'light'
            ctx.setLight(!state.dark, state.dark ? '#11141B' : '#E8EFFF')
          }
          refresh()
          snack(
            k === 'dark'
              ? `Tema ${state.dark ? 'oscuro' : 'claro'} activado`
              : `${k === 'notif' ? 'Notificaciones' : 'Recordatorios'} ${state[k] ? 'activadas' : 'desactivadas'}`
          )
          break
        }
        case 'about':
          dialog({
            title: 'Acompáñame',
            text: 'Trabajo de Fin de Grado de Jesús Conde Barba: una app Android para acompañar a pacientes durante su terapia psicológica. Esta es una demo interactiva con datos ficticios.',
            ok: 'Cerrar',
            cancel: ''
          })
          break
      }
    })

    show()
  }

  window.NativeApps = window.NativeApps || {}
  window.NativeApps.acompaname = { mount }
})()
