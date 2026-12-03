/* =====================================================================
   MÓVIL · CATÁLOGO DE APPS
   Cada proyecto de js/data.js es una app; además hay apps "del sistema"
   (Sobre mí, Terminal, Correo y las redes). `kind` decide cómo se abre:
     native  → app reconstruida e interactiva (registrada en PF.features.nativeApps)
     web     → la web del proyecto, como en el navegador del móvil
     project → ficha estilo tienda de apps
     about, terminal, mail, search → apps del sistema
     link    → abre una web en otra pestaña (no tiene ventana)
   ===================================================================== */
;(function () {
  const DOCK_SIZE = 4

  /** Cómo se abre un proyecto: app nativa, su web o su ficha. */
  const projectKind = p => (p.app && PF.features.nativeApps.has(p.app) ? 'native' : p.url ? 'web' : 'project')

  const projectApp = p => ({
    id: `p-${p.id}`,
    kind: projectKind(p),
    name: p.short || p.name,
    sub: p.kind,
    project: p,
    icon: p.icon || null,
    colors: p.colors,
    light: true
  })

  /** Apps del sistema. Las de redes solo aparecen si esa red está en js/data.js. */
  const systemApps = profile => {
    const social = PF.domain.portfolio.findSocial
    return [
      { id: 'about', kind: 'about', name: 'Sobre mí', sub: profile.role, glyph: 'user', bg: '#F6B51E', fg: '#14161B', light: true },
      { id: 'terminal', kind: 'terminal', name: 'Terminal', sub: 'Mi stack en la consola', glyph: 'terminal', bg: '#14161B', fg: '#F6B51E' },
      { id: 'mail', kind: 'mail', name: 'Correo', sub: 'Escríbeme', glyph: 'mail', bg: '#E4572E', fg: '#FFFFFF', light: true },
      social('github') && { id: 'github', kind: 'link', name: 'GitHub', sub: 'Mi código', glyph: 'github', bg: '#0D1117', fg: '#FFFFFF', href: social('github').href },
      social('linkedin') && { id: 'linkedin', kind: 'link', name: 'LinkedIn', sub: 'Mi perfil profesional', glyph: 'linkedin', bg: '#0A66C2', fg: '#FFFFFF', href: social('linkedin').href },
      social('x') && { id: 'x', kind: 'link', name: 'X', sub: 'Mis posts', glyph: 'x', bg: '#000000', fg: '#FFFFFF', href: social('x').href }
    ].filter(Boolean)
  }

  /**
   * Crea el catálogo:
   *   apps     → todas las apps que se pueden abrir (las del buscador)
   *   grid     → las del escritorio (proyectos + Sobre mí)
   *   dock     → las de la fila de abajo (el resto de apps del sistema)
   *   byId(id) → la app con ese id (incluido el buscador, 'search')
   */
  const createCatalog = () => {
    const D = PF.data
    const projects = D.projects.map(projectApp)
    const system = systemApps(D.profile)
    const search = { id: 'search', kind: 'search', name: 'Buscar', light: true }
    const apps = [...projects, ...system]

    return {
      apps,
      grid: [...projects, system.find(a => a.id === 'about')],
      dock: system.filter(a => a.id !== 'about').slice(0, DOCK_SIZE),
      byId: id => (id === 'search' ? search : apps.find(a => a.id === id))
    }
  }

  PF.define('features.phone', { createCatalog })
})()
