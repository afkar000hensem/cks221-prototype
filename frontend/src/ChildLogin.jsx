import { useState } from 'react'

const CHILD_ID = '1e8bd501-97cb-4ef6-8c80-0fd0b83009f5'
const PICTURES = { cat: '🐱', dog: '🐶', sun: '☀️', ball: '⚽', fish: '🐟', star: '⭐' }

export default function ChildLogin({ onLogin }) {
  const [picked, setPicked] = useState([])
  const [message, setMessage] = useState('')

  async function choose(name) {
    const next = [...picked, name]
    setPicked(next)
    setMessage('')
    if (next.length < 3) return

    try {
      const res = await fetch('/api/auth/picture-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId: CHILD_ID, pictures: next }),
      })
      const data = await res.json()
      if (res.ok) {
        sessionStorage.setItem('token', data.token)
        return onLogin(data)
      }
      setMessage(data.error)
    } catch {
      setMessage('Cannot reach the server')
    }
    setPicked([])
  }

  return (
    <main className="screen" style={{ textAlign: 'center' }}>
      <h1>Tap your 3 pictures</h1>
      {Object.entries(PICTURES).map(([name, icon]) => (
        <button key={name} aria-label={name} onClick={() => choose(name)} style={{ fontSize: 48, margin: 8 }}>
          {icon}
        </button>
      ))}
      <p>{picked.map((name) => PICTURES[name]).join(' ')}</p>
      <p role="alert">{message}</p>
    </main>
  )
}