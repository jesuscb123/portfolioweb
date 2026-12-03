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
    tagline: '¡Bienvenido!',
    lede:
      'Desarrollador de software en Cádiz. Trabajo con Java, Kotlin, Python, PHP, HTML, CSS y JavaScript, construyo APIs con Spring Boot y FastAPI y llevo proyectos hasta producción. Busco mi próximo puesto, presencial o en remoto.',
    email: 'jesuscondebarba@gmail.com',
    // Opcional: años de experiencia (p. ej. '3+'). Si lo dejas vacío, el hero muestra cuántas tecnologías conoces
    years: '',
    availability: 'Buscando empleo · presencial o en remoto',
    // Lo que se ve en el widget "Busco" del móvil y en la app "Sobre mí"
    lookingFor: 'Busco trabajo presencial en Cádiz o en remoto.'
  },

  // Segunda línea del titular (en color). No se parten en líneas: si alguna es más larga que
  // "Estudiando IA y big data.", baja el `cqi` del font-size de .hero-title (css/hero.css)
  phrases: ['Construyo APIs.', 'Desarrollo apps.', 'Lanzo productos.', 'Estudiando IA y big data.'],

  // El ticker "LIVE" del hero
  tickerPrefix: 'Ahora mismo',
  tickerPrefixShort: 'Ahora',
  ticker: ['buscando empleo', 'abierto a remoto', 'disponible en Cádiz', 'con EVA en producción'],

  // Frases rotatorias del titular de contacto
  contactPhrases: ['algo juntos?', 'tu próximo proyecto?', 'en tu equipo?'],

  /* Oficina del fondo del hero: cada sala tiene muñequitos trabajando.
     id     → qué sala es (ideas, prod, test, proj): decide su sitio y sus muebles
     name   → nombre escrito en el plano. Clic sobre él = ir a `target`
     pops   → bocadillos que van diciendo los muñecos de esa sala
     En producción hay además una tienda con cola de clientes (solo en escritorio):
     give → lo que dice el dependiente al entregar el móvil · waiting → quejas de la cola ·
     thanks → lo que dice el cliente al irse con su móvil */
  office: [
    { id: 'ideas', name: 'Ideas', target: '#contacto', pops: ['¿y si…?', 'idea ✦', 'boceto', 'brainstorm', 'MVP'] },
    { id: 'proj', name: 'Proyectos', target: '#proyectos', pops: ['PR #42', 'merge ✓', 'sprint 7', 'git push', '→ DONE'] },
    { id: 'test', name: 'Test', target: '#stack', pops: ['✓ 128 passed', '✗ 1 failed', 'assert ✓', 'coverage 92%', 'CI verde'] },
    {
      id: 'prod', name: 'En producción', target: '#proyectos',
      pops: ['deploy ✓', '200 OK', 'v1.4.2', 'uptime 99.9%', 'logs limpios'],
      give: ['¡aquí tienes!', 'v1.4.2 ✓', 'recién desplegada', '¡que la disfrutes!'],
      waiting: ['¿queda mucho?', '¡la quiero ya!', '¿hay para Android?', 'llevo 5 min…'],
      thanks: ['¡gracias!', '★★★★★', '¡qué app!', 'descargando…']
    }
  ],

  // Burbujas de tecnologías del hero: estas salen primero, en este orden (el resto detrás)
  heroTechFirst: ['Kotlin', 'Java', 'Spring Boot', 'Jetpack Compose'],

  /* Stack como una red de dispositivos conectados: cada área es un aparato con su mini demo.
     device → pc (web), phone (app), server (backend) o robot (IA). Cada uno solo puede salir una vez
     hero: true = aparece en el hero, en el widget del móvil y en "Sobre mí" (no pongas más de 9 o 10) · abbr = 1–2 letras
     logo = su logo (en assets/tech/); en el hero se ve el logo en lugar de las siglas */
  stack: [
    {
      id: 'web', device: 'pc', short: 'WEB', name: 'Web', color: '#E5734B', text: '#FFFFFF',
      items: [
        { name: 'HTML', abbr: 'Ht', hero: true, logo: 'assets/tech/html.svg' },
        { name: 'CSS', abbr: 'Cs', hero: true, logo: 'assets/tech/css.svg' },
        { name: 'JavaScript', abbr: 'JS', hero: true, logo: 'assets/tech/javascript.svg' }
      ]
    },
    {
      id: 'android', device: 'phone', short: 'APP', name: 'Android', color: '#5BAA6E', text: '#FFFFFF',
      items: [
        { name: 'Kotlin', abbr: 'Kt', hero: true, logo: 'assets/tech/kotlin.svg' },
        { name: 'Jetpack Compose', abbr: 'JC', hero: true, logo: 'assets/tech/jetpack-compose.svg' }
      ]
    },
    {
      id: 'backend', device: 'server', short: 'API', name: 'Backend', color: '#F6B51E', text: '#14161B',
      items: [
        { name: 'Java', abbr: 'Ja', hero: true, logo: 'assets/tech/java.svg' },
        { name: 'Spring Boot', abbr: 'SB', hero: true, logo: 'assets/tech/spring-boot.svg' },
        { name: 'PHP', abbr: 'Ph', hero: true, logo: 'assets/tech/php.svg' }
      ]
    },
    {
      id: 'ia', device: 'robot', short: 'IA', name: 'IA y datos', color: '#2E86AB', text: '#FFFFFF',
      items: [
        { name: 'Python', abbr: 'Py', hero: true, logo: 'assets/tech/python.svg' },
        { name: 'FastAPI', abbr: 'FA' },
        { name: 'Pandas', abbr: 'Pd' },
        { name: 'Spark', abbr: 'Sp' },
        { name: 'Claude', abbr: 'Cl' }
      ]
    }
  ],

  /* Formación. status: 'done' = terminado · 'now' = cursando
     learned → lo que sale en la tarjeta de debajo al pasar el ratón. Cada punto lleva:
       tech: el nombre de una tecnología del stack (usa su color y sus siglas)  o  icon: un icono de icons.js */
  education: [
    {
      title: 'Desarrollo de Aplicaciones Multiplataforma', short: 'DAM', status: 'done',
      summary: 'De la idea a la app publicada: interfaces móviles, lógica y el backend que las conecta.',
      learned: [
        { icon: 'grid', title: 'Creación de apps móviles', text: 'Apps Android completas, desde el diseño de pantallas hasta la publicación.' },
        { icon: 'link', title: 'Desarrollo de APIs', text: 'Servicios REST que conectan apps, webs y bases de datos.' },
        { tech: 'Kotlin', title: 'Kotlin', text: 'Mi lenguaje para Android, con Jetpack Compose para las interfaces.' },
        { tech: 'Java', title: 'Java', text: 'Programación orientada a objetos y la base de todo el backend.' },
        { tech: 'Spring Boot', title: 'Spring Boot', text: 'APIs robustas, organizadas y listas para producción.' }
      ]
    },
    {
      title: 'Inteligencia Artificial y Big Data', short: 'IA y Big Data', status: 'now',
      summary: 'Cómo convertir grandes volúmenes de datos en modelos que aprenden y predicen.',
      learned: [
        { icon: 'sparkle', title: 'Entrenamiento de modelos', text: 'Preparar los datos, entrenar modelos de IA y evaluar sus resultados.' },
        { icon: 'refresh', title: 'Ingesta de datos', text: 'Recoger datos de distintas fuentes y dejarlos listos para analizar.' },
        { tech: 'Python', title: 'Python', text: 'El lenguaje de referencia para el análisis de datos y la IA.' },
        { tech: 'Pandas', title: 'Pandas', text: 'Limpiar, transformar y explorar datos en tablas.' },
        { tech: 'Spark', title: 'Spark', text: 'Procesar grandes volúmenes de datos de forma distribuida.' }
      ]
    }
  ],

  /* Certificados. title → nombre que sale en la lista; area → título de la tarjeta que los agrupa;
     image → ruta de la imagen en /assets/certificated (al pulsarlo se abre en grande) */
  certifications: [
    {
      title: 'Desarrollo con IA: de 0 a Producción · BIG school',
      area: 'Inteligencia Artificial',
      image: 'assets/certificated/certificado.jpg'
    },
    {
      title: 'Desarrollo seguro asistido por IA · IES Rafael Alberti',
      area: 'Inteligencia Artificial',
      image: 'assets/certificated/certificado-desarrollo-seguro-ia.jpg'
    }
  ],


  /* Proyectos: cada uno es una app en el escritorio Android del móvil y una fila en Proyectos.
     url        → web en producción (la app se abre como un navegador dentro del móvil)
     embed      → true para cargar la web en vivo dentro del móvil (tu servidor debe permitirlo, ver README)
     screenshot → captura vertical de la web (se usa mientras embed sea false)
     image      → captura de la web en horizontal (4:3): sale en la tarjeta flotante de Proyectos
     icon       → { text, bg, color, accent } icono de la app (si falta, se genera con colors)
     Para añadir un proyecto nuevo, copia uno de estos bloques y cambia sus datos */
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
      image: 'assets/apps/eva-cover.jpg',
      embed: false,
      screenshot: 'assets/apps/eva-mobile.jpg',
      screenshotHeader: 'assets/apps/eva-header.jpg',
      demo: 'https://educacionvirtualactiva.com', repo: ''
    },
    {
      id: 'alquifor', name: 'Alquifor Nova', short: 'Alquifor', kind: 'Web en producción', year: '2026',
      description: 'Web de una empresa de Jerez de la Frontera dedicada a la venta y el alquiler de equipos informáticos, software, componentes y material de oficina.',
      tags: ['En producción'],
      colors: ['#131313', '#4A4F5C'],
      icon: { text: 'AN', bg: '#131313', color: '#FFFFFF', accent: '#9AA3B5' },
      url: 'https://alquifornova.com',
      image: 'assets/apps/alquifor-cover.jpg',
      embed: true,
      demo: 'https://alquifornova.com', repo: ''
    },
    {
      id: 'infinae', name: 'Infinae Consulting', short: 'Infinae', kind: 'Web en producción', year: '2026',
      description: 'Web de un call center B2B de Jerez de la Frontera: prospección comercial, recogida de necesidades laborales y enriquecimiento de bases de datos.',
      tags: ['En producción'],
      colors: ['#1F3A68', '#3F7CC4'],
      icon: { text: 'IN', bg: '#1F3A68', color: '#FFFFFF', accent: '#7FB3F0' },
      url: 'https://infinaeconsulting.com',
      image: 'assets/apps/infinae-cover.jpg',
      embed: true,
      demo: 'https://infinaeconsulting.com', repo: ''
    }
  ],

  /* Formularios de contacto (web y app Correo del móvil): se envían con Formspree, sin abrir
     ninguna app de correo. Crea un formulario en https://formspree.io y pega aquí su endpoint,
     con la forma 'https://formspree.io/f/abcdwxyz'. Si lo dejas vacío, el formulario avisa de que no está configurado */
  formspree: 'https://formspree.io/f/mgaywoap',

  // Redes de contacto. id disponibles: github, linkedin, x, mail
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/jesuscb123' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/jes%C3%BAs-conde-barba-824bab1b4/' }
  ],

  // Fondo de pantalla del móvil (tres colores que se mezclan)
  wallpaper: ['#F6B51E', '#E4572E', '#2E86AB']
}
