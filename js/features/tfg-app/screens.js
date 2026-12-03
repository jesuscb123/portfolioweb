/* =====================================================================
   ACOMPÁÑAME · PANTALLAS
   Cada pantalla es una función (state, ctx) → HTML. No tocan el DOM ni
   cambian el estado: solo lo pintan. Los botones llevan data-a="acción",
   que gestiona actions.js.
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom
  const { HOURS, DOW, MON, pad, longDate, workdays, isFree, appointmentText } = PF.features.tfg.dates
  const { IMG, PSY, AI_TEXTS, SPECIALTIES, QUICK_REPLIES, SCREENSHOT_CAPTIONS } = PF.features.tfg.data
  const icons = () => PF.ui.icons

  /* =====================================================================
     PIEZAS COMUNES
     ===================================================================== */
  /** Botón grande del inicio que lleva a otra pantalla. */
  const tile = (to, icon, title, text, extra = '') =>
    `<button class="ac-tile" type="button" data-a="go" data-to="${to}" ${extra}>
         <span class="ac-ic">${icons()[icon]}</span>
         <b>${title}</b><small>${text}</small>
       </button>`

  /** Interruptor de Ajustes enlazado a state[key]. */
  const settingSwitch = (state, key, icon, title, sub) =>
    `<button class="ac-row" type="button" role="switch" aria-checked="${state[key]}" data-a="switch" data-k="${key}">
         ${icon}<span class="ac-grow"><b>${title}</b><small>${sub}</small></span><span class="ac-switch"><i></i></span>
       </button>`

  /** Burbuja del chat (o los tres puntos de "escribiendo…"). */
  const bubble = m =>
    m.typing
      ? `<div class="ac-bubble is-her ac-typing" aria-label="Elena está escribiendo"><i></i><i></i><i></i></div>`
      : `<div class="ac-bubble ${m.me ? 'is-me' : 'is-her'}">${esc(m.text)}<small>${m.time}${m.me ? ' ✓✓' : ''}</small></div>`

  /* =====================================================================
     NOTAS Y TAREAS
     ===================================================================== */
  /** Botón para pedir el resumen con IA. */
  const aiCallToAction = notes => {
    const I = icons()
    return `<button class="ac-ai-cta" type="button" data-a="ai">
                <span class="ac-ai-avatar">${I.sparkle}</span>
                <span class="ac-grow"><b>Resumen con IA</b><small>Analiza tus ${notes.length} notas en segundos</small></span>${I.chevronRight}
              </button>`
  }

  /** El resumen escrito palabra a palabra (cada palabra entra con su retraso --i). */
  const aiTextHTML = text =>
    `<p class="ac-ai-text">${text
      .split(/(\s+)/)
      .map((w, i) => (w.trim() ? `<span style="--i:${i}">${esc(w)}</span>` : w))
      .join('')}</p>`

  /** Tarjeta del resumen con IA: cargando o con el texto. */
  const aiCard = state => {
    const I = icons()
    const notes = state.notes
    const loading = state.ai === 'loading'
    const text = AI_TEXTS[state.aiVariant % AI_TEXTS.length](notes)
    return `<div class="ac-ai">
          <div class="ac-ai-head"><span class="ac-ai-avatar">IA</span><b class="ac-grow">Resumen con IA</b>
            <button class="ac-icon-btn" type="button" data-a="aiClose" aria-label="Cerrar resumen">${I.close}</button></div>
          ${
            loading
              ? `<div class="ac-ai-loading"><span>Analizando ${notes.length} notas…</span><i></i><i></i><i></i></div>`
              : aiTextHTML(text)
          }
          <div class="ac-ai-foot">
            <button class="ac-regen" type="button" data-a="ai" ${loading ? 'disabled' : ''}>${I.refresh}Regenerar</button>
            <span>${I.mInfo}${notes.length} notas analizadas</span>
          </div>
          <small class="ac-ai-disclaimer">En esta demo el resumen se simula sin conexión.</small>
        </div>`
  }

  /** Nota plegable. */
  const noteCard = (state, n, i) => {
    const I = icons()
    return `<article class="ac-note-card ${state.openNote === i ? 'is-open' : ''}">
              <button class="ac-note-head" type="button" data-a="note" data-i="${i}" aria-expanded="${state.openNote === i}"><b>${esc(n.title)}</b>${I.chevronDown}</button>
              <div class="ac-note-body"><p>${esc(n.body)}</p><span class="ac-note-date">${I.mCalendar}${esc(n.date)}</span></div>
            </article>`
  }

  const notesTab = state => {
    const ai = state.ai === 'off' ? aiCallToAction(state.notes) : aiCard(state)
    return `${ai}
        ${state.notes.map((n, i) => noteCard(state, n, i)).join('')}
        <button class="ac-fab" type="button" data-a="newNote" aria-label="Nueva nota">${icons().plus}</button>`
  }

  const taskItem = (t, i) =>
    `<li><button class="ac-task ${t.done ? 'is-done' : ''}" type="button" role="checkbox" aria-checked="${t.done}" data-a="task" data-i="${i}">
                <span class="ac-check">${icons().check}</span><span class="ac-grow"><b>${esc(t.t)}</b><small>${esc(t.note)}</small></span>
              </button></li>`

  const tasksTab = state => {
    const done = state.tasks.filter(t => t.done).length
    const pct = Math.round((done / state.tasks.length) * 100)
    return `
        <div class="ac-card">
          <div class="ac-prog-head"><b>Progreso de la semana</b><span>${done}/${state.tasks.length}</span></div>
          <div class="ac-prog"><i style="width:${pct}%"></i></div>
          <p class="ac-note">Tareas asignadas por ${PSY}</p>
        </div>
        <ul class="ac-tasks">
          ${state.tasks.map(taskItem).join('')}
        </ul>`
  }

  /* =====================================================================
     CITAS
     ===================================================================== */
  /** Tarjeta «Tu próxima cita»: la cita reservada o un aviso para reservar. */
  const nextAppointmentCard = state => {
    const a = state.appointment
    return `<div class="ac-card">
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
                : `<p class="ac-empty">${icons().mCalendar}<span>No tienes citas activas. Tu bienestar es lo primero.</span></p>
                   <button class="ac-btn ac-btn-block" type="button" data-a="book">Reservar Nueva Sesión</button>`
            }
          </div>`
  }

  const dayButton = (state, d, i) => `<button class="ac-day ${i === state.selDay ? 'is-on' : ''}" type="button" role="radio" aria-checked="${i === state.selDay}" data-a="day" data-i="${i}">
                    <small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small>
                  </button>`

  const timeButton = (state, day, h) => {
    const free = isFree(day, h)
    return `<button class="ac-time ${state.selTime === h ? 'is-on' : ''}" type="button" role="radio" aria-checked="${state.selTime === h}" data-a="time" data-h="${h}" ${free ? '' : 'disabled'}>${pad(h)}:00</button>`
  }

  /** Reserva rápida: días laborables, horas libres y botón de reservar cuando hay hora elegida. */
  const quickBookingCard = (state, days) => {
    const day = days[state.selDay]
    return `<div class="ac-card" id="ac-quick">
            <h4 class="ac-h">Reserva Rápida</h4>
            <div class="ac-days" role="radiogroup" aria-label="Día">
              ${days.map((d, i) => dayButton(state, d, i)).join('')}
            </div>
            <p class="ac-note">Horario de atención habitual: 09:00–17:00</p>
            <div class="ac-times" role="radiogroup" aria-label="Hora">
              ${HOURS.map(h => timeButton(state, day, h)).join('')}
            </div>
            ${
              state.selTime !== null
                ? `<button class="ac-btn ac-btn-block ac-mt" type="button" data-a="book">Reservar ${DOW[day.getDay()]} ${day.getDate()} · ${pad(state.selTime)}:00</button>`
                : ''
            }
          </div>`
  }

  const historyRow = r => `<div class="ac-hist">
                  <div><b>${PSY}</b><span>${pad(r.date.getDate())}/${pad(r.date.getMonth() + 1)}/${r.date.getFullYear()} · ${r.time}</span></div>
                  <span class="ac-tag">Finalizada</span>
                </div>`

  const historyCard = state => {
    const rows = state.history.slice(0, state.histAll ? 4 : 2)
    return `<div class="ac-card">
            <h4 class="ac-h">Historial de Sesiones</h4>
            ${rows.map(historyRow).join('')}
            <button class="ac-btn ac-btn-out ac-btn-block ac-mt" type="button" data-a="histAll">${state.histAll ? 'Ver menos' : 'Ver historial completo'}</button>
          </div>`
  }

  /* =====================================================================
     PANTALLAS
     ===================================================================== */
  const screens = {
    home: state => {
      const I = icons()
      const a = state.appointment
      const pending = state.tasks.filter(t => !t.done).length
      return `
          <div class="ac-card ac-grad ac-citas-card">
            <span class="ac-round">${I.mPerson}</span>
            <div class="ac-grow">
              <b>Tus citas</b>
              <p>${a ? `Próxima sesión: <strong>${appointmentText(a)}</strong> con ${PSY}.` : 'No tienes citas próximas. Consulta o reserva desde Mis citas.'}</p>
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

    citas: state => `
          ${nextAppointmentCard(state)}

          ${quickBookingCard(state, workdays())}

          ${historyCard(state)}`,

    notas: state => `
        <div class="ac-seg" role="tablist">
          <button type="button" role="tab" aria-selected="${state.tab === 'notas'}" class="${state.tab === 'notas' ? 'is-on' : ''}" data-a="tab" data-tab="notas">Notas</button>
          <button type="button" role="tab" aria-selected="${state.tab === 'tareas'}" class="${state.tab === 'tareas' ? 'is-on' : ''}" data-a="tab" data-tab="tareas">Tareas</button>
        </div>
        ${state.tab === 'notas' ? notesTab(state) : tasksTab(state)}`,

    perfil: () => {
      const I = icons()
      return `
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
          <div class="ac-specs">${SPECIALTIES.map(s => `<span>${s}</span>`).join('')}</div>
        </div>
        <div class="ac-row2">
          <button class="ac-btn ac-btn-out" type="button" data-a="go" data-to="chat">Mensaje</button>
          <button class="ac-btn" type="button" data-a="go" data-to="citas">Reservar</button>
        </div>
        <button class="ac-btn ac-btn-block" type="button" data-a="cancelTherapy">Cancelar terapia</button>`
    },

    chat: state => `
        <div class="ac-msgs" aria-live="polite">
          <span class="ac-day-chip">Hoy</span>
          <span class="ac-demo-note">Demo: Elena responde automáticamente</span>
          ${state.chat.map(bubble).join('')}
        </div>
        <div class="ac-quick">
          ${QUICK_REPLIES.map(q => `<button type="button" data-a="quick">${q}</button>`).join('')}
        </div>
        <form class="ac-compose" autocomplete="off">
          <input type="text" placeholder="Escribe un mensaje…" aria-label="Mensaje">
          <button type="submit" aria-label="Enviar">${icons().send}</button>
        </form>`,

    ajustes: state => {
      const I = icons()
      return `
        <div class="ac-card ac-list">
          ${settingSwitch(state, 'dark', I.moon, 'Tema oscuro', 'Cambia los colores de la app')}
          ${settingSwitch(state, 'notif', I.bell, 'Notificaciones', 'Mensajes de tu psicóloga')}
          ${settingSwitch(state, 'remind', I.mCalendar, 'Recordatorio de citas', 'Aviso 24 h antes de cada sesión')}
        </div>
        <div class="ac-card ac-list">
          <button class="ac-row" type="button" data-a="go" data-to="capturas">${I.image}<span class="ac-grow"><b>Capturas reales</b><small>Pantallas de la app en un móvil</small></span>${I.chevronRight}</button>
          <button class="ac-row" type="button" data-a="about">${I.mInfo}<span class="ac-grow"><b>Acerca de</b><small>Trabajo de Fin de Grado</small></span>${I.chevronRight}</button>
        </div>`
    },

    capturas: (state, ctx) => `
        <p class="ac-lead">Así se ve Acompáñame en un móvil Android real. Desliza para ver más.</p>
        <div class="ac-shots">
          ${(ctx.project.screens || [])
            .map(
              (src, i) => `<figure><img src="${esc(src)}" alt="Captura ${i + 1} de Acompáñame" loading="lazy"><figcaption>${SCREENSHOT_CAPTIONS[i] || ''}</figcaption></figure>`
            )
            .join('')}
        </div>`
  }

  PF.define('features.tfg.screens', screens)
})()
