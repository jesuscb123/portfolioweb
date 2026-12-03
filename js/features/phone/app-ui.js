/* =====================================================================
   MÓVIL · PIEZAS VISUALES COMPARTIDAS POR LAS APPS
   Icono de una app, su botón en el escritorio y la barra superior de una ventana.
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom
  const icons = () => PF.ui.icons

  /** Icono de un proyecto con glifo (p. ej. el TFG): el icono de icons.js sobre su fondo. */
  const glyphIcon = (icon, cls) => `<span class="app-icon ${cls}" style="--bg:${icon.bg};--fg:${icon.color}">${icons()[icon.glyph] || ''}</span>`

  /** Icono de texto (p. ej. 'EVA'): la primera letra puede ir en otro color (accent). */
  const textIcon = (icon, cls) => {
    const text = icon.accent ? `<b style="color:${icon.accent}">${esc(icon.text[0])}</b>${esc(icon.text.slice(1))}` : esc(icon.text)
    return `<span class="app-icon is-text ${cls}" style="--bg:${icon.bg};--fg:${icon.color}" data-len="${icon.text.length}"><span>${text}</span></span>`
  }

  /** Icono de una app del sistema (Sobre mí, Terminal, Correo…). */
  const systemIcon = (app, cls) => `<span class="app-icon ${cls}" style="--bg:${app.bg};--fg:${app.fg}">${icons()[app.glyph]}</span>`

  /** Sin icono definido: la inicial del proyecto sobre sus colores. */
  const letterIcon = (app, cls) =>
    `<span class="app-icon is-letter ${cls}" style="--c1:${app.colors[0]};--c2:${app.colors[1]}">${esc(app.project.name[0])}</span>`

  /** El icono adecuado para cualquier app del catálogo. */
  const iconHTML = (app, cls = '') => {
    if (app.icon && app.icon.glyph) return glyphIcon(app.icon, cls)
    if (app.icon) return textIcon(app.icon, cls)
    if (app.glyph) return systemIcon(app, cls)
    return letterIcon(app, cls)
  }

  /** Botón de una app en el escritorio (con o sin el nombre debajo). */
  const appButton = (app, label = true) =>
    `<button class="an-app" type="button" data-app="${app.id}" aria-label="Abrir ${esc(app.name)}">
       ${iconHTML(app)}${label ? `<span class="an-label">${esc(app.name)}</span>` : ''}
     </button>`

  /** Barra superior de una ventana: flecha atrás, título y (opcional) botones extra. */
  const appBar = (title, extra = '') =>
    `<div class="app-bar">
       <button class="app-bar-btn" type="button" data-nav="back" aria-label="Volver">${icons().arrowLeft}</button>
       <span class="app-bar-title">${esc(title)}</span>${extra}
     </div>`

  PF.define('features.phone.ui', { iconHTML, appButton, appBar })
})()
