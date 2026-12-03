/* =====================================================================
   ACOMPÁÑAME · FECHAS Y HORARIOS
   ===================================================================== */
;(function () {
  const { pad2 } = PF.core.format

  const HOURS = [9, 10, 11, 12, 13, 14, 15, 16] // horas de consulta
  const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const MON = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

  const longDate = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

  /** '3 dic, 2026' */
  const noteDate = d => `${d.getDate()} ${MON[d.getMonth()].toLowerCase()}, ${d.getFullYear()}`

  /** Fecha de hace `n` días. */
  const daysAgo = n => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    return d
  }

  /** Hora actual: '09:05'. */
  const clock = () => {
    const d = new Date()
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  }

  const isWeekend = d => d.getDay() === 0 || d.getDay() === 6

  /** Próximos `n` días laborables desde hoy (como en la app: sin fines de semana). */
  const workdays = (n = 7) => {
    const out = []
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    while (out.length < n) {
      if (!isWeekend(d)) out.push(new Date(d))
      d.setDate(d.getDate() + 1)
    }
    return out
  }

  const isToday = d => d.toDateString() === new Date().toDateString()

  /** ¿Está libre esa hora? Las de hoy que ya han pasado no; y algunas ya están "ocupadas". */
  const isFree = (d, h) => {
    if (isToday(d) && h <= new Date().getHours()) return false
    return (d.getDate() * 7 + h) % 5 !== 0
  }

  /** Texto corto de una cita: 'Lun 7 dic · 10:00'. */
  const appointmentText = a => `${DOW[a.day.getDay()]} ${a.day.getDate()} ${MON[a.day.getMonth()].toLowerCase()} · ${pad2(a.h)}:00`

  PF.define('features.tfg.dates', {
    HOURS,
    DOW,
    MON,
    pad: pad2,
    longDate,
    noteDate,
    daysAgo,
    clock,
    workdays,
    isFree,
    appointmentText
  })
})()
