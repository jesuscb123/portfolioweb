/* =====================================================================
   ✏️  EDITA AQUÍ TUS DATOS
   Todo el portfolio (hero, móvil Android, stack, proyectos y contacto)
   se genera a partir de este objeto. No hace falta tocar el HTML.
   ===================================================================== */
window.PORTFOLIO = {
  profile: {
    name: 'Jesús Conde Barba',
    firstName: 'Jesús',
    initials: 'JC',
    role: 'Desarrollador de software',
    location: 'Cádiz · Presencial o remoto',
    city: 'Cádiz',
    // Tu foto de perfil: guarda tu imagen en /assets y cambia la ruta (p. ej. 'assets/profile.jpg')
    photo: 'assets/profile.svg',
    tagline: 'Portfolio de desarrollo',
    lede:
      'Desarrollador de software en Cádiz. Trabajo con Java, Kotlin y Python, construyo APIs con Spring Boot y FastAPI y llevo proyectos hasta producción. Busco mi próximo puesto, presencial o en remoto.',
    email: 'jesuscondebarba@gmail.com',
    // Opcional: años de experiencia (p. ej. '3+'). Si lo dejas vacío, el hero muestra cuántas tecnologías usas
    years: '',
    availability: 'Buscando empleo · presencial o en remoto',
    // Lo que se ve en el widget "Busco" del móvil y en la app "Sobre mí"
    lookingFor: 'Busco trabajo presencial en Cádiz o en remoto.'
  },

  // Segunda línea del titular (en color). Mantenlas cortas: 16 caracteres como máximo
  phrases: ['Construyo APIs.', 'Desarrollo apps.', 'Lanzo productos.', 'Automatizo todo.'],

  // El ticker "LIVE" del hero
  tickerPrefix: 'Ahora mismo',
  tickerPrefixShort: 'Ahora',
  ticker: ['buscando empleo', 'abierto a remoto', 'disponible en Cádiz', 'con EVA en producción'],

  // Frases rotatorias del titular de contacto
  contactPhrases: ['algo juntos?', 'tu próximo proyecto?', 'en tu equipo?'],

  // Etiquetas escritas sobre el mapa del hero (x / y en fracción del ancho / alto). Clic = ir a la sección
  mapLabels: [
    { name: 'JVM', target: '#stack', x: 0.57, y: 0.15 },
    { name: 'Python', target: '#stack', x: 0.93, y: 0.22 },
    { name: 'En producción', target: '#proyectos', x: 0.94, y: 0.62 },
    { name: 'Proyectos', target: '#proyectos', x: 0.57, y: 0.86 },
    { name: 'Cádiz', target: '#contacto', x: 0.86, y: 0.95 }
  ],

  // Nombres de las "avenidas" del mapa
  roads: ['Main St', 'Merge Ave', 'Deploy Rd', 'Async Ave', 'Commit St', 'Refactor Ln', 'Release Blvd'],

  /* Stack como mapa de metro: cada línea es un área y cada estación una tecnología.
     hero: true = aparece en el hero · abbr = 1–2 letras
     Opcional por tecnología: years (años usándola) y level (0–100) para mostrar tu experiencia */
  stack: [
    {
      id: 'jvm', short: 'L1', name: 'JVM', color: '#F6B51E', text: '#14161B',
      items: [
        { name: 'Java', abbr: 'Ja', hero: true },
        { name: 'Kotlin', abbr: 'Kt', hero: true },
        { name: 'Spring Boot', abbr: 'SB', hero: true }
      ]
    },
    {
      id: 'python', short: 'L2', name: 'Python', color: '#2E86AB', text: '#FFFFFF',
      items: [
        { name: 'Python', abbr: 'Py', hero: true },
        { name: 'FastAPI', abbr: 'FA', hero: true }
      ]
    }
  ],

  /* Proyectos: cada uno es una app en el escritorio Android del móvil y una fila en Proyectos.
     url        → web en producción (la app se abre como un navegador dentro del móvil)
     embed      → true para cargar la web en vivo dentro del móvil (tu servidor debe permitirlo, ver README)
     screenshot → captura vertical de la web (se usa mientras embed sea false)
     icon       → { text, bg, color, accent } icono de la app (si falta, se genera con colors)
     example    → true = proyecto de ejemplo: se marca como tal. Sustitúyelos por los tuyos */
  projects: [
    {
      // Mi TFG: en el móvil se abre como la app real, interactiva (js/tfg-app.js)
      id: 'tfg', name: 'Acompáñame', short: 'Acompáñame', kind: 'App Android · TFG', year: '2026',
      description: 'Mi Trabajo de Fin de Grado: app Android que acompaña a pacientes en su terapia. Reserva de sesiones con su psicólogo, chat, notas personales, tareas terapéuticas y resúmenes de las notas generados con IA.',
      // Añade aquí las tecnologías que usaste (p. ej. 'Kotlin') para que aparezcan en filtros y en el stack
      tags: ['Android', 'IA'],
      colors: ['#3E5EAB', '#6988DA'],
      icon: { glyph: 'heartHand', bg: 'linear-gradient(135deg, #3E5EAB, #8DACFF)', color: '#FFFFFF' },
      app: 'acompaname',
      image: 'assets/tfg/app-mobile.jpg',
      screens: ['assets/tfg/app-mobile.jpg', 'assets/tfg/citas.jpg', 'assets/tfg/ia.jpg', 'assets/tfg/perfil-psicologo.jpg'],
      demo: '', repo: ''
    },
    {
      id: 'eva', name: 'Educación Virtual Activa', short: 'EVA', kind: 'Web en producción', year: '2025',
      description: 'Web de una agencia de marketing, diseño y formación online con proyectos integrales para la inserción laboral.',
      tags: ['En producción'],
      colors: ['#F28705', '#33197D'],
      icon: { text: 'EVA', bg: '#FFFFFF', color: '#33197D', accent: '#F28705' },
      url: 'https://educacionvirtualactiva.com',
      embed: false,
      screenshot: 'assets/apps/eva-mobile.jpg',
      screenshotHeader: 'assets/apps/eva-header.jpg',
      demo: 'https://educacionvirtualactiva.com', repo: ''
    },
    {
      id: 'tasks', name: 'Tareas API', short: 'Tareas', kind: 'API REST', year: '2025', example: true,
      description: 'Proyecto de ejemplo: API REST de gestión de tareas con autenticación JWT, documentación OpenAPI y tests.',
      tags: ['Java', 'Spring Boot'],
      colors: ['#F6B51E', '#B86E00'], demo: '', repo: ''
    },
    {
      id: 'notes', name: 'Notas Android', short: 'Notas', kind: 'App Android', year: '2024', example: true,
      description: 'Proyecto de ejemplo: app de notas para Android escrita en Kotlin, con sincronización contra una API propia.',
      tags: ['Kotlin'],
      colors: ['#3BA55C', '#1E5631'], demo: '', repo: ''
    },
    {
      id: 'stats', name: 'Data Stats', short: 'Stats', kind: 'Microservicio', year: '2024', example: true,
      description: 'Proyecto de ejemplo: microservicio en FastAPI que procesa datos y expone estadísticas para un panel interno.',
      tags: ['Python', 'FastAPI'],
      colors: ['#2E86AB', '#14161B'], demo: '', repo: ''
    }
  ],

  // Redes de contacto. id disponibles: github, linkedin, x, mail
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/jesuscb123' },
    // ⚠️ Cambia por la URL de tu perfil de LinkedIn
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/' }
  ],

  // Fondo de pantalla del móvil (tres colores que se mezclan)
  wallpaper: ['#F6B51E', '#E4572E', '#2E86AB']
}
