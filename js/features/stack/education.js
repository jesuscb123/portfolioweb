/* =====================================================================
   STACK · FORMACIÓN Y CERTIFICADOS
   Cada tarjeta lleva otra debajo que asoma un poco; al pasar el ratón (o al
   tocarla) sale con todo el detalle: lo aprendido o la lista de certificados.
   ===================================================================== */
;(function () {
  const { $, $$, esc } = PF.core.dom

  const STATUS = {
    done: { cls: 'is-done', label: 'Terminado', color: '#5BAA6E', icon: '✓' },
    now: { cls: 'is-now', label: 'Cursando ahora', color: '#F6B51E', icon: '<i class="live-dot"></i>' },
    cert: { cls: 'is-cert', label: 'Certificados', color: '#2E86AB' }
  }

  /** Área común de los certificados para el título de su tarjeta: su campo area o, si no tiene,
      el título sin el prefijo ('Certificado de IA' → 'IA'). */
  const certificationArea = certs =>
    [...new Set(certs.map(c => c.area || c.title.replace(/^Certificados? (de |en )?/i, '')))].join(' · ')

  /** Una tarjeta por estudio y, si hay certificados, una más que los agrupa. */
  const buildCards = (education, certs) => [
    ...education.map((e, i) => ({ kind: e.status === 'now' ? 'now' : 'done', i, title: e.title })),
    ...(certs.length ? [{ kind: 'cert', title: certificationArea(certs) }] : [])
  ]

  /* ---------- Plantillas de la hoja de debajo ---------- */
  /** Icono de un punto aprendido: las siglas de su tecnología (con su color) o un icono. */
  const learnedGlyph = (item, techInfo) => {
    const tech = item.tech && techInfo[item.tech.toLowerCase()]
    if (tech) return `<span class="es-ic" style="--ic:${tech.color};--it:${tech.text}">${esc(tech.abbr || item.tech.slice(0, 2))}</span>`
    return `<span class="es-ic is-icon">${PF.ui.icons[item.icon] || '•'}</span>`
  }

  const certificateHTML = cert => {
    const art = cert.image
      ? `<img src="${esc(cert.image)}" alt="" loading="lazy">`
      : '<span class="es-cert-art" aria-hidden="true"><i></i><i></i><b></b></span>'
    const name = `<span class="es-cert-name">${esc(cert.title)}</span>`
    return cert.image
      ? `<li><a class="es-cert" href="${esc(cert.image)}" target="_blank" rel="noopener">${art}${name}</a></li>`
      : `<li><span class="es-cert">${art}${name}</span></li>`
  }

  const certificatesSheetHTML = certs => `<p class="es-k">Mis certificados</p>
        <ul class="es-certs">${certs.map(certificateHTML).join('')}</ul>`

  const studySheetHTML = (study, techInfo) => `${study.summary ? `<p class="es-sum">${esc(study.summary)}</p>` : ''}
      <p class="es-k">Lo que he aprendido</p>
      <ul class="es-list">${(study.learned || [])
        .map(
          item => `<li>${learnedGlyph(item, techInfo)}<span class="es-item"><b>${esc(item.title)}</b>${
            item.text ? `<span>${esc(item.text)}</span>` : ''
          }</span></li>`
        )
        .join('')}</ul>`

  /* ---------- Plantilla de la tarjeta ---------- */
  const cardHTML = (card, k, { certs, sheet }) => {
    const status = STATUS[card.kind]
    const isCert = card.kind === 'cert'
    const label = isCert ? (certs.length === 1 ? 'Certificado' : 'Certificados') : status.label
    return `<div class="edu ${status.cls}" style="--c:${status.color}">
          <button class="edu-front" type="button" aria-expanded="false" aria-controls="edu-sheet-${k}">
            <span class="edu-icon" aria-hidden="true">${isCert ? certs.length : status.icon}</span>
            <span class="edu-text"><span class="edu-k">${label}</span><b>${esc(card.title)}</b></span>
            <span class="edu-more" aria-hidden="true">${PF.ui.icons.chevronDown || '+'}</span>
          </button>
          <div class="edu-sheet" id="edu-sheet-${k}"><div class="edu-sheet-in">${sheet(card)}</div></div>
        </div>`
  }

  /* ---------- Abrir y cerrar ---------- */
  const setOpen = (card, open) => {
    card.classList.toggle('is-open', open)
    $('.edu-front', card).setAttribute('aria-expanded', open)
  }

  /** Con ratón las tarjetas se abren al pasar por encima (CSS, misma media query): ahí el clic
      no debe dejar ninguna fija, o se quedaría abierta mientras se abren las demás. */
  const opensOnHover = () => window.matchMedia('(hover: hover)').matches

  /** Toque (sin ratón): deja la tarjeta de debajo fuera (y recoge las demás). */
  const bindToggles = container => {
    container.addEventListener('click', e => {
      const front = e.target.closest('.edu-front')
      if (!front || opensOnHover()) return
      const card = front.parentElement
      const open = !card.classList.contains('is-open')
      $$('.edu.is-open', container).forEach(c => c !== card && setOpen(c, false))
      setOpen(card, open)
    })
    // Clic fuera: se recogen todas
    document.addEventListener('click', e => {
      if (!container.contains(e.target)) $$('.edu.is-open', container).forEach(c => setOpen(c, false))
    })
    // Escape: se recoge la abierta y el foco vuelve a su botón
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return
      const card = $('.edu.is-open', container)
      if (!card) return
      setOpen(card, false)
      $('.edu-front', card).focus()
    })
  }

  const mount = () => {
    const D = PF.data
    const education = D.education || []
    const certs = D.certifications || []
    const techInfo = PF.domain.portfolio.techInfoByName()
    const sheet = card => (card.kind === 'cert' ? certificatesSheetHTML(certs) : studySheetHTML(education[card.i], techInfo))

    const container = $('#net-edu')
    container.innerHTML = buildCards(education, certs)
      .map((card, k) => cardHTML(card, k, { certs, sheet }))
      .join('')
    bindToggles(container)
  }

  PF.define('features.education', { mount })
})()
