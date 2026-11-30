/* =====================================================================
   ✏️  EDITA AQUÍ TUS DATOS
   Todo el portfolio (hero, móvil-Instagram, stack, proyectos y contacto)
   se genera a partir de este objeto. No hace falta tocar el HTML.
   ===================================================================== */
window.PORTFOLIO = {
  profile: {
    name: 'Jesús Conde Barba',
    firstName: 'Jesús',
    initials: 'JC',
    username: 'jesuscondebarba@gmail.com',
    role: 'Desarrollador Full Stack',
    location: 'Cádiz · Remoto',
    // Tu foto de perfil: guarda tu imagen en /assets y cambia la ruta (p. ej. 'assets/profile.jpg')
    photo: 'assets/profile.svg',
    tagline: 'Portfolio de desarrollo',
    lede:
      'Desarrollador full stack que disfruta convirtiendo ideas en productos web rápidos, accesibles y bien construidos. Me muevo con soltura entre la interfaz y el servidor.',
    // Bio del perfil de Instagram (una línea por elemento)
    bio: ['💻 Full Stack · JavaScript / TypeScript', '⚡ Construyo productos web de principio a fin', '📍 Cádiz · disponible en remoto'],
    link: { label: 'github.com/alexcodes', href: 'https://github.com/' },
    email: 'jesuscondebarba@gmail.com',
    followers: 1284,
    following: 318,
    years: '4+',
    availability: 'Disponible para nuevos proyectos'
  },

  // Segunda línea del titular (en color). Mantenlas cortas: 16 caracteres como máximo
  phrases: ['Construyo webs.', 'Diseño APIs.', 'Lanzo productos.', 'Automatizo todo.'],

  // El ticker "LIVE": en qué estás trabajando ahora mismo
  ticker: ['una API de pagos', 'este portfolio', 'un dashboard en vivo', 'una app de reservas'],

  // Frases rotatorias del titular de contacto
  contactPhrases: ['algo juntos?', 'tu próxima web?', 'esa gran idea?'],

  // Etiquetas escritas sobre el mapa del hero (x / y en fracción del ancho / alto). Clic = ir a la sección
  mapLabels: [
    { name: 'Frontend', target: '#stack', x: 0.56, y: 0.15 },
    { name: 'Backend', target: '#stack', x: 0.93, y: 0.22 },
    { name: 'Open Source', target: '#proyectos', x: 0.95, y: 0.62 },
    { name: 'Proyectos', target: '#proyectos', x: 0.57, y: 0.86 },
    { name: 'Contacto', target: '#contacto', x: 0.86, y: 0.95 }
  ],

  // Nombres de las "avenidas" del mapa
  roads: ['Main St', 'Merge Ave', 'Deploy Rd', 'Async Ave', 'Commit St', 'Refactor Ln', 'Release Blvd'],

  /* Stack como mapa de metro: cada línea es un área y cada estación una tecnología.
     years = años usándola · level = 0–100 · hero: true = aparece en el hero · abbr = 1–2 letras */
  stack: [
    {
      id: 'front', short: 'L1', name: 'Frontend', color: '#F6B51E', text: '#14161B',
      items: [
        { name: 'HTML', abbr: 'H', years: 5, level: 95 },
        { name: 'CSS', abbr: 'C', years: 5, level: 92 },
        { name: 'JavaScript', abbr: 'JS', years: 5, level: 92, hero: true },
        { name: 'TypeScript', abbr: 'TS', years: 3, level: 85, hero: true },
        { name: 'React', abbr: 'Re', years: 3, level: 86, hero: true },
        { name: 'Astro', abbr: 'As', years: 1, level: 70 }
      ]
    },
    {
      id: 'back', short: 'L2', name: 'Backend', color: '#E4572E', text: '#FFFFFF',
      items: [
        { name: 'Node.js', abbr: 'No', years: 4, level: 88, hero: true },
        { name: 'Express', abbr: 'Ex', years: 4, level: 84 },
        { name: 'Python', abbr: 'Py', years: 2, level: 70 },
        { name: 'REST', abbr: 'RE', years: 4, level: 88 },
        { name: 'GraphQL', abbr: 'GQ', years: 2, level: 68 }
      ]
    },
    {
      id: 'data', short: 'L3', name: 'Datos', color: '#2E86AB', text: '#FFFFFF',
      items: [
        { name: 'PostgreSQL', abbr: 'Pg', years: 3, level: 80, hero: true },
        { name: 'MongoDB', abbr: 'Mo', years: 3, level: 74 },
        { name: 'Redis', abbr: 'Rd', years: 2, level: 62 },
        { name: 'Prisma', abbr: 'Pr', years: 2, level: 76 }
      ]
    },
    {
      id: 'tools', short: 'L4', name: 'Herramientas', color: '#3BA55C', text: '#FFFFFF',
      items: [
        { name: 'Git', abbr: 'Gi', years: 5, level: 90 },
        { name: 'Docker', abbr: 'Dk', years: 2, level: 72 },
        { name: 'Linux', abbr: 'Lx', years: 4, level: 78 },
        { name: 'Vercel', abbr: 'Ve', years: 3, level: 82 },
        { name: 'Figma', abbr: 'Fi', years: 3, level: 74 }
      ]
    }
  ],

  /* Proyectos: aparecen como posts en el Instagram del móvil y en la sección Proyectos.
     image = ruta opcional a una captura (si no hay, se genera una portada con colors) */
  projects: [
    {
      id: 'pulse', name: 'Pulse', kind: 'Web App', year: '2026', likes: 214,
      description: 'Dashboard analítico en tiempo real con WebSockets, gráficos fluidos y alertas configurables para equipos de producto.',
      tags: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
      colors: ['#F6B51E', '#F28C28'], image: '', demo: '#', repo: '#'
    },
    {
      id: 'mesa', name: 'Mesa', kind: 'SaaS', year: '2025', likes: 168,
      description: 'Sistema de reservas para restaurantes con pagos online, recordatorios automáticos y panel para el personal.',
      tags: ['React', 'Express', 'MongoDB'],
      colors: ['#E4572E', '#9E2A2B'], image: '', demo: '#', repo: '#'
    },
    {
      id: 'snip', name: 'Snip', kind: 'API', year: '2025', likes: 97,
      description: 'Acortador de URLs con analíticas por enlace, códigos QR y una API pública documentada.',
      tags: ['Node.js', 'Redis', 'REST'],
      colors: ['#2E86AB', '#14161B'], image: '', demo: '#', repo: '#'
    },
    {
      id: 'atlas', name: 'Atlas CLI', kind: 'Open Source', year: '2024', likes: 312,
      description: 'Herramienta de línea de comandos que genera, configura y despliega proyectos web en segundos.',
      tags: ['TypeScript', 'Node.js', 'Docker'],
      colors: ['#14161B', '#3A3D45'], image: '', demo: '#', repo: '#'
    },
    {
      id: 'lumen', name: 'Lumen', kind: 'Web corporativa', year: '2024', likes: 141,
      description: 'Landing y CMS headless para una marca de iluminación. 100 en Lighthouse y animaciones a 60 fps.',
      tags: ['Astro', 'CSS', 'JavaScript'],
      colors: ['#F6B51E', '#B86E00'], image: '', demo: '#', repo: '#'
    },
    {
      id: 'chirp', name: 'Chirp Bot', kind: 'Automatización', year: '2023', likes: 88,
      description: 'Bot de Discord que resume conversaciones largas y convierte mensajes en tareas para el equipo.',
      tags: ['Python', 'PostgreSQL', 'Docker'],
      colors: ['#3BA55C', '#1E5631'], image: '', demo: '#', repo: '#'
    }
  ],

  // Redes de contacto. id disponibles: github, linkedin, x, mail
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { id: 'x', label: 'X / Twitter', href: 'https://x.com/' }
  ],

  /* Historias destacadas del perfil de Instagram.
     auto: 'stack' | 'projects' las genera solas a partir de los datos de arriba.
     photo: true muestra tu foto de perfil en la historia. */
  highlights: [
    {
      id: 'about', label: 'Sobre mí', icon: 'user',
      stories: [
        { photo: true, kicker: 'Hola 👋', title: 'Soy Alex', text: 'Desarrollador full stack en Madrid. Llevo más de 4 años construyendo productos para la web.', colors: ['#F6B51E', '#E4572E'] },
        { kicker: 'Lo que me mueve', title: 'Código limpio, productos útiles', text: 'Me gusta entender el problema antes de escribir una línea, y dejar el código mejor de lo que lo encontré.', colors: ['#2E86AB', '#14161B'] },
        { kicker: 'Fuera del código', title: 'Café, montaña y vinilos', text: 'Cuando no estoy programando, probablemente esté subiendo un monte o buscando discos antiguos.', colors: ['#3BA55C', '#1E5631'] }
      ]
    },
    { id: 'stack', label: 'Stack', icon: 'terminal', auto: 'stack' },
    { id: 'work', label: 'Proyectos', icon: 'rocket', auto: 'projects' },
    {
      id: 'contact', label: 'Contacto', icon: 'mail',
      stories: [
        { kicker: '¿Hablamos?', title: 'Abierto a nuevos proyectos', text: 'Freelance, colaboración o un puesto en un buen equipo. Respondo en menos de 24 h.', colors: ['#14161B', '#3A3D45'], cta: { label: 'Escríbeme', href: '#contacto' } }
      ]
    }
  ]
}
