/* =====================================================================
   MÓVIL · APP "CORREO" — redactar un mensaje
   Se envía con Formspree (PF.services.messages): el aviso de abajo dice si
   ha llegado o si ha fallado.
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom
  const { isEmail } = PF.services.validation

  const SENDING_TOAST_MS = 15000
  const ERROR_TOAST_MS = 4500

  const render = () => {
    const P = PF.data.profile
    const I = PF.ui.icons
    return `
      ${PF.features.phone.ui.appBar('Redactar', `<button class="app-bar-btn mail-send" type="button" aria-label="Enviar">${I.send}</button>`)}
      <form class="mail-form">
        <label class="mrow"><span>De</span><input type="email" name="from" inputmode="email" placeholder="tu@email.com" autocomplete="email" required></label>
        <label class="mrow"><span>Para</span><input type="text" value="${esc(P.email)}" readonly></label>
        <label class="mrow"><span>Asunto</span><input type="text" name="subject" placeholder="Oferta de empleo"></label>
        <textarea name="body" aria-label="Mensaje" placeholder="Hola ${esc(P.firstName)}, …"></textarea>
      </form>`
  }

  /** Marca (o desmarca) un campo como erróneo. */
  const markField = (input, invalid) => {
    input.closest('.mrow')?.classList.toggle('is-invalid', invalid)
    input.classList.toggle('is-invalid', invalid)
    input.setAttribute('aria-invalid', String(invalid))
  }

  /** Asunto del correo: el escrito o uno por defecto. */
  const subjectFrom = form => `Portfolio · ${String(new FormData(form).get('subject') || '').trim() || 'Mensaje desde el móvil'}`

  const setup = (app, el, phone) => {
    const form = $('.mail-form', el)
    const sendButton = $('.mail-send', el)
    const from = $('input[name="from"]', form)
    const message = $('textarea', form)
    let sending = false

    /** Comprueba los campos; si algo falla, lo marca, avisa y devuelve false. */
    const validate = (email, body) => {
      if (!isEmail(email)) {
        markField(from, true)
        phone.toast(email ? 'Ese email no es válido: nombre@dominio.com' : 'Escribe tu email en «De»', 2600)
        from.focus()
        return false
      }
      if (!body) {
        markField(message, true)
        phone.toast('Escribe un mensaje antes de enviar')
        message.focus()
        return false
      }
      return true
    }

    const setSending = on => {
      sending = on
      sendButton.disabled = on
      sendButton.classList.toggle('is-sending', on)
    }

    const showSent = () => {
      form.reset()
      phone.hideToast()
      PF.services.sound.playSent()
      PF.ui.sentFX(el, { theme: 'light', text: `Le llegará a ${PF.data.profile.firstName} en un momento. ¡Gracias!`, announce: true })
    }

    const send = async () => {
      if (sending) return
      const email = from.value.trim()
      const body = message.value.trim()
      if (!validate(email, body)) return

      // El audio se desbloquea ya, dentro del clic: al volver la respuesta ya no se podría
      PF.services.sound.unlock()
      setSending(true)
      phone.toast('Enviando…', SENDING_TOAST_MS)
      const result = await PF.services.messages.sendMessage({
        email,
        message: body,
        _subject: subjectFrom(form),
        origen: 'App Correo del móvil interactivo'
      })
      setSending(false)

      if (result.ok) showSent()
      else phone.toast(result.error, ERROR_TOAST_MS)
    }

    sendButton.addEventListener('click', send)
    form.addEventListener('submit', e => {
      e.preventDefault()
      send()
    })
    ;[from, message].forEach(field => field.addEventListener('input', () => markField(field, false)))
  }

  PF.define('features.phone.kinds.mail', { render, setup })
})()
