/* =====================================================================
   UI · IMÁGENES — portadas de proyecto y foto de perfil
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom

  /** Portada generada con los colores del proyecto: su inicial grande y su nombre. */
  const generatedCover = (project, extra) =>
    `<span class="cover cover-gen ${extra}" style="--c1:${project.colors[0]};--c2:${project.colors[1]}">
           <span class="cover-letter">${esc(project.name.charAt(0))}</span>
           <span class="cover-name">${esc(project.name)}</span>
         </span>`

  /** Portada de un proyecto: su imagen si existe, o una generada con sus colores. */
  const cover = (project, extra = '') =>
    project.image
      ? `<span class="cover ${extra}"><img src="${esc(project.image)}" alt="" loading="lazy" decoding="async"></span>`
      : generatedCover(project, extra)

  /** Foto de perfil (o las iniciales, si no hay foto o no carga). */
  const avatar = (cls = '') => {
    const profile = PF.data.profile
    const initials = `<span class="avatar-initials" aria-hidden="true">${esc(profile.initials)}</span>`
    return profile.photo
      ? `<span class="avatar ${cls}">${initials}<img src="${esc(profile.photo)}" alt="${esc(profile.name)}" decoding="async" onerror="this.remove()"></span>`
      : `<span class="avatar ${cls}">${initials}</span>`
  }

  PF.define('ui.media', { cover, avatar })
})()
