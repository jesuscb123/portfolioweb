/* =====================================================================
   MÓVIL · APP "BUSCAR" — buscador de apps y proyectos
   ===================================================================== */
;(function () {
  const { $, $$, esc } = PF.core.dom

  const FOCUS_DELAY_MS = 350

  /** Texto por el que se puede encontrar una app: nombre, descripción, proyecto y etiquetas. */
  const searchableText = app =>
    `${app.name} ${app.sub || ''} ${app.project ? app.project.name + ' ' + app.project.tags.join(' ') : ''}`.toLowerCase()

  const resultHTML = app => {
    const { iconHTML } = PF.features.phone.ui
    return `<li data-q="${esc(searchableText(app))}">
              <button type="button" data-app="${app.id}">${iconHTML(app)}<span><b>${esc(app.project ? app.project.name : app.name)}</b><small>${esc(app.sub || '')}</small></span>${PF.ui.icons.chevronRight}</button>
            </li>`
  }

  const render = (app, phone) => `
      <div class="search-top">
        <button class="app-bar-btn" type="button" data-nav="back" aria-label="Volver">${PF.ui.icons.arrowLeft}</button>
        <input type="search" placeholder="Buscar apps y proyectos" aria-label="Buscar apps y proyectos">
      </div>
      <ul class="search-list">
        ${phone.catalog.apps.map(resultHTML).join('')}
      </ul>
      <p class="search-empty" hidden>Sin resultados</p>`

  const setup = (app, el) => {
    const input = $('input', el)
    const items = $$('li', el)
    const empty = $('.search-empty', el)

    /** Muestra solo los resultados que contienen lo escrito. */
    const filter = () => {
      const query = input.value.trim().toLowerCase()
      let shown = 0
      items.forEach(li => {
        const match = !query || li.dataset.q.includes(query)
        li.hidden = !match
        if (match) shown++
      })
      empty.hidden = shown > 0
    }

    input.addEventListener('input', filter)
    setTimeout(() => input.focus({ preventScroll: true }), FOCUS_DELAY_MS)
  }

  // El foco lo pone el propio buscador (algo más tarde, cuando ya ha terminado de abrirse)
  PF.define('features.phone.kinds.search', { render, setup, focus: null })
})()
