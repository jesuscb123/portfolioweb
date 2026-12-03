/* =====================================================================
   CORE · EVENTOS — canal de mensajes entre partes de la página
   Así unas features piden cosas a otras sin depender de ellas directamente
   (p. ej. Proyectos pide al móvil que abra una app). Si nadie escucha, no pasa nada.
   ===================================================================== */
;(function () {
  const listeners = {}

  /** Escucha el evento `name`. */
  const on = (name, handler) => {
    ;(listeners[name] = listeners[name] || []).push(handler)
  }

  /** Avisa a quien escuche `name`, pasándole los argumentos. */
  const emit = (name, ...args) => {
    ;(listeners[name] || []).forEach(handler => handler(...args))
  }

  PF.define('core.events', { on, emit })
})()
