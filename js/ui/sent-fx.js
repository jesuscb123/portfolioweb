/* =====================================================================
   UI · ANIMACIÓN DE "ENVIADO"
   Cubre un elemento con un tick verde que se dibuja, confeti y el avatar
   (el mismo dibujo de assets/profile.svg, con un brazo) que sube y levanta
   el pulgar. Se cierra sola o al hacer clic. Estilos en base.css (.sent-fx).
   ===================================================================== */
;(function () {
  const { esc } = PF.core.dom

  const CONFETTI_COLORS = ['#F6B51E', '#2E86AB', '#E86A92', '#5BAA6E', '#7A5CC2', '#4FB3BF', '#E5734B']
  const CONFETTI_COUNT = 16
  const AUTO_CLOSE_MS = 3600
  const EXIT_MS = 420

  /** Un trocito de confeti: sale en abanico alrededor del tick, cada uno con su color y giro. */
  const confettiBit = k => {
    const angle = (k / CONFETTI_COUNT) * Math.PI * 2 + (k % 2) * 0.2
    const dist = 62 + (k % 4) * 16
    const dx = (Math.cos(angle) * dist).toFixed(1)
    const dy = (Math.sin(angle) * dist).toFixed(1)
    const color = CONFETTI_COLORS[k % CONFETTI_COLORS.length]
    return `<i class="sf-bit" style="--dx:${dx}px;--dy:${dy}px;--c:${color};--r:${(k * 47) % 360}deg;--d:${(k % 3) * 40}ms"></i>`
  }

  const confettiHTML = () => Array.from({ length: CONFETTI_COUNT }, (_, k) => confettiBit(k)).join('')

  /** El muñequito levantando el pulgar (SVG). */
  const thumbsUpGuySVG = () => `<svg class="sf-guy" viewBox="0 0 120 130" aria-hidden="true">
        <defs>
          <linearGradient id="sfg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FDEFC8"/><stop offset=".55" stop-color="#F6B51E"/><stop offset="1" stop-color="#E4572E"/></linearGradient>
          <linearGradient id="sfg-shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2D34"/><stop offset="1" stop-color="#14161B"/></linearGradient>
        </defs>
        <circle cx="60" cy="80" r="57" fill="url(#sfg-bg)"/>
        <g transform="translate(60 58) scale(.33) translate(-200 -178)">
          <path d="M60 400c8-78 64-122 140-122s132 44 140 122Z" fill="url(#sfg-shirt)"/>
          <path d="M170 280h60l-30 40Z" fill="#F6B51E"/>
          <rect x="176" y="232" width="48" height="52" rx="18" fill="#E9B98F"/>
        </g>
        <g class="sf-head"><g transform="translate(60 58) scale(.33) translate(-200 -178)">
          <ellipse cx="200" cy="178" rx="70" ry="78" fill="#F2C9A0"/>
          <path d="M128 168c-4-62 34-98 78-98 50 0 78 32 74 94-10-30-30-46-58-50-22 18-60 30-94 54Z" fill="#14161B"/>
          <rect x="150" y="170" width="44" height="30" rx="12" fill="none" stroke="#14161B" stroke-width="7"/>
          <rect x="206" y="170" width="44" height="30" rx="12" fill="none" stroke="#14161B" stroke-width="7"/>
          <path d="M194 182h12" stroke="#14161B" stroke-width="6"/>
          <path d="M182 222c10 9 26 9 36 0" fill="none" stroke="#14161B" stroke-width="6" stroke-linecap="round"/>
        </g></g>
        <g class="sf-arm">
          <rect x="89" y="72" width="15" height="40" rx="7.5" fill="url(#sfg-shirt)"/>
          <rect x="84" y="36" width="9" height="24" rx="4.5" fill="#F2C9A0"/>
          <rect x="84" y="53" width="23" height="22" rx="8" fill="#F2C9A0"/>
          <path class="sf-knuckle" d="M92 59.5 h11 M92 64.5 h11 M92 69.5 h10"/>
        </g>
      </svg>`

  /** Contenido completo de la capa: tick con confeti, título, texto opcional y muñequito. */
  const overlayHTML = (title, text) => `
      <div class="sf-badge">
        ${confettiHTML()}
        <svg viewBox="0 0 52 52" aria-hidden="true"><path class="sf-check" d="M14 27 l8 8 l16 -17"/></svg>
      </div>
      <p class="sf-title">${esc(title)}</p>
      ${text ? `<p class="sf-text">${esc(text)}</p>` : ''}
      ${thumbsUpGuySVG()}`

  /** Crea la capa. Con `announce` la leen los lectores de pantalla; si no, queda oculta para ellos. */
  const createOverlay = ({ title, text, theme, announce }) => {
    const el = document.createElement('div')
    el.className = `sent-fx is-${theme}`
    if (announce) el.setAttribute('role', 'status')
    else el.setAttribute('aria-hidden', 'true')
    el.innerHTML = overlayHTML(title, text)
    return el
  }

  /** Cierra la capa con su animación de salida (solo una vez) al pasar el tiempo o al hacer clic. */
  const closeOnTimeoutOrClick = el => {
    let gone = false
    const close = () => {
      if (gone) return
      gone = true
      el.classList.add('is-out')
      setTimeout(() => el.remove(), EXIT_MS)
    }
    const timer = setTimeout(close, AUTO_CLOSE_MS)
    el.addEventListener('click', () => {
      clearTimeout(timer)
      close()
    })
  }

  /**
   * Muestra la animación encima de `host`.
   * theme: 'dark' (sección Contacto) o 'light' (app Correo del móvil).
   * announce: true si nadie más anuncia el envío a los lectores de pantalla.
   */
  const sentFX = (host, { title = '¡Mensaje enviado!', text = '', theme = 'dark', announce = false } = {}) => {
    host.querySelector('.sent-fx')?.remove()
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
    const el = createOverlay({ title, text, theme, announce })
    host.appendChild(el)
    closeOnTimeoutOrClick(el)
  }

  PF.define('ui', { sentFX })
})()
