import { useState } from 'react'
import './staff.css'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) return setMessage(data.error)
      sessionStorage.setItem('token', data.token)
      sessionStorage.setItem('name', data.name)
      sessionStorage.setItem('role', data.role)
      window.location.assign(data.role === 'admin' ? '/admin' : '/#teacher')
    } catch {
      setMessage('Cannot reach the server')
    }
  }

  return (
    <main className="staff staff-login">
      <a className="button" href="/">← Go back</a>
      <form className="card" onSubmit={handleSubmit}>
        <h2>Teacher / Admin Login</h2>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button>Log in</button>
        <p role="alert">{message}</p>
      </form>
    </main>
  )
}