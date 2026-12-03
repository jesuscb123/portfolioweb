/* =====================================================================
   MÓVIL · APP "PROJECT" — ficha estilo tienda de apps
   (para proyectos sin web ni app interactiva)
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom

  const render = app => {
    const I = PF.ui.icons
    const { iconHTML, appBar } = PF.features.phone.ui
    const p = app.project
    return `${appBar('Detalles')}
        <div class="app-scroll">
          <div class="store-head">
            ${iconHTML(app, 'is-big')}
            <div class="store-meta">
              <b>${esc(p.name)}</b>
              <span>${esc(p.kind)} · ${esc(p.year)}</span>
              ${p.example ? '<em class="store-badge">Proyecto de ejemplo</em>' : ''}
            </div>
          </div>
          <div class="store-actions">
            <button class="store-btn is-primary" type="button" data-project="${p.id}">Ver en el portfolio</button>
            ${p.repo ? `<a class="store-btn" href="${esc(p.repo)}" target="_blank" rel="noopener">${I.github}Código</a>` : ''}
            ${p.demo ? `<a class="store-btn" href="${esc(p.demo)}" target="_blank" rel="noopener">${I.external}Demo</a>` : ''}
          </div>
          <div class="store-shot">${PF.ui.media.cover(p)}</div>
          <h4 class="store-h">Sobre este proyecto</h4>
          <p class="store-desc">${esc(p.description)}</p>
          <div class="store-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
        </div>`
  }

  PF.define('features.phone.kinds.project', { render })
})()
