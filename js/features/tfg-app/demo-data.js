/* =====================================================================
   ACOMPÁÑAME · DATOS DE DEMOSTRACIÓN
   Textos fijos de la app y su estado inicial. El estado vive mientras la
   página está abierta: se conserva al cerrar y reabrir la app en el móvil.
   ===================================================================== */
;(function () {
  const { noteDate, daysAgo } = PF.features.tfg.dates

  const IMG = {
    me: 'assets/tfg/yo.jpg',
    psy: 'assets/tfg/elena.jpg',
    psySm: 'assets/tfg/elena-sm.jpg'
  }

  const PSY = 'Elena Ruíz Martín'

  const LIGHT_BG = '#E8EFFF'
  const DARK_BG = '#11141B'

  const TITLES = {
    home: 'Acompáñame',
    citas: 'Mis Sesiones',
    notas: 'Mis notas',
    perfil: 'Perfil',
    chat: PSY,
    ajustes: 'Ajustes',
    capturas: 'Capturas reales'
  }

  // Menú lateral: [pantalla, icono, texto]
  const DRAWER_ITEMS = [
    ['home', 'home', 'Inicio'],
    ['citas', 'mCalendar', 'Mis citas'],
    ['notas', 'mInfo', 'Mis notas'],
    ['tareas', 'mCheck', 'Mis tareas'],
    ['chat', 'comment', 'Mensajes'],
    ['perfil', 'mPerson', 'Mi psicóloga'],
    ['ajustes', 'mGear', 'Ajustes'],
    ['capturas', 'image', 'Capturas reales']
  ]

  const SPECIALTIES = ['Crisis vitales', 'Autoconocimiento', 'Resiliencia', 'Enfoque humanista']
  const QUICK_REPLIES = ['¿Tienes hueco esta semana?', 'Hoy me siento mejor', 'Gracias por la sesión']
  const SCREENSHOT_CAPTIONS = ['Inicio', 'Mis sesiones', 'Resumen con IA (vista del psicólogo)', 'Perfil del psicólogo']

  // Resúmenes "generados con IA": al regenerar se va pasando de uno a otro
  const AI_TEXTS = [
    notes =>
      `Resumen:\n\nEn tus últimas ${notes.length} notas se aprecia una evolución positiva de tu estado emocional. En la más reciente, «${notes[0].title.replace(/\.$/, '')}», describes una sensación de calidez y claridad mental, lo que sugiere una mejoría.\n\nEn notas anteriores aparecen pulsaciones aceleradas y un nudo en el estómago, señales compatibles con ansiedad. Las técnicas de respiración parecen estar ayudándote: conviene mantenerlas y comentar los momentos más difíciles en la próxima sesión.`,
    notes =>
      `Resumen:\n\nHe analizado ${notes.length} notas. El tono general ha pasado de la preocupación a la esperanza: hablas de sentirte escuchado y de ver las cosas «con más claridad y menos miedo».\n\nPuntos a trabajar: la activación física por las mañanas y la constancia con las tareas terapéuticas. Puntos fuertes: tu capacidad para poner en palabras lo que sientes y aplicar lo visto en sesión.`
  ]

  // Respuestas automáticas de la psicóloga: la primera cuyo patrón encaje con el mensaje
  const REPLIES = [
    [/cita|hueco|reserv|sesi[oó]n|hora/i, 'Esta semana tengo huecos libres. Puedes reservar directamente desde «Mis citas» y te llegará la confirmación 📅'],
    [/mejor|bien|genial|contento|feliz/i, '¡Qué alegría leer eso! Apúntalo en tus notas para que podamos verlo juntos en la próxima sesión 🌱'],
    [/ansiedad|nervios|mal|agobi|triste|miedo/i, 'Gracias por contármelo. Prueba la respiración 4-7-8 ahora mismo y escribe en tus notas qué ha pasado. Lo trabajamos en la sesión 💙'],
    [/gracias/i, '¡A ti por tu constancia! Nos vemos pronto 😊'],
    [/hola|buenas/i, '¡Hola! ¿En qué puedo ayudarte hoy?']
  ]
  // Si ningún patrón encaja, se alternan estas
  const FALLBACK = ['Te leo. Cuéntame un poco más, ¿cómo te has sentido al respecto?', 'Entiendo. Lo hablamos con calma en la próxima sesión, ¿te parece?']

  /* ---------- Estado de la demo ---------- */
  const state = {
    dark: false,
    notif: true,
    remind: true,
    appointment: null, // { day: Date, h: número de hora }
    selDay: 0, // día elegido en Reserva rápida (índice en los próximos laborables)
    selTime: null, // hora elegida en Reserva rápida
    histAll: false, // historial completo desplegado
    tab: 'notas', // pestaña de la pantalla de notas: 'notas' o 'tareas'
    openNote: 0, // nota desplegada (-1 = ninguna)
    ai: 'off', // resumen con IA: 'off', 'loading' o 'done'
    aiVariant: 0,
    unread: 1,
    notes: [
      {
        title: 'Ahora me siento un poco mejor.',
        body: 'Siento una calidez inusual hoy. Es como si, después de meses de invierno, hubiera empezado a salir el sol dentro de mí. He logrado ver las cosas con más claridad y menos miedo.',
        date: noteDate(daysAgo(3))
      },
      {
        title: 'Un día difícil',
        body: 'Por la mañana noté las pulsaciones aceleradas y un nudo en el estómago antes de salir de casa. Probé la respiración que vimos en sesión y conseguí calmarme un poco.',
        date: noteDate(daysAgo(10))
      },
      {
        title: 'Después de la primera sesión',
        body: 'Me ha costado empezar a hablar, pero al final me he sentido escuchado. Quiero seguir escribiendo aquí lo que vaya sintiendo.',
        date: noteDate(daysAgo(17))
      }
    ],
    tasks: [
      { t: 'Respiración 4-7-8 cada mañana', note: 'Cinco minutos al despertar', done: true },
      { t: 'Escribir tres cosas buenas del día', note: 'Antes de dormir, en Mis notas', done: false },
      { t: 'Paseo de 20 minutos sin móvil', note: 'Al menos tres días esta semana', done: false },
      { t: 'Identificar un pensamiento automático', note: 'Lo revisaremos en la próxima sesión', done: false }
    ],
    history: [
      { date: daysAgo(7), time: '10:00–11:00' },
      { date: daysAgo(14), time: '11:00–12:00' },
      { date: daysAgo(21), time: '10:00–11:00' },
      { date: daysAgo(28), time: '12:00–13:00' }
    ],
    chat: [{ me: false, text: '¡Hola! ¿Qué tal te has encontrado esta semana? Recuerda que puedes escribirme cuando lo necesites 😊', time: '09:12' }]
  }

  PF.define('features.tfg.data', {
    IMG,
    PSY,
    LIGHT_BG,
    DARK_BG,
    TITLES,
    DRAWER_ITEMS,
    SPECIALTIES,
    QUICK_REPLIES,
    SCREENSHOT_CAPTIONS,
    AI_TEXTS,
    REPLIES,
    FALLBACK,
    state
  })
})()
