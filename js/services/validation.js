/* =====================================================================
   SERVICIO · VALIDACIÓN — comprobaciones de los formularios
   ===================================================================== */
;(function () {
  /* Email con formato válido: usuario@dominio.ext
     usuario → letras, números y . _ % + - (sin espacios ni puntos al principio, al final o seguidos)
     dominio → una o más partes separadas por puntos, que no empiezan ni acaban en guion
     ext     → al menos dos letras */
  const EMAIL_RE = /^[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/

  /** true si `value` (sin espacios alrededor) es un email con formato válido. */
  const isEmail = value => EMAIL_RE.test(String(value || '').trim())

  PF.define('services.validation', { EMAIL_RE, isEmail })
})()
