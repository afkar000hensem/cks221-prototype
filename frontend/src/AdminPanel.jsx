import { useEffect, useState } from 'react'
import StaffHeader from './StaffHeader.jsx'
import { useLanguage } from './child/lang.jsx'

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
  if (!res.ok) throw new Error(data.error || 'adminLogin')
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
  const { t } = useLanguage()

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
      setMessage('saved')
      await load()
      return true
    } catch (err) {
      setMessage(err.message)
      return false
    }
  }

  const remove = (path, label) => window.confirm(t.confirmDelete(label)) && run(path, 'DELETE')
  const teachers = users.filter((u) => u.role === 'teacher')
  const children = users.filter((u) => u.role === 'child')

  function editUser(u) {
    const name = window.prompt(t.name, u.name)
    if (name === null) return
    const password = u.role === 'child' ? '' : window.prompt(t.newPassword, '')
    run(`users/${u.id}`, 'PUT', { name, password })
  }

  function editClass(c) {
    const name = window.prompt(t.className, c.name)
    if (name) run(`classes/${c.id}`, 'PUT', { name })
  }

  function editQuestion(q) {
    const prompt = window.prompt(t.question, q.prompt)
    if (prompt === null) return
    const options = window.prompt(t.editOptions, q.options.join(','))
    if (options === null) return
    const answer = window.prompt(t.answer, q.answer)
    if (answer === null) return
    run(`content/${q.id}`, 'PUT', { prompt, options: list(options), answer: answer.trim() })
  }

  return (
    <main className="staff">
      <StaffHeader />
      {['Users', 'Classes', 'Content'].map((x) => (
        <button key={x} aria-pressed={tab === x} onClick={() => { setTab(x); setMessage('') }}>{t[x.toLowerCase()]}</button>
      ))}
      <p role="alert">{t[message] ?? message}</p>

      {tab === 'Users' && (
        <div className="card">
          <Form button={t.addUser} onSave={(f) => run('users', 'POST', { ...f, role, pictures: list(f.pictures || '') })}>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="child">{t.child}</option>
              <option value="teacher">{t.teacher}</option>
              <option value="admin">{t.admin}</option>
            </select>
            <input name="name" placeholder={t.name} required />
            {role === 'child' ? (
              <input name="pictures" placeholder="cat,sun,ball" required />
            ) : (
              <>
                <input name="username" placeholder={t.username} required />
                <input name="password" type="password" placeholder={t.passwordHint} required />
              </>
            )}
          </Form>
          <ul>
            {users.map((u) => (
              <li key={u.id}>
                {u.name} ({t[u.role]}) <button onClick={() => editUser(u)}>{t.edit}</button>
                <button onClick={() => remove(`users/${u.id}`, u.name)}>{t.delete}</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'Classes' && (
        <div className="card">
          <Form button={t.addClass} onSave={(f) => run('classes', 'POST', f)}>
            <input name="name" placeholder={t.className} required />
            <select name="teacherId" required>
              {teachers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </Form>
          {classes.map((c) => (
            <section key={c.id}>
              <h2>{c.name} ({c.teacher})</h2>
              <button onClick={() => editClass(c)}>{t.rename}</button>
              <button onClick={() => remove(`classes/${c.id}`, c.name)}>{t.deleteClass}</button>
              <ul>
                {c.students.map((s) => (
                  <li key={s.id}>
                    {s.name} <button onClick={() => remove(`classes/${c.id}/students/${s.id}`, t.fromClass(s.name))}>{t.remove}</button>
                  </li>
                ))}
              </ul>
              <Form button={t.addChild} onSave={(f) => run(`classes/${c.id}/students`, 'POST', f)}>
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
          <Form button={t.addQuestion} onSave={(f) => run('content', 'POST', { ...f, options: list(f.options), answer: f.answer.trim() })}>
            <select name="activityId" required>
              {content.activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
            <select name="language">
              <option value="en">English</option>
              <option value="ms">Bahasa Melayu</option>
            </select>
            <input name="prompt" placeholder={t.question} required />
            <input name="options" placeholder={t.options} required />
            <input name="answer" placeholder={t.answer} required />
            <input name="errorType" placeholder={t.errorType} />
          </Form>
          <ul>
            {content.questions.map((q) => (
              <li key={q.id}>
                [{q.activity}, {q.language}] {q.prompt} <button onClick={() => editQuestion(q)}>{t.edit}</button>
                <button onClick={() => remove(`content/${q.id}`, q.prompt)}>{t.delete}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  )
}
