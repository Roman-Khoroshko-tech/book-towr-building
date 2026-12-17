// Усі звуки синтезуються локально. Контекст створюємо під час жесту гравця.
export function createAudio() {
  let context, output
  let enabled = true

  function unlock() {
    if (!enabled || !window.AudioContext) return
    try {
      if (!context) {
        context = new AudioContext()
        output = context.createGain()
        output.gain.value = .6
        output.connect(context.destination)
      }
      if (context.state !== 'running') context.resume().catch(() => {})
    } catch {
      // Якщо браузер заборонив аудіо, гра продовжується без нього.
    }
  }

  function setEnabled(value) {
    enabled = value
    if (output) output.gain.value = enabled ? .6 : 0
  }

  function tone(hz, endHz, duration, level, delay = 0, wave = 'sine') {
    const start = context.currentTime + delay
    const osc = context.createOscillator()
    const amp = context.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(endHz, start + duration)
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(level, start + .006)
    amp.gain.exponentialRampToValueAtTime(.0001, start + duration)
    osc.connect(amp).connect(output)
    osc.start(start)
    osc.stop(start + duration)
  }

  function chime(notes) {
    notes.forEach((hz, i) => {
      tone(hz, hz, .58, .21, i * .095)
      tone(hz * 2.01, hz * 2, .21, .07, i * .095)
    })
  }

  function play(type) {
    if (!enabled || !context || context.state !== 'running') return
    switch (type) {
      case 'drop':
        tone(870, 240, .115, .19, 0, 'triangle')
        tone(510, 430, .15, .12, .021)
        break
      case 'land':
      case 'perfect':
        tone(155, 62, .21, .55)
        tone(340, 160, .063, .22, 0, 'triangle')
        if (type === 'perfect') chime([659, 988, 1319])
        break
      case 'slip':
      case 'miss':
        if (type === 'slip') tone(205, 128, .09, .22, 0, 'triangle')
        tone(470, 83, .53, .29)
        tone(702, 124, .52, .12, .02)
        break
      case 'collapse':
        tone(195, 43, .7, .32, 0, 'triangle')
        for (const delay of [.36, .54, .67, .77]) {
          tone(172 - delay * 90, 39, .28, .48, delay)
        }
        break
      case 'over':
        chime([392, 330, 262])
        break
      case 'unlock':
        chime([523, 659, 784, 1047, 1319])
        break
    }
  }

  return { unlock, play, setEnabled }
}
