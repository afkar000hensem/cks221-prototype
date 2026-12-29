let ctx
let muted = localStorage.getItem('muted') === '1'

const MASTER = 2.5   // raise for louder, lower for quieter

function audio() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

let out

function output() {
  const c = audio()
  if (!out) {
    out = c.createDynamicsCompressor()
    out.connect(c.destination)
  }
  return out
}

function tone(freq, { start = 0, dur = 0.12, type = 'triangle', vol = 0.3, slideTo } = {}) {
  const c = audio()
  const t = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
  g.gain.setValueAtTime(Math.min(vol * MASTER, 1), t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(output())
  o.start(t)
  o.stop(t + dur)
}

const SOUNDS = {
  pop: () => tone(500, { slideTo: 900, dur: 0.08, vol: 0.4 }),
  tick: () => tone(900, { dur: 0.04, vol: 0.15 }),
  correct: () => {
    tone(523, { dur: 0.1, vol: 0.4 })
    tone(659, { start: 0.08, dur: 0.1, vol: 0.4 })
    tone(784, { start: 0.16, dur: 0.2, vol: 0.4 })
  },
  wrong: () => tone(300, { slideTo: 220, dur: 0.2, vol: 0.35 })
}

export function playSound(name) {
  if (muted) return
  try { SOUNDS[name]?.() } catch { /* audio not available: ignore */ }
}
export const isMuted = () => muted
export function setMuted(m) {
  muted = m
  localStorage.setItem('muted', m ? '1' : '0')
}

export function installEffects() {
  // press down = instant sound, and wakes the audio engine early
  document.addEventListener('pointerdown', e => {
    audio()
    const b = e.target.closest('button')
    if (b && !b.dataset.silent) playSound('pop')
  })
  // keyboard (Enter or Space) has no pointerdown, e.detail is 0 for those clicks
  document.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (e.detail === 0 && b && !b.dataset.silent) playSound('pop')
  })
  document.addEventListener('mouseover', e => {
    const b = e.target.closest('button')
    if (b && !b.contains(e.relatedTarget) && !b.dataset.silent) playSound('tick')
  })
}