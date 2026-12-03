/* =====================================================================
   UI · REVELADO AL HACER SCROLL
   Los elementos con la clase .reveal reciben .is-in la primera vez que entran
   en pantalla (la animación está en base.css).
   ===================================================================== */
;(function () {
  const { $$ } = PF.core.dom

  let observer

  const createObserver = () =>
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -12% 0px' }
    )

  /** Empieza a vigilar todos los .reveal que haya dentro de `root`. */
  const observeReveal = root => {
    observer = observer || createObserver()
    $$('.reveal', root).forEach(el => observer.observe(el))
  }

  PF.define('ui', { observeReveal })
})()
