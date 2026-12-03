/* =====================================================================
   ARRANQUE DE LA PÁGINA
   Todos los demás archivos solo definen cosas; aquí se ponen en marcha,
   en este orden (importa: por ejemplo, el hero mide el móvil, así que el
   móvil tiene que estar pintado antes).
   ===================================================================== */
;(function () {
  const F = PF.features

  // Página: textos enlazados, barra de navegación, tema y menú
  F.bindings.init()
  F.navigation.init()
  F.themeToggle.init()
  F.mobileMenu.init()

  // Proyectos
  F.projectList.init()
  F.heroText.renderProjectCount()
  F.projectPreview.init()

  // Contacto
  F.contactInfo.init()
  F.contactForm.init()

  // Revelado al hacer scroll de todo lo que lleva .reveal
  PF.ui.observeReveal(document)

  // Stack, móvil y, por último, el hero (que mide dónde han quedado el texto y el móvil)
  F.stack.init()
  F.phone.init()
  F.hero.init()
})()
