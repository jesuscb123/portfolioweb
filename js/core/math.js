/* =====================================================================
   CORE · MATEMÁTICAS — límites, azar y curvas de animación
   ===================================================================== */
;(function () {
  /** Limita `value` al rango [min, max]. */
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

  /** Un elemento al azar de la lista. */
  const pickRandom = list => list[Math.floor(Math.random() * list.length)]

  /** Número con un decimal, como texto (para coordenadas de SVG y transforms). */
  const toFixed1 = n => n.toFixed(1)

  /** Curva de aceleración y frenado suave (entrada y salida cuadráticas), para t entre 0 y 1. */
  const easeInOutQuad = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

  /** Cuánto hay que girar para ir del ángulo `from` al ángulo `to` por el camino más corto (en radianes). */
  const shortestTurn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from))

  PF.define('core.math', { clamp, pickRandom, toFixed1, easeInOutQuad, shortestTurn })
})()
