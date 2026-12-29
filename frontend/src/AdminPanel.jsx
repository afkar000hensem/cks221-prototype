import { useEffect, useState } from 'react'
import StaffHeader from './StaffHeader.jsx'

async function api(path, method = 'GET', body) {
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionStorage.getItem('token')}`,
    },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Please log in as admin at /login')
  return data
}

const list = (text) => text.split(',').map((x) => x.trim()).filter(Boolean)

// A form that hands its fields to onSave and clears itself when saving works
function Form({ onSave, button, children }) {
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    if (await onSave(Object.fromEntries(new FormData(form)))) form.reset()
  }
  return <form onSubmit={submit}>{children} <button>{button}</button></form>
}

export default function AdminPanel() {
  const [tab, setTab] = useState('Users')
  const [users, setUsers] = useState([])
  const [classes, setClasses] = useState([])
  const [content, setContent] = useState({ activities: [], questions: [] })
  const [role, setRole] = useState('child')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      const [u, c, q] = await Promise.all([api('users'), api('classes'), api('content')])
      setUsers(u); setClasses(c); setContent(q)
    } catch (err) {
      setMessage(err.message)
    }
  }
  useEffect(() => { load() }, [])

  async function run(path, method, body) {
    try {
      await api(path, method, body)
      setMessage('Saved')
      await load()
      return true
    } catch (err) {
      setMessage(err.message)
      return false
    }
  }

  const remove = (path, label) => window.confirm(`Delete ${label}?`) && run(path, 'DELETE')
  const teachers = users.filter((u) => u.role === 'teacher')
  const children = users.filter((u) => u.role === 'child')

  function editUser(u) {
    const name = window.prompt('Name', u.name)
    if (name === null) return
    const password = u.role === 'child' ? '' : window.prompt('New password (leave empty to keep)', '')
    run(`users/${u.id}`, 'PUT', { name, password })
  }

  function editClass(c) {
    const name = window.prompt('Class name', c.name)
    if (name) run(`classes/${c.id}`, 'PUT', { name })
  }

  function editQuestion(q) {
    const prompt = window.prompt('Question', q.prompt)
    if (prompt === null) return
    const options = window.prompt('Options, separated by commas', q.options.join(','))
    if (options === null) return
    const answer = window.prompt('Correct answer', q.answer)
    if (answer === null) return
    run(`content/${q.id}`, 'PUT', { prompt, options: list(options), answer: answer.trim() })
  }

  return (
    <main className="staff">
      <StaffHeader title="Admin panel" />
      {['Users', 'Classes', 'Content'].map((t) => (
        <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setMessage('') }}>{t}</button>
      ))}
      <p role="alert">{message}</p>

      {tab === 'Users' && (
        <div className="card">
          <Form button="Add user" onSave={(f) => run('users', 'POST', { ...f, role, pictures: list(f.pictures || '') })}>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="child">Child</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
            <input name="name" placeholder="Name" required />
            {role === 'child' ? (
              <input name="pictures" placeholder="cat,sun,ball" required />
            ) : (
              <>
                <input name="username" placeholder="Username" required />
                <input name="password" type="password" placeholder="Password (8+)" required />
              </>
            )}
          </Form>
          <ul>
            {users.map((u) => (
              <li key={u.id}>
                {u.name} ({u.role}) <button onClick={() => editUser(u)}>Edit</button>
                <button onClick={() => remove(`users/${u.id}`, u.name)}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'Classes' && (
        <div className="card">
          <Form button="Add class" onSave={(f) => run('classes', 'POST', f)}>
            <input name="name" placeholder="Class name" required />
            <select name="teacherId" required>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Form>
          {classes.map((c) => (
            <section key={c.id}>
              <h2>{c.name} ({c.teacher})</h2>
              <button onClick={() => editClass(c)}>Rename</button>
              <button onClick={() => remove(`classes/${c.id}`, c.name)}>Delete class</button>
              <ul>
                {c.students.map((s) => (
                  <li key={s.id}>
                    {s.name} <button onClick={() => remove(`classes/${c.id}/students/${s.id}`, `${s.name} from this class`)}>Remove</button>
                  </li>
                ))}
              </ul>
              <Form button="Add child" onSave={(f) => run(`classes/${c.id}/students`, 'POST', f)}>
                <select name="childId" required>
                  {children.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                </select>
              </Form>
            </section>
          ))}
        </div>
      )}

      {tab === 'Content' && (
        <div className="card">
          <Form button="Add question" onSave={(f) => run('content', 'POST', { ...f, options: list(f.options), answer: f.answer.trim() })}>
            <select name="activityId" required>
              {content.activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
            <select name="language">
              <option value="en">English</option>
              <option value="ms">Bahasa Melayu</option>
            </select>
            <input name="prompt" placeholder="Question" required />
            <input name="options" placeholder="Options: b,d" required />
            <input name="answer" placeholder="Correct answer" required />
            <input name="errorType" placeholder="Error type" />
          </Form>
          <ul>
            {content.questions.map((q) => (
              <li key={q.id}>
                [{q.activity}, {q.language}] {q.prompt} <button onClick={() => editQuestion(q)}>Edit</button>
                <button onClick={() => remove(`content/${q.id}`, q.prompt)}>Delete</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  )
}