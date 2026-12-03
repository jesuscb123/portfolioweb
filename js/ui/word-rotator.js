/* =====================================================================
   UI · FRASE QUE ROTA — cambia palabra a palabra
   Cada palabra sube desde un blur suave y sale hacia arriba difuminándose,
   como un fundido lento en lugar de un cambio brusco (estilos en base.css).
   ===================================================================== */
;(function () {
  const { $$, esc } = PF.core.dom
  const { prefersReducedMotion } = PF.core.env
  const { repeatWhileShown } = PF.core.timing

  /** Cada palabra de `text` en su <span class="w">; con `animate`, además entra animada. */
  const wordsHTML = (text, animate) =>
    text
      .split(' ')
      .map((word, i) => `<span class="w${animate ? ' w-in' : ''}" style="--i:${i}">${esc(word)}</span>`)
      .join('')

  /** Milisegundos que tardan en salir todas las palabras de la frase actual. */
  const exitDuration = wordCount => 400 + wordCount * 50

  /**
   * Muestra `phrases[0]` en `el` y, si hay movimiento, va pasando a la siguiente
   * cada `every` ms (la primera vez a los `first` ms) mientras se vea en pantalla.
   */
  const wordRotator = (el, phrases, { every = 2800, first = 4000 } = {}) => {
    let index = 0
    el.innerHTML = wordsHTML(phrases[0], false)

    if (prefersReducedMotion() || phrases.length < 2) return

    repeatWhileShown(el, every, first, () => {
      const current = $$('.w', el)
      current.forEach(word => word.classList.add('w-out'))
      setTimeout(() => {
        index = (index + 1) % phrases.length
        el.innerHTML = wordsHTML(phrases[index], true)
      }, exitDuration(current.length))
    })
  }

  PF.define('ui', { wordRotator })
})()
