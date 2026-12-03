/* =====================================================================
   ACOMPÁÑAME · ACCIONES
   Qué pasa al pulsar cada botón con data-a="acción". Cada acción recibe el
   botón pulsado y `app`, la app montada (ver app.js):
     app.state, app.go(pantalla, opciones), app.back(), app.refresh(),
     app.current(), app.setDrawer(abierto), app.dialog({...}), app.snack(texto),
     app.sendChat(texto), app.startAiSummary(), app.cancelAiSummary(),
     app.setDarkTheme(oscuro), app.stage, app.project
   Para añadir un botón nuevo basta con añadir aquí su acción.
   ===================================================================== */
;(function () {
  const { pad, longDate, noteDate, workdays, appointmentText } = PF.features.tfg.dates
  const { PSY } = PF.features.tfg.data

  /* ---------- Navegación y menú lateral ---------- */
  const navigation = {
    // Botón de la izquierda de la barra: menú en el inicio, atrás en el resto
    nav: (el, app) => {
      if (app.stackDepth() > 1) app.back()
      else app.setDrawer(true)
    },
    drawer: (el, app) => app.setDrawer(true),
    closeDrawer: (el, app) => app.setDrawer(false),
    drawerGo: (el, app) => {
      app.setDrawer(false)
      const to = el.dataset.to
      // Notas y tareas son dos pestañas de la misma pantalla
      if (to === 'tareas') app.go('notas', { tab: 'tareas' })
      else if (to === 'notas') app.go('notas', { tab: 'notas' })
      else app.go(to)
    },
    go: (el, app) => app.go(el.dataset.to, { tab: el.dataset.tab })
  }

  /* ---------- Citas ---------- */
  const confirmBooking = (app, day, h) => {
    const { state } = app
    app.dialog({
      title: state.appointment ? '¿Cambiar tu cita?' : '¿Confirmar reserva?',
      text: `Sesión con ${PSY} el ${longDate.format(day)} de ${pad(h)}:00 a ${pad(h + 1)}:00.`,
      ok: 'Reservar',
      onOk: () => {
        state.appointment = { day, h }
        state.selTime = null
        app.refresh()
        app.snack('Sesión reservada ✓ Te enviaremos un recordatorio')
        app.stage.querySelector('.ac-screen').scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  const appointments = {
    day: (el, app) => {
      app.state.selDay = +el.dataset.i
      app.state.selTime = null
      app.refresh()
    },
    time: (el, app) => {
      app.state.selTime = +el.dataset.h
      app.refresh()
    },
    book: (el, app) => {
      const { state } = app
      // Sin hora elegida: se lleva a la persona a Reserva rápida
      if (state.selTime === null) {
        app.stage.querySelector('#ac-quick')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        app.snack('Elige un día y una hora en Reserva Rápida')
        return
      }
      confirmBooking(app, workdays()[state.selDay], state.selTime)
    },
    cancelAppt: (el, app) => {
      app.dialog({
        title: '¿Cancelar la cita?',
        text: `Se liberará tu hueco del ${appointmentText(app.state.appointment)}.`,
        ok: 'Cancelar cita',
        cancel: 'Volver',
        onOk: () => {
          app.state.appointment = null
          app.refresh()
          app.snack('Cita cancelada')
        }
      })
    },
    histAll: (el, app) => {
      app.state.histAll = !app.state.histAll
      app.refresh()
    }
  }

  /* ---------- Notas, resumen con IA y tareas ---------- */
  const newNoteDialog = app => {
    const { state } = app
    app.dialog({
      title: 'Nueva nota',
      html: `<input class="ac-field" type="text" placeholder="Título" maxlength="60">
                   <textarea class="ac-field" rows="5" placeholder="¿Cómo te sientes hoy?"></textarea>`,
      ok: 'Guardar',
      onOk: box => {
        const title = box.querySelector('input').value.trim()
        const body = box.querySelector('textarea').value.trim()
        // Vacía no se guarda: el diálogo sigue abierto (return false)
        if (!title && !body) {
          box.querySelector('input').focus()
          return false
        }
        state.notes.unshift({ title: title || 'Sin título', body: body || '—', date: noteDate(new Date()) })
        state.openNote = 0
        // El resumen anterior ya no vale con una nota nueva
        if (state.ai !== 'off') state.ai = 'off'
        app.refresh()
        app.snack('Nota guardada')
      }
    })
  }

  const notes = {
    tab: (el, app) => {
      app.state.tab = el.dataset.tab
      app.refresh()
    },
    note: (el, app) => {
      const i = +el.dataset.i
      app.state.openNote = app.state.openNote === i ? -1 : i
      app.refresh()
    },
    ai: (el, app) => app.startAiSummary(),
    aiClose: (el, app) => app.cancelAiSummary(),
    newNote: (el, app) => newNoteDialog(app),
    task: (el, app) => {
      const { state } = app
      const task = state.tasks[+el.dataset.i]
      task.done = !task.done
      app.refresh()
      if (state.tasks.every(t => t.done)) app.snack('¡Todas las tareas completadas! 🎉')
    }
  }

  /* ---------- Perfil y chat ---------- */
  const profileAndChat = {
    cancelTherapy: (el, app) =>
      app.dialog({
        title: '¿Cancelar la terapia?',
        text: `Dejarás de estar vinculado a ${PSY}. En esta demo la acción está desactivada.`,
        ok: 'Entendido',
        cancel: ''
      }),
    quick: (el, app) => app.sendChat(el.textContent)
  }

  /* ---------- Ajustes ---------- */
  const switchMessage = (key, on) =>
    key === 'dark' ? `Tema ${on ? 'oscuro' : 'claro'} activado` : `${key === 'notif' ? 'Notificaciones' : 'Recordatorios'} ${on ? 'activadas' : 'desactivadas'}`

  const settings = {
    switch: (el, app) => {
      const { state } = app
      const key = el.dataset.k
      state[key] = !state[key]
      if (key === 'dark') app.setDarkTheme(state.dark)
      app.refresh()
      app.snack(switchMessage(key, state[key]))
    },
    about: (el, app) =>
      app.dialog({
        title: 'Acompáñame',
        text: 'Trabajo de Fin de Grado de Jesús Conde Barba: una app Android para acompañar a pacientes durante su terapia psicológica. Esta es una demo interactiva con datos ficticios.',
        ok: 'Cerrar',
        cancel: ''
      })
  }

  PF.define('features.tfg.actions', { ...navigation, ...appointments, ...notes, ...profileAndChat, ...settings })
})()
