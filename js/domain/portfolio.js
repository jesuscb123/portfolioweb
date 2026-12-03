/* =====================================================================
   DOMINIO · PORTFOLIO — preguntas que se le hacen a los datos de js/data.js
   Aquí no se toca el DOM: solo se calculan cosas a partir de PF.data.
   ===================================================================== */
;(function () {
  const D = PF.data

  /**
   * Tecnologías destacadas (hero: true) con el color de su área. Las de D.heroTechFirst van
   * delante, en ese orden; el resto mantiene el orden del stack. Lo usan el hero y el móvil.
   */
  const heroTech = () => {
    const first = D.heroTechFirst || []
    const rank = tech => (first.includes(tech.name) ? first.indexOf(tech.name) : first.length)
    return D.stack
      .flatMap(area => area.items.filter(item => item.hero).map(item => ({ ...item, color: area.color, text: area.text })))
      .map((tech, index) => ({ tech, index }))
      .sort((a, b) => rank(a.tech) - rank(b.tech) || a.index - b.index)
      .map(entry => entry.tech)
  }

  /** Cuántas tecnologías hay en todo el stack. */
  const techCount = () => D.stack.reduce((n, area) => n + area.items.length, 0)

  /**
   * Ficha de cada tecnología por su nombre en minúsculas: siglas y colores de su área.
   * { 'kotlin': { abbr: 'Kt', color: '#5BAA6E', text: '#FFFFFF' }, … }
   */
  const techInfoByName = () =>
    Object.fromEntries(
      D.stack.flatMap(area => area.items.map(item => [item.name.toLowerCase(), { abbr: item.abbr, color: area.color, text: area.text }]))
    )

  /** Todas las etiquetas de los proyectos, sin repetir, en orden de aparición. */
  const projectTags = () => [...new Set(D.projects.flatMap(p => p.tags))]

  /** El proyecto con ese id (o undefined). */
  const findProject = id => D.projects.find(p => p.id === id)

  /** La red social con ese id (github, linkedin, x…) o undefined. */
  const findSocial = id => D.socials.find(s => s.id === id)

  PF.define('domain.portfolio', { heroTech, techCount, techInfoByName, projectTags, findProject, findSocial })
})()
