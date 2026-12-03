/* =====================================================================
   CORE · FORMATO — textos, números y URLs
   ===================================================================== */
;(function () {
  /** Número con dos cifras: 7 → '07'. */
  const pad2 = n => String(n).padStart(2, '0')

  /** Primera letra en mayúscula. */
  const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1)

  /** Quita tildes y diacríticos: 'Jesús' → 'Jesus'. */
  const stripAccents = text => text.normalize('NFD').replace(/[̀-ͯ]/g, '')

  /** Dominio de una URL sin 'www.' (o la URL tal cual si no es válida). */
  const hostname = url => {
    try {
      return new URL(url).hostname.replace(/^www\./, '')
    } catch {
      return url
    }
  }

  PF.define('core.format', { pad2, capitalize, stripAccents, hostname })
})()
