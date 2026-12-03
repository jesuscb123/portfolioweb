/* =====================================================================
   CORE · TIEMPO — esperas, temporizadores y bucles de animación
   ===================================================================== */
;(function () {
  /** Promesa que se resuelve pasados `ms` milisegundos. */
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

  /** Devuelve una versión de `fn` que solo se ejecuta cuando dejan de llamarla durante `ms`. */
  const debounce = (fn, ms = 150) => {
    let timer
    return (...args) => {
      clearTimeout(timer)
      timer = setTimeout(() => fn(...args), ms)
    }
  }

  /** Llama a `onChange(visible)` cada vez que `target` entra o sale de la pantalla. */
  const watchVisibility = (target, onChange) => {
    const observer = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting))
    observer.observe(target)
    return observer
  }

  /**
   * Llama a `run` cada `every` ms (la primera vez tras `first` ms), contando solo mientras
   * `target` esté en pantalla y la pestaña visible: al ocultarse se guarda lo que faltaba.
   * Devuelve la función de limpieza.
   */
  const repeatWhileShown = (target, every, first, run) => {
    let timer
    let onScreen = true
    let due = first
    let since = 0

    const schedule = () => {
      since = performance.now()
      timer = setTimeout(() => {
        run()
        due = every
        schedule()
      }, due)
    }

    const pause = () => {
      clearTimeout(timer)
      timer = undefined
      due = Math.max(0, due - (performance.now() - since))
    }

    const sync = () => {
      const shouldRun = onScreen && !document.hidden
      if (shouldRun && timer === undefined) schedule()
      else if (!shouldRun && timer !== undefined) pause()
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    schedule()
    observer.observe(target)
    document.addEventListener('visibilitychange', sync)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }

  /**
   * Bucle de requestAnimationFrame que llama a `step(dt)` (segundos desde el fotograma anterior,
   * como mucho 0,05) y que solo corre mientras `target` está en pantalla, la pestaña está visible
   * y `enabled` es true. No arranca solo: llama a `sync()` cuando todo esté listo.
   */
  const frameLoopWhileShown = (target, step, { enabled = true } = {}) => {
    let frame = 0
    let last = 0
    let onScreen = true

    const loop = now => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      step(dt)
      frame = requestAnimationFrame(loop)
    }

    const sync = () => {
      const shouldRun = onScreen && !document.hidden && enabled
      if (shouldRun && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      } else if (!shouldRun && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    watchVisibility(target, visible => {
      onScreen = visible
      sync()
    })
    document.addEventListener('visibilitychange', sync)

    return { sync }
  }

  /**
   * Bucle de requestAnimationFrame que se apaga solo: `step()` devuelve true mientras quede
   * movimiento. `kick()` lo arranca si estaba parado.
   */
  const settlingLoop = step => {
    let frame = 0
    const loop = () => {
      frame = step() ? requestAnimationFrame(loop) : 0
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }
    return { kick, isRunning: () => frame !== 0 }
  }

  PF.define('core.timing', { wait, debounce, watchVisibility, repeatWhileShown, frameLoopWhileShown, settlingLoop })
})()
