/* =====================================================================
   CORE · ENTORNO — preferencias y capacidades del dispositivo
   ===================================================================== */
;(function () {
  const matches = query => window.matchMedia(query).matches

  /** true si la persona ha pedido menos movimiento en su sistema. */
  const prefersReducedMotion = () => matches('(prefers-reduced-motion: reduce)')

  /** true con ratón o trackpad (puntero fino que puede pasar por encima). */
  const hasFinePointer = () => matches('(hover: hover) and (pointer: fine)')

  /** Segundos que tardan en empezar las entradas del hero (después del splash): variable CSS --start. */
  const heroStartDelay = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--start')) || 0

  /** Comportamiento de scroll que respeta "menos movimiento". */
  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth')

  PF.define('core.env', { prefersReducedMotion, hasFinePointer, heroStartDelay, scrollBehavior })
})()
