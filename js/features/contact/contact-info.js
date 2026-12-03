/* =====================================================================
   CONTACTO · DATOS DE CONTACTO
   Enlace al email, botón de copiar, redes sociales y la frase que rota en el título.
   ===================================================================== */
;(function () {
  const { $, esc } = PF.core.dom

  const COPIED_MS = 2200

  /* ---------- Botón «Copiar» ---------- */
  /** Cambia el texto y el icono del botón: «Copiado» con check, o vuelta a «Copiar». */
  const setCopyButtonState = (button, copied) => {
    const I = PF.ui.icons
    button.classList.toggle('is-done', copied)
    $('.copy-label', button).textContent = copied ? 'Copiado' : 'Copiar'
    button.querySelector('[data-icon]').innerHTML = copied ? I.check : I.copy
  }

  const setupCopyButton = email => {
    const button = $('#copy-mail')
    button.addEventListener('click', async () => {
      const ok = await PF.services.clipboard.copy(email)
      if (!ok) return
      setCopyButtonState(button, true)
      PF.ui.toast('Email copiado al portapapeles')
      setTimeout(() => setCopyButtonState(button, false), COPIED_MS)
    })
  }

  /* ---------- Redes ---------- */
  const socialsHTML = (socials, email) => {
    const I = PF.ui.icons
    return [
      ...socials.map(
        s => `<li><a class="social" href="${esc(s.href)}" target="_blank" rel="noopener">${I[s.id] || I.link}${esc(s.label)}</a></li>`
      ),
      `<li><a class="social" href="mailto:${esc(email)}">${I.mail}Email</a></li>`
    ].join('')
  }

  /* ---------- Frase del título ---------- */
  const startTitlePhrase = phrases => {
    // Los lectores de pantalla leen siempre la primera frase (la animada está oculta para ellos)
    $('#contact-phrase-sr').textContent = phrases[0]
    PF.ui.wordRotator($('#contact-phrase'), phrases, { every: 3000, first: 3000 })
  }

  const init = () => {
    const D = PF.data
    const email = D.profile.email
    $('#mail-link').href = `mailto:${email}`
    setupCopyButton(email)
    $('#socials').innerHTML = socialsHTML(D.socials, email)
    startTitlePhrase(D.contactPhrases)
  }

  PF.define('features.contactInfo', { init })
})()
