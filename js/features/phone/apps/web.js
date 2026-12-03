/* =====================================================================
   MÓVIL · APP "WEB" — una web en producción, vista como en el navegador del móvil
   - embed: true  → la web en vivo dentro de un iframe (escalado al ancho del móvil)
   - screenshot   → una captura vertical que se desplaza como la página real
   - si no hay ninguna de las dos, una portada con el icono y el dominio
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom
  const { hostname } = PF.core.format

  // Ancho de un móvil real: las webs se pintan a este ancho y se escalan a la pantalla
  const SITE_W = 390

  const liveFrameHTML = p =>
    `<iframe class="web-frame" src="${esc(p.url)}" title="${esc(p.name)}" referrerpolicy="strict-origin-when-cross-origin"></iframe>`

  const screenshotHTML = p => `<div class="web-shot">
               ${p.screenshotHeader ? `<img class="web-shot-head" src="${esc(p.screenshotHeader)}" alt="">` : ''}
               <img class="web-shot-page" src="${esc(p.screenshot)}" alt="Vista de ${esc(p.name)} en un móvil" decoding="async">
             </div>`

  const placeholderHTML = (app, p) =>
    `<div class="web-empty">${PF.features.phone.ui.iconHTML(app, 'is-big')}<b>${esc(p.name)}</b><span>${esc(hostname(p.url))}</span></div>`

  const viewHTML = (app, p) => (p.embed ? liveFrameHTML(p) : p.screenshot ? screenshotHTML(p) : placeholderHTML(app, p))

  const render = app => {
    const I = PF.ui.icons
    const p = app.project
    return `
        <div class="web-bar">
          <button class="app-bar-btn" type="button" data-nav="home" aria-label="Cerrar">${I.close}</button>
          <span class="web-url">${I.lock}<span>${esc(hostname(p.url))}</span></span>
          <a class="app-bar-btn" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Abrir ${esc(p.name)} en una pestaña nueva">${I.external}</a>
        </div>
        <span class="web-progress" aria-hidden="true"></span>
        <div class="web-view">${viewHTML(app, p)}</div>
        ${p.embed ? '' : `<a class="web-chip" href="${esc(p.url)}" target="_blank" rel="noopener">${I.globe}<span>Vista previa · <b>abrir la web real</b></span>${I.external}</a>`}`
  }

  /** El iframe se pinta a SITE_W px y se escala para llenar la pantalla del móvil. */
  const fitFrame = (frame, view) => {
    const scale = view.clientWidth / SITE_W
    frame.style.width = `${SITE_W}px`
    frame.style.height = `${view.clientHeight / scale}px`
    frame.style.transform = `scale(${scale})`
  }

  /** La cabecera fija de la captura: su altura (--hh) deja sitio a la página que se desplaza debajo. */
  const fitScreenshotHeader = (head, el) => {
    const setHead = () => el.style.setProperty('--hh', `${head.offsetHeight}px`)
    head.complete ? setHead() : head.addEventListener('load', setHead, { once: true })
  }

  const setup = (app, el) => {
    const frame = $('.web-frame', el)
    if (frame) fitFrame(frame, $('.web-view', el))
    const head = $('.web-shot-head', el)
    if (head) fitScreenshotHeader(head, el)
  }

  PF.define('features.phone.kinds.web', { render, setup })
})()
