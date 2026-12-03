/* =====================================================================
   SERVICIO · PORTAPAPELES
   ===================================================================== */
;(function () {
  /** Plan B para navegadores sin la API del portapapeles: copia desde un textarea oculto. */
  const copyWithTextarea = text => {
    const area = Object.assign(document.createElement('textarea'), { value: text })
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }

  /** Copia `text` al portapapeles. Devuelve true si lo ha conseguido. */
  const copy = async text => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return copyWithTextarea(text)
    }
  }

  PF.define('services.clipboard', { copy })
})()
