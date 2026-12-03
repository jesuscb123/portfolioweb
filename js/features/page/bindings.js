/* =====================================================================
   PÁGINA · TEXTOS E ICONOS ENLAZADOS A LOS DATOS
   En el HTML:  data-bind="name"  → se rellena con ese dato del perfil
                data-icon="mail"  → se rellena con ese icono
   ===================================================================== */
;(function () {
  const { $, $$ } = PF.core.dom

  /** Valores que se pueden usar en data-bind: todo el perfil y los prefijos del ticker. */
  const bindableValues = () => {
    const D = PF.data
    return { ...D.profile, tickerPrefix: D.tickerPrefix, tickerPrefixShort: D.tickerPrefixShort }
  }

  const fillBindings = () => {
    const values = bindableValues()
    $$('[data-bind]').forEach(el => {
      const value = values[el.dataset.bind]
      if (value !== undefined) el.textContent = value
    })
  }

  const fillIcons = () => {
    const icons = PF.ui.icons
    $$('[data-icon]').forEach(el => {
      el.innerHTML = icons[el.dataset.icon] || ''
    })
  }

  const init = () => {
    const profile = PF.data.profile
    fillBindings()
    fillIcons()
    // Logo de la barra: el mismo avatar que el widget del móvil (o las iniciales si no hay foto)
    $('#brand-mark').innerHTML = PF.ui.media.avatar('brand-avatar')
    document.title = `${profile.name} — ${profile.role}`
    $('#year').textContent = new Date().getFullYear()
  }

  PF.define('features.bindings', { init })
})()
