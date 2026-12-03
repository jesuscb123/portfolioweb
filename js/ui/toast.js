/* =====================================================================
   UI · AVISO FLOTANTE — el mensaje que aparece abajo unos segundos (#toast)
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom
  const VISIBLE_MS = 2400

  let hideTimer

  /** Muestra `message` con un check durante unos segundos. */
  const toast = message => {
    const el = $('#toast')
    if (!el) return
    el.innerHTML = `${PF.ui.icons.check}<span>${esc(message)}</span>`
    el.classList.add('is-on')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => el.classList.remove('is-on'), VISIBLE_MS)
  }

  PF.define('ui', { toast })
})()
