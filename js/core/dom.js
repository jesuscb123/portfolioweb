/* =====================================================================
   CORE · DOM — atajos para buscar, crear y animar elementos
   ===================================================================== */
;(function () {
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

  /** Primer elemento que coincide con el selector (dentro de `root`). */
  const $ = (selector, root = document) => root.querySelector(selector)

  /** Todos los elementos que coinciden con el selector, como array. */
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

  /** Escapa un valor para poder meterlo en HTML sin riesgo (null/undefined → ''). */
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char])

  /** Convierte un trozo de HTML en un elemento (el primer nodo del HTML). */
  const template = document.createElement('template')
  const htmlToElement = html => {
    template.innerHTML = html.trim()
    return template.content.firstChild
  }

  /**
   * Quita y vuelve a poner una clase forzando un reflow entre medias,
   * para que su animación CSS empiece otra vez desde el principio.
   */
  const restartClass = (el, className) => {
    el.classList.remove(className)
    void el.offsetWidth
    el.classList.add(className)
  }

  PF.define('core.dom', { $, $$, esc, htmlToElement, restartClass })
})()
