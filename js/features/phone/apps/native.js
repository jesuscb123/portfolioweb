/* =====================================================================
   MÓVIL · APPS NATIVAS — apps reconstruidas e interactivas (p. ej. el TFG)
   La ventana solo deja un hueco; la app registrada en PF.features.nativeApps
   se monta dentro y lo hace todo ella.
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom

  const render = () => '<div class="native-host"></div>'

  /** `win` es la ventana abierta: la app puede cambiar su color y engancharse al botón Atrás. */
  const setup = (app, el, phone, win) => {
    PF.features.nativeApps.get(app.project.app).mount($('.native-host', el), {
      project: app.project,
      toast: phone.toast,
      // La app decide el color de la barra de estado (tema claro u oscuro)
      setLight: (light, bg) => {
        win.light = light
        el.style.background = bg
        if (phone.isCurrentWindow(win)) phone.syncChrome()
      },
      // El botón Atrás de Android navega primero dentro de la app
      registerBack: fn => (win.back = fn)
    })
  }

  PF.define('features.phone.kinds.native', { render, setup })
})()
