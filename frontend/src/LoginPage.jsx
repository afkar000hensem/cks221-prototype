import { useState } from 'react'
import { useLanguage } from './child/lang.jsx'
import { useLockout } from './useLockout.js'
import './staff.css'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const { t, toggle, button } = useLanguage()
  const { locked, text, lock } = useLockout()

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (res.status === 429) return lock(res)
      const data = await res.json()
      if (!res.ok) return setMessage(data.error)
      sessionStorage.setItem('token', data.token)
      sessionStorage.setItem('name', data.name)
      sessionStorage.setItem('role', data.role)
      window.location.assign(data.role === 'admin' ? '/admin' : '/#teacher')
    } catch {
      setMessage('offline')
    }
  }

  return (
    <main className="staff staff-login">
      <a className="button" href="/">← {t.goBack}</a>
      <button onClick={toggle}>🌐 {button}</button>
      <form className="card" onSubmit={handleSubmit}>
        <h2>{t.loginTitle}</h2>
        <label>
          {t.username}
          <input value={username} onChange={(e) => setUsername(e.target.value)} required />
        </label>
        <label>
          {t.password}
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button disabled={locked}>{t.login}</button>
        <p role="alert">{locked ? text : t[message] ?? message}</p>
      </form>
    </main>
  )
}