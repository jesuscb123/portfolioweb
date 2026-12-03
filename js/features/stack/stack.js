/* =====================================================================
   STACK · ARRANQUE DE LA SECCIÓN
   Primero se pinta todo (red y formación) y después se dibujan los cables,
   que necesitan medir dónde ha quedado cada aparato.
   ===================================================================== */
;(function () {
  const init = () => {
    const net = PF.core.dom.$('#net')
    if (!net) return
    const network = PF.features.stackNetwork.mount(net)
    PF.features.education.mount()
    network.start()
  }

  PF.define('features.stack', { init })
})()
