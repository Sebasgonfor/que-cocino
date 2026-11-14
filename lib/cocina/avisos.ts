// Beep and vibration for a finished timer. Both are best effort: unsupported browsers do nothing.
let contexto: AudioContext | null = null

type ConWebkit = typeof globalThis & { webkitAudioContext?: typeof AudioContext }

// Call from a user gesture (starting a timer): browsers keep audio suspended until then.
export function prepararAudio() {
  try {
    const Contexto = window.AudioContext ?? (window as ConWebkit).webkitAudioContext
    if (!Contexto) return
    contexto ??= new Contexto()
    if (contexto.state === 'suspended') void contexto.resume()
  } catch {
    contexto = null
  }
}

export function avisarFin() {
  try {
    navigator.vibrate?.([300, 120, 300, 120, 300])
  } catch {}
  const ctx = contexto
  if (!ctx) return
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator()
    const ganancia = ctx.createGain()
    const t = ctx.currentTime + i * 0.35
    osc.frequency.value = 880
    ganancia.gain.setValueAtTime(0.0001, t)
    ganancia.gain.exponentialRampToValueAtTime(0.25, t + 0.02)
    ganancia.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    osc.connect(ganancia).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.28)
  }
}
