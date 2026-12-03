/* =====================================================================
   HERO · SPLASH DE ENTRADA
   Solo en escritorio y sin "menos movimiento" (lo decide el <head>, que
   pone la clase has-splash). Tras un momento se encoge hasta la pantalla
   del móvil y se convierte en la app; si la pantalla no está a la vista,
   simplemente se desvanece.
   ===================================================================== */
;(function () {
  const { $ } = PF.core.dom

  const SHOW_MS = 1700
  const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)'
  const SHRINK = { content: 630, clip: 900 }
  const FADE_MS = 450

  /** clip-path inset() que deja visible solo el rectángulo `r` de la ventana, con esquinas redondeadas. */
  const insetTo = (r, radius) => {
    const W = window.innerWidth
    const H = window.innerHeight
    const inset = [r.top, W - r.right, H - r.bottom, r.left].map(v => `${Math.round(v)}px`).join(' ')
    return `inset(${inset} round ${radius}px)`
  }

  /** El contenido se aleja y el splash se recorta hasta la pantalla del móvil. */
  const shrinkIntoPhone = async (splash, content, screenEl, r) => {
    const radius = Math.round(parseFloat(getComputedStyle(screenEl).borderTopLeftRadius) || r.width * 0.15)
    content.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.42)', opacity: 0 }], {
      duration: SHRINK.content,
      easing: EASE_OUT,
      fill: 'forwards'
    })
    await splash.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: insetTo(r, radius) }], {
      duration: SHRINK.clip,
      easing: 'cubic-bezier(.76, 0, .24, 1)',
      fill: 'forwards'
    }).finished
  }

  const fadeOut = splash => splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' }).finished

  /** ¿La pantalla del móvil se ve entera (con 20 px de margen)? */
  const isOnScreen = r => r.bottom < window.innerHeight + 20 && r.top > -20

  /** `onEnd` se llama al quitar el splash (con o sin animación). */
  const init = ({ onEnd }) => {
    const splash = $('#splash')
    const content = $('#splash-content')

    const end = () => {
      splash.remove()
      onEnd()
    }

    const hasSplash = document.documentElement.classList.contains('has-splash')
    if (!hasSplash || !splash.animate) return end()

    window.scrollTo(0, 0)
    setTimeout(async () => {
      try {
        const screenEl = $('#phone-screen')
        const r = screenEl.getBoundingClientRect()
        if (isOnScreen(r)) await shrinkIntoPhone(splash, content, screenEl, r)
        await fadeOut(splash)
      } finally {
        end()
      }
    }, SHOW_MS)
  }

  PF.define('features.splash', { init })
})()
