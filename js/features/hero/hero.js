/* =====================================================================
   HERO — texto animado, plano de oficina con muñequitos trabajando y splash de entrada
   ===================================================================== */
;(function () {
  const init = () => {
    const { heroText, office, splash } = PF.features
    heroText.init()
    const map = office.init()
    // Al quitar el splash el móvil ya está en su sitio: la oficina se revela desde él
    splash.init({ onEnd: map.updateRevealCenter })
  }

  PF.define('features.hero', { init })
})()
