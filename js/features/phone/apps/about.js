/* =====================================================================
   MÓVIL · APP "SOBRE MÍ" — ficha de contacto
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom

  /** Botones de contacto: Correo, LinkedIn y GitHub (si existen) y Proyectos. */
  const actionsHTML = () => {
    const I = PF.ui.icons
    const social = PF.domain.portfolio.findSocial
    return `<div class="about-actions">
          <button type="button" data-app="mail"><span>${I.mail}</span>Correo</button>
          ${social('linkedin') ? `<button type="button" data-app="linkedin"><span>${I.linkedin}</span>LinkedIn</button>` : ''}
          ${social('github') ? `<button type="button" data-app="github"><span>${I.github}</span>GitHub</button>` : ''}
          <button type="button" data-go="#proyectos"><span>${I.rocket}</span>Proyectos</button>
        </div>`
  }

  const detailsHTML = profile => {
    const I = PF.ui.icons
    const techNames = PF.domain.portfolio.heroTech().map(t => t.name)
    return `<ul class="about-list">
          <li>${I.mapPin}<span><small>Ubicación</small>${esc(profile.city || profile.location)}</span></li>
          <li>${I.briefcase}<span><small>Busco</small>${esc(profile.lookingFor)}</span></li>
          <li>${I.code}<span><small>Stack</small>${esc(techNames.join(' · '))}</span></li>
          <li>${I.mail}<span><small>Email</small>${esc(profile.email)}</span></li>
        </ul>`
  }

  const render = () => {
    const profile = PF.data.profile
    return `${PF.features.phone.ui.appBar('Contacto')}
      <div class="app-scroll about">
        ${PF.ui.media.avatar('about-photo')}
        <b class="about-name">${esc(profile.name)}</b>
        <span class="about-role">${esc(profile.role)}</span>
        <span class="about-pill"><i class="live-dot" aria-hidden="true"></i>${esc(profile.availability)}</span>
        ${actionsHTML()}
        ${detailsHTML(profile)}
        <button class="about-cta" type="button" data-go="#contacto">Contactar ${PF.ui.icons.arrowRight}</button>
      </div>`
  }

  PF.define('features.phone.kinds.about', { render })
})()
