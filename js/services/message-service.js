/* =====================================================================
   SERVICIO · MENSAJES — envía los formularios de contacto con Formspree
   El endpoint está en `formspree` (js/data.js). Formspree usa el campo `email`
   como dirección de respuesta y `_subject` como asunto.
   ===================================================================== */
;(function () {
  const D = PF.data
  const TIMEOUT_MS = 15000

  const ok = () => ({ ok: true })
  const fail = error => ({ ok: false, error })

  /** Respuesta cuando todavía no se ha configurado Formspree. */
  const notConfigured = () => {
    console.warn('Formulario sin configurar: añade tu endpoint de Formspree en `formspree` (js/data.js)')
    return fail(`El formulario todavía no está activo. Mientras tanto, escríbeme a ${D.profile.email}.`)
  }

  /** Texto para el usuario según el código HTTP con el que Formspree rechazó el envío. */
  const errorForStatus = status =>
    status === 429
      ? 'Se han enviado demasiados mensajes seguidos. Prueba de nuevo en unos minutos.'
      : `No se ha podido enviar el mensaje (error ${status}). Inténtalo de nuevo en un rato.`

  /** Texto para el usuario cuando ni siquiera se pudo conectar (o se agotó el tiempo). */
  const errorForException = error =>
    error.name === 'AbortError'
      ? 'El envío ha tardado demasiado. Revisa tu conexión e inténtalo de nuevo.'
      : 'No se ha podido conectar para enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.'

  /** Señal que cancela la petición pasados `ms`; `stop()` desactiva la cuenta atrás. */
  const deadline = ms => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), ms)
    return { signal: controller.signal, stop: () => clearTimeout(timer) }
  }

  /** POST con cuerpo JSON. */
  const postJson = (url, body, signal) =>
    fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal
    })

  /** Registra en consola por qué se rechazó el envío y devuelve el error para el usuario. */
  const rejected = async response => {
    const data = await response.json().catch(() => ({}))
    console.warn('Formspree rechazó el envío', response.status, data)
    return fail(errorForStatus(response.status))
  }

  /**
   * Envía `fields` a Formspree.
   * Devuelve { ok: true } o { ok: false, error: 'texto para el usuario' }.
   */
  const sendMessage = async fields => {
    if (!D.formspree) return notConfigured()
    // La cuenta atrás cubre también la lectura de la respuesta
    const timeout = deadline(TIMEOUT_MS)
    try {
      const response = await postJson(D.formspree, fields, timeout.signal)
      return response.ok ? ok() : await rejected(response)
    } catch (error) {
      return fail(errorForException(error))
    } finally {
      timeout.stop()
    }
  }

  PF.define('services.messages', { sendMessage })
})()
