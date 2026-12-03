/* =====================================================================
   MÓVIL · APP "TERMINAL" — una consola interactiva con mi stack
   Al abrirse escribe sola unos comandos letra a letra; luego se pueden
   escribir otros o tocar los botones de abajo.
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom
  const { hostname, stripAccents } = PF.core.format

  const INTRO_COMMANDS = ['whoami', 'stack', 'status']
  const CHIPS = ['help', 'stack', 'proyectos', 'contacto', 'clear']
  // Ritmo de la escritura automática (ms)
  const TYPE = { start: 450, perChar: 55, beforeOutput: 200 }
  const HIRE_REDIRECT_MS = 1200

  /** Nombre de usuario de la consola: el nombre sin tildes y en minúsculas ('jesus'). */
  const userName = () => stripAccents(PF.data.profile.firstName).toLowerCase()

  const promptHTML = user => `<span class="t-user">${esc(user)}@portfolio</span>:<span class="t-path">~</span>$ `

  /* ---------- Comandos: cada uno devuelve las líneas (HTML) que imprime ---------- */
  const createCommands = phone => {
    const D = PF.data
    const P = D.profile
    return {
      help: () => [
        'Comandos disponibles:',
        '  <b>whoami</b>     quién soy',
        '  <b>stack</b>      mis tecnologías',
        '  <b>proyectos</b>  lo que he construido',
        '  <b>contacto</b>   cómo hablar conmigo',
        '  <b>clear</b>      limpiar la pantalla'
      ],
      whoami: () => [`<b>${esc(P.name)}</b> — ${esc(P.role)}`, `📍 ${esc(P.location)}`],
      stack: () =>
        D.stack.map(l => `<span class="t-line" style="--c:${l.color}">[${esc(l.short)} ${esc(l.name)}]</span> ${l.items.map(it => esc(it.name)).join(' · ')}`),
      proyectos: () =>
        D.projects.map(
          p => `<span class="t-ok">▸</span> <b>${esc(p.name)}</b> <span class="t-dim">${esc(p.url ? hostname(p.url) : p.kind)}${p.example ? ' (ejemplo)' : ''}</span>`
        ),
      contacto: () => [
        `✉  ${esc(P.email)}`,
        ...D.socials.map(s => `↗  ${esc(s.label)}: ${esc(s.href.replace(/^https?:\/\//, ''))}`),
        `<span class="t-ok">✔</span> ${esc(P.availability)}`
      ],
      status: () => [`<span class="t-ok">✔</span> ${esc(P.lookingFor)}`],
      // Easter egg: cierra la terminal y lleva a Contacto
      'sudo contratar': () => {
        setTimeout(() => {
          phone.closeApp()
          PF.ui.scroll.scrollToSection('#contacto')
        }, HIRE_REDIRECT_MS)
        return ['<span class="t-ok">✔ Excelente decisión.</span> Abriendo contacto…']
      }
    }
  }

  const render = () => `
      <div class="term-bar">
        <button class="app-bar-btn" type="button" data-nav="back" aria-label="Cerrar terminal">${PF.ui.icons.arrowLeft}</button>
        <span>${esc(userName())}@portfolio: ~</span>
      </div>
      <div class="term-out" aria-live="polite"></div>
      <form class="term-in" autocomplete="off">
        <span class="term-prompt">$</span>
        <input type="text" aria-label="Escribe un comando" spellcheck="false" autocapitalize="off" placeholder="escribe help">
      </form>
      <div class="term-chips">${CHIPS.map(c => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>`

  const setup = (app, el, phone) => {
    const out = $('.term-out', el)
    const input = $('input', el)
    const prompt = promptHTML(userName())
    const commands = createCommands(phone)
    const pause = ms => new Promise(resolve => setTimeout(resolve, ms))

    /** Añade líneas a la salida y baja hasta el final. */
    const print = lines => {
      lines.forEach(line => out.insertAdjacentHTML('beforeend', `<div>${line}</div>`))
      out.scrollTop = out.scrollHeight
    }

    /** Ejecuta lo que se ha escrito. */
    const run = raw => {
      const cmd = raw.trim().toLowerCase()
      out.insertAdjacentHTML('beforeend', `<div>${prompt}${esc(raw)}</div>`)
      if (!cmd) return
      if (cmd === 'clear') {
        out.innerHTML = ''
        return
      }
      const command = commands[cmd]
      print(command ? command() : [`<span class="t-err">comando no encontrado: ${esc(cmd)}</span> · prueba <b>help</b>`])
    }

    /* ---------- Escritura automática de los primeros comandos ---------- */
    // Si la terminal se cierra a medias, la escritura se detiene
    let alive = true
    el.addEventListener('app:close', () => (alive = false))

    /** Escribe `cmd` letra a letra y luego imprime su resultado. */
    const typeCommand = async cmd => {
      const line = document.createElement('div')
      line.innerHTML = prompt
      const typed = document.createElement('span')
      line.appendChild(typed)
      out.appendChild(line)
      for (const ch of cmd) {
        if (!alive) return
        typed.textContent += ch
        if (!phone.reduced) await pause(TYPE.perChar)
      }
      if (!phone.reduced) await pause(TYPE.beforeOutput)
      print(commands[cmd]())
    }

    const playIntro = async () => {
      if (!phone.reduced) await pause(TYPE.start)
      for (const cmd of INTRO_COMMANDS) {
        if (!alive) return
        await typeCommand(cmd)
      }
      if (alive) print(['', 'Escribe <b>help</b> o toca un comando 👇'])
    }
    playIntro()

    /* ---------- Entrada ---------- */
    $('.term-in', el).addEventListener('submit', e => {
      e.preventDefault()
      run(input.value)
      input.value = ''
    })
    $('.term-chips', el).addEventListener('click', e => {
      const chip = e.target.closest('[data-cmd]')
      if (chip) run(chip.dataset.cmd)
    })
  }

  // Al abrirse, el foco va directamente a la línea de comandos
  PF.define('features.phone.kinds.terminal', { render, setup, focus: '.term-in input' })
})()
