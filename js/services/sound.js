/* =====================================================================
   SERVICIO · SONIDO DE "ENVIADO"
   Se genera con Web Audio (un «fush» de aire y un ding-ding), así que no hay
   archivos de audio. El navegador solo deja sonar audio tras un gesto del usuario:
   llama a unlock() en el propio clic de enviar, antes de esperar la respuesta,
   y luego a playSent().
   ===================================================================== */
;(function () {
  const MASTER_VOLUME = 0.22
  const WHOOSH_LENGTH = 0.32
  // Ding-ding: dos notas que suben (La5 → Mi6): [frecuencia, segundos tras el inicio]
  const CHIME_NOTES = [
    [880, 0.26],
    [1318.5, 0.4]
  ]

  let audio

  /** Crea (o reanuda) el contexto de audio. Debe llamarse dentro de un gesto del usuario. */
  const unlock = () => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)()
      if (audio.state === 'suspended') audio.resume()
    } catch {
      audio = null
    }
  }

  /** Volumen que sube de golpe a `peak` en `at` y se apaga en `length` segundos. */
  const envelope = (gain, at, peak, length) => {
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  }

  /** Búfer de ruido blanco de `seconds` segundos. */
  const whiteNoise = seconds => {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return buffer
  }

  /** Fush: ruido que sube de tono, como un papel que sale volando. */
  const playWhoosh = (output, t) => {
    const len = WHOOSH_LENGTH
    const noise = audio.createBufferSource()
    noise.buffer = whiteNoise(len)

    const band = audio.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.8
    band.frequency.setValueAtTime(600, t)
    band.frequency.exponentialRampToValueAtTime(5000, t + len)

    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.45, t + 0.1)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len)

    noise.connect(band).connect(gain).connect(output)
    noise.start(t)
    noise.stop(t + len)
  }

  /** Una nota senoidal con su armónico suave (la octava de arriba, más baja de volumen). */
  const playNote = (output, freq, at) => {
    const gain = audio.createGain()
    envelope(gain, at, 0.55, 0.7)
    gain.connect(output)
    ;[
      [freq, 1],
      [freq * 2, 0.18]
    ].forEach(([frequency, volume]) => {
      const osc = audio.createOscillator()
      const level = audio.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      level.gain.value = volume
      osc.connect(level).connect(gain)
      osc.start(at)
      osc.stop(at + 0.75)
    })
  }

  /** Suena el «fush» seguido del ding-ding. */
  const playSent = () => {
    unlock()
    if (!audio) return
    const t = audio.currentTime + 0.02
    const output = audio.createGain()
    output.gain.value = MASTER_VOLUME
    output.connect(audio.destination)

    playWhoosh(output, t)
    CHIME_NOTES.forEach(([freq, delay]) => playNote(output, freq, t + delay))
  }

  PF.define('services.sound', { unlock, playSent })
})()
