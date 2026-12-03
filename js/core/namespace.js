/* =====================================================================
   ESPACIO DE NOMBRES — window.PF
   Toda la web vive dentro de un único objeto global, organizado por capas.
   Cada capa solo usa las que están por encima de ella en esta lista:

     PF.data      → los datos que editas en js/data.js (window.PORTFOLIO)
     PF.core      → utilidades genéricas (DOM, tiempo, matemáticas…). No saben nada del portfolio
     PF.services  → hablan con el navegador o con el exterior (Formspree, portapapeles, audio…)
     PF.domain    → reglas sobre los datos del portfolio (qué tecnologías destacar, etiquetas…)
     PF.ui        → piezas visuales reutilizables (iconos, avisos, portadas, frases que rotan…)
     PF.features  → cada parte de la página (navegación, hero, móvil, stack, proyectos, contacto)

   js/main.js arranca las features en orden. Los scripts se cargan como scripts
   clásicos (no módulos ES) para que la web siga funcionando al abrir index.html
   directamente desde el disco (file://), sin servidor.
   ===================================================================== */
;(function () {
  const PF = (window.PF = window.PF || {})

  PF.data = window.PORTFOLIO

  /**
   * Registra `api` en la ruta indicada (p. ej. 'core.dom') y la devuelve.
   * Crea por el camino los objetos intermedios que falten.
   */
  PF.define = (path, api) => {
    const keys = path.split('.')
    const last = keys.pop()
    const parent = keys.reduce((node, key) => (node[key] = node[key] || {}), PF)
    parent[last] = Object.assign(parent[last] || {}, api)
    return parent[last]
  }
})()
