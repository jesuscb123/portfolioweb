/* =====================================================================
   CONTACTO · FORMULARIO
   Valida los campos, envía el mensaje con Formspree (PF.services.messages)
   y avisa aquí mismo de si ha ido bien o no.
   ===================================================================== */
;(function () {
  const { $, $$ } = PF.core.dom
  const { isEmail } = PF.services.validation

  const MESSAGES = {
    badEmail: 'Ese email no tiene un formato válido. Escríbelo así: nombre@dominio.com',
    missing: 'Completa todos los campos para enviar el mensaje.',
    sending: 'Enviando…',
    idle: 'Enviar mensaje',
    sent: name => `¡Mensaje enviado! Gracias, ${name}. Te responderé lo antes posible.`,
    sentFx: name => `Gracias, ${name}. Te responderé lo antes posible.`
  }

  /* ---------- Validación ---------- */
  const isFieldInvalid = field => !field.value.trim() || (field.type === 'email' && !isEmail(field.value))

  const markField = (field, invalid) => {
    field.closest('.field').classList.toggle('is-invalid', invalid)
    field.setAttribute('aria-invalid', String(invalid))
  }

  const clearFieldMark = field => {
    field.closest('.field').classList.remove('is-invalid')
    field.removeAttribute('aria-invalid')
  }

  /** Marca todos los campos y devuelve el primero que está mal (o null). */
  const validate = fields => {
    let firstInvalid = null
    fields.forEach(field => {
      const invalid = isFieldInvalid(field)
      markField(field, invalid)
      if (invalid && !firstInvalid) firstInvalid = field
    })
    return firstInvalid
  }

  /** Explica qué falla: un email mal escrito o campos vacíos. */
  const errorFor = field => (field.type === 'email' && field.value.trim() ? MESSAGES.badEmail : MESSAGES.missing)

  /* ---------- Datos que se envían ---------- */
  const payloadFrom = form => {
    const data = new FormData(form)
    const name = data.get('name').trim()
    return {
      name,
      email: data.get('email').trim(),
      message: data.get('message').trim(),
      _subject: `Portfolio · Mensaje de ${name}`,
      origen: 'Formulario de contacto de la web',
      _gotcha: data.get('_gotcha') || ''
    }
  }

  /* ---------- Formulario ---------- */
  const init = () => {
    const form = $('#contact-form')
    const errorEl = $('#form-error')
    const okEl = $('#form-ok')
    const sendButton = $('button[type="submit"]', form)
    const sendLabel = $('.cta-rest', sendButton)
    const fields = () => $$('.field input, .field textarea', form)
    let sending = false

    const showError = text => {
      errorEl.textContent = text
      errorEl.hidden = false
    }

    const setSending = on => {
      sending = on
      sendButton.disabled = on
      if (on) sendButton.setAttribute('aria-busy', 'true')
      else sendButton.removeAttribute('aria-busy')
      sendLabel.textContent = on ? MESSAGES.sending : MESSAGES.idle
    }

    const showSent = name => {
      form.reset()
      okEl.textContent = MESSAGES.sent(name)
      okEl.hidden = false
      PF.services.sound.playSent()
      PF.ui.sentFX(form, { text: MESSAGES.sentFx(name) })
    }

    const onSubmit = async e => {
      e.preventDefault()
      if (sending) return
      okEl.hidden = true

      const firstInvalid = validate(fields())
      if (firstInvalid) {
        showError(errorFor(firstInvalid))
        firstInvalid.focus()
        return
      }
      errorEl.hidden = true

      const payload = payloadFrom(form)
      // El audio se desbloquea ya, dentro del clic: al volver la respuesta ya no se podría
      PF.services.sound.unlock()
      setSending(true)
      const result = await PF.services.messages.sendMessage(payload)
      setSending(false)

      if (result.ok) showSent(payload.name)
      else showError(result.error)
    }

    form.addEventListener('submit', onSubmit)
    fields().forEach(field => field.addEventListener('input', () => clearFieldMark(field)))
  }

  PF.define('features.contactForm', { init })
})()
