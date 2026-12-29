import { useState } from 'react'
import { isMuted, setMuted } from './sounds.js'

export default function SoundToggle() {
  const [muted, setM] = useState(isMuted())
  const toggle = () => { setMuted(!muted); setM(!muted) }
  return (
    <button
      data-silent="true"
      onClick={toggle}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      style={{ position: 'fixed', bottom: 16, right: 16, minWidth: 64, minHeight: 64, fontSize: 28, zIndex: 10 }}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  )
}