/* =====================================================================
   PROYECTOS · LISTA Y FILTROS
   Pinta una fila por proyecto y los botones para filtrar por etiqueta.
   Eventos:
     emite   'phone:open-project'  (id) → «Probar la app» pide al móvil que la abra
     escucha 'projects:highlight'  (id) → lleva a ese proyecto y lo resalta
   ===================================================================== */
;(function () {
  const { $, $$, esc, restartClass } = PF.core.dom
  const { scrollToCenter } = PF.ui.scroll
  const events = PF.core.events

  const ALL = '*'
  const FLASH_MS = 2400

  let filters
  let plist
  let empty

  /* ---------- Plantillas ---------- */
  const filterChipsHTML = (projects, tags) =>
    [
      `<button class="chip" type="button" data-tag="${ALL}" aria-pressed="true">Todos <sup>${projects.length}</sup></button>`,
      ...tags.map(t => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`)
    ].join('')

  /** Botones de la fila: probar la app en el móvil, ver la web/demo y ver el código. */
  const projectLinksHTML = p => {
    const I = PF.ui.icons
    return `${p.app ? `<button class="plink plink-main" type="button" data-try="${p.id}">Probar la app ${I.arrowUpRight}</button>` : ''}
          ${p.demo ? `<a class="plink plink-main" href="${esc(p.demo)}" target="_blank" rel="noopener">${p.url ? 'Ver web' : 'Ver demo'} ${I.arrowUpRight}<span class="sr-only"> de ${esc(p.name)}</span></a>` : ''}
          ${p.repo ? `<a class="plink" href="${esc(p.repo)}" target="_blank" rel="noopener">${I.github} Código<span class="sr-only"> de ${esc(p.name)}</span></a>` : ''}`
  }

  const projectRowHTML = (p, i) => {
    const I = PF.ui.icons
    return `<li class="prow reveal" id="project-${p.id}" data-id="${p.id}" data-tags="${esc(p.tags.join('|'))}">
        <span class="prow-num">${String(i + 1).padStart(2, '0')}</span>
        <div class="prow-thumb">${PF.ui.media.cover(p)}</div>
        <div class="prow-main">
          <h3 class="prow-name">${esc(p.name)}<span class="prow-arrow" aria-hidden="true">${I.arrowUpRight}</span></h3>
          <p class="prow-desc">${esc(p.description)}</p>
        </div>
        <div class="prow-meta">
          <span class="prow-kind">${esc(p.kind)} · ${esc(p.year)}${p.example ? ' <em class="prow-example">Ejemplo</em>' : ''}</span>
          <ul class="prow-tags" aria-label="Tecnologías">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        <div class="prow-links">
          ${projectLinksHTML(p)}
        </div>
      </li>`
  }

  /* ---------- Filtros ---------- */
  const rowMatches = (row, tag) => tag === ALL || row.dataset.tags.split('|').includes(tag)

  /** Muestra solo las filas con esa etiqueta; las que quedan entran escalonadas. */
  const applyFilter = tag => {
    let shown = 0
    $$('.prow', plist).forEach(row => {
      const match = rowMatches(row, tag)
      row.classList.toggle('is-hidden', !match)
      row.classList.remove('is-enter')
      if (match) {
        row.classList.add('is-in')
        row.style.setProperty('--i', shown++)
        restartClass(row, 'is-enter')
      }
    })
    empty.hidden = shown > 0
  }

  const onFilterClick = e => {
    const chip = e.target.closest('.chip')
    if (!chip) return
    $$('.chip', filters).forEach(c => c.setAttribute('aria-pressed', String(c === chip)))
    applyFilter(chip.dataset.tag)
  }

  /* ---------- Resaltar un proyecto (lo pide el móvil) ---------- */
  const highlight = id => {
    const row = document.getElementById(`project-${id}`)
    if (!row) return
    // Si el filtro actual lo oculta, se vuelve a "Todos"
    if (row.classList.contains('is-hidden')) $(`.chip[data-tag="${ALL}"]`, filters).click()
    row.classList.add('is-in')
    scrollToCenter(row)
    restartClass(row, 'is-flash')
    setTimeout(() => row.classList.remove('is-flash'), FLASH_MS)
  }

  /* ---------- Arranque ---------- */
  const init = () => {
    const D = PF.data
    filters = $('#filters')
    plist = $('#plist')
    empty = $('#plist-empty')

    filters.innerHTML = filterChipsHTML(D.projects, PF.domain.portfolio.projectTags())
    plist.innerHTML = D.projects.map(projectRowHTML).join('')

    plist.addEventListener('click', e => {
      const button = e.target.closest('[data-try]')
      if (button) events.emit('phone:open-project', button.dataset.try)
    })
    filters.addEventListener('click', onFilterClick)
    events.on('projects:highlight', highlight)
  }

  PF.define('features.projectList', { init })
})()
