let audioContext: AudioContext | null = null

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null
  audioContext ??= new AudioContext()
  return audioContext
}

export function playDropSound(muted: boolean, golden: boolean): void {
  if (muted) return
  const ctx = context()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = golden ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(golden ? 660 : 420, now)
  osc.frequency.exponentialRampToValueAtTime(golden ? 880 : 240, now + 0.12)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.18)
}
