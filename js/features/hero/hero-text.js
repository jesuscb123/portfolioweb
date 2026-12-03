/* =====================================================================
   HERO · TEXTO
   La frase en color que va cambiando, el ticker "LIVE", la pila de
   tecnologías destacadas y las cifras de debajo.
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom
  const { prefersReducedMotion, heroStartDelay } = PF.core.env

  const PHRASE_EVERY_MS = 2800
  const TICKER_EVERY_MS = 3200

  /* ---------- Frase en color, palabra a palabra ---------- */
  const startPhrase = (phrases, start) => {
    // Los lectores de pantalla leen siempre la primera frase (la animada está oculta para ellos)
    $('#hero-phrase-sr').textContent = phrases[0]
    // La primera vez cambia cuando ya ha terminado la entrada del titular
    PF.ui.wordRotator($('#hero-phrase'), phrases, { every: PHRASE_EVERY_MS, first: (start + 1.4 + 2.8) * 1000 })
  }

  /* ---------- Ticker: en qué estoy ahora mismo ---------- */
  /**
   * Todas las frases van ocultas (t-ghost) para que el hueco mida lo que la más larga;
   * encima, la visible (t-live).
   */
  const tickerHTML = items =>
    items.map(t => `<span class="t-ghost" aria-hidden="true">${esc(t)}</span>`).join('') + `<span class="t-live">${esc(items[0])}</span>`

  /** La frase visible sale hacia arriba y entra la siguiente. */
  const rotateTicker = (slot, text) => {
    const old = $('.t-live', slot)
    old.classList.remove('t-live', 't-in')
    old.classList.add('t-out')
    old.addEventListener('animationend', () => old.remove(), { once: true })
    slot.insertAdjacentHTML('beforeend', `<span class="t-live t-in">${esc(text)}</span>`)
  }

  const startTicker = (items, copy, start) => {
    const slot = $('#ticker-slot')
    slot.innerHTML = tickerHTML(items)
    if (prefersReducedMotion() || items.length < 2) return
    let k = 0
    PF.core.timing.repeatWhileShown(copy, TICKER_EVERY_MS, (start + 3.2) * 1000, () => {
      k = (k + 1) % items.length
      rotateTicker(slot, items[k])
    })
  }

  /* ---------- Pila de tecnologías destacadas ---------- */
  /** Burbuja de una tecnología: su logo o, si no tiene, sus siglas sobre su color. Las primeras quedan encima. */
  const techDotHTML = (t, i, all) =>
    t.logo
      ? `<span class="tech-dot is-logo" title="${esc(t.name)}" style="z-index:${all.length - i}"><img src="${esc(t.logo)}" alt="" width="20" height="20" decoding="async"></span>`
      : `<span class="tech-dot" title="${esc(t.name)}" style="background:${t.color};color:${t.text};z-index:${all.length - i}">${esc(t.abbr)}</span>`

  const renderTechStack = () => {
    const tech = PF.domain.portfolio.heroTech()
    const el = $('#hero-tech')
    el.innerHTML = tech.map(techDotHTML).join('')
    el.setAttribute('aria-label', `Tecnologías principales: ${tech.map(t => t.name).join(', ')}`)
    el.setAttribute('role', 'img')
  }

  /* ---------- Cifras ---------- */
  /** Primera cifra: años de experiencia si se han indicado; si no, cuántas tecnologías uso. Segunda: proyectos. */
  const renderProof = () => {
    const D = PF.data
    const years = D.profile.years
    $('#hero-proof-a').textContent = years || PF.domain.portfolio.techCount()
    $('#hero-proof-a-label').textContent = years ? 'años programando' : 'tecnologías'
  }

  /** Cuántos proyectos hay. main.js lo llama justo después de pintar la lista de Proyectos. */
  const renderProjectCount = () => {
    $('#hero-project-count').textContent = PF.data.projects.length
  }

  const init = () => {
    const D = PF.data
    const start = heroStartDelay()
    startPhrase(D.phrases, start)
    startTicker(D.ticker, $('#hero-copy'), start)
    renderTechStack()
    renderProof()
  }

  PF.define('features.heroText', { init, renderProjectCount })
})()
