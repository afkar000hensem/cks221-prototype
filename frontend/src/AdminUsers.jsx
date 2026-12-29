import { useEffect, useState } from 'react'

const EMPTY = { role: 'child', name: '', username: '', password: '', pictures: '' }

function api(options = {}) {
  return fetch('/api/admin/users', {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionStorage.getItem('token')}`,
    },
  })
}

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [message, setMessage] = useState('')

  async function load() {
    const res = await api()
    if (!res.ok) return setMessage('Please log in as admin at /login')
    setUsers(await res.json())
  }

  useEffect(() => { load() }, [])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    const pictures = form.pictures.split(',').map((p) => p.trim().toLowerCase())
    const res = await api({ method: 'POST', body: JSON.stringify({ ...form, pictures }) })
    const data = await res.json()
    if (!res.ok) return setMessage(data.error)
    setMessage(`Added ${data.name}`)
    setForm(EMPTY)
    load()
  }

  return (
    <main className="screen">
      <h1>Users</h1>
      <form onSubmit={handleSubmit}>
        <select name="role" value={form.role} onChange={update}>
          <option value="child">Child</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
        <input name="name" placeholder="Name" value={form.name} onChange={update} />
        {form.role === 'child' ? (
          <input name="pictures" placeholder="dog,star,fish" value={form.pictures} onChange={update} />
        ) : (
          <>
            <input name="username" placeholder="Username" value={form.username} onChange={update} />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={update} />
          </>
        )}
        <button type="submit">Add user</button>
      </form>
      <p role="alert">{message}</p>
      <ul>
        {users.map((u) => <li key={u.id}>{u.name} ({u.role})</li>)}
      </ul>
    </main>
  )
}