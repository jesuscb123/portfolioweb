/* =====================================================================
   SERVICIO · TEMA GUARDADO — recuerda si se eligió modo claro u oscuro
   (El <head> de index.html lee esta misma clave antes de pintar la página)
   ===================================================================== */
;(function () {
  const KEY = 'theme'

  /** 'dark', 'light' o null si nunca se ha pulsado el botón (o no hay localStorage). */
  const getSaved = () => {
    try {
      return localStorage.getItem(KEY)
    } catch (e) {
      return null
    }
  }

  /** Guarda la elección (si el navegador lo permite). */
  const save = theme => {
    try {
      localStorage.setItem(KEY, theme)
    } catch (e) {}
  }

  PF.define('services.themeStore', { getSaved, save })
})()
