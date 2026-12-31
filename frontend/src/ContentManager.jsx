import { useEffect, useState } from 'react'
import { useLanguage } from './child/lang.jsx'

async function api(path, method = 'GET', body) {
  const res = await fetch(`/api/${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${sessionStorage.getItem('token')}`,
    },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'offline')
  return data
}

const list = (text) => text.split(',').map((x) => x.trim()).filter(Boolean)

// Question management, shared by the admin panel and the teacher dashboard
export default function ContentManager() {
  const [content, setContent] = useState({ activities: [], questions: [] })
  const [message, setMessage] = useState('')
  const { t } = useLanguage()

  const load = () => api('content').then(setContent).catch((e) => setMessage(e.message))
  useEffect(() => { load() }, [])

  async function run(path, method, body) {
    try {
      await api(path, method, body)
      setMessage('saved')
      await load()
      return true
    } catch (e) {
      setMessage(e.message)
      return false
    }
  }

  async function add(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form))
    if (await run('content', 'POST', { ...f, options: list(f.options), answer: f.answer.trim() })) form.reset()
  }

  function edit(q) {
    const prompt = window.prompt(t.question, q.prompt)
    if (prompt === null) return
    const options = window.prompt(t.editOptions, q.options.join(','))
    if (options === null) return
    const answer = window.prompt(t.answer, q.answer)
    if (answer === null) return
    run(`content/${q.id}`, 'PUT', { prompt, options: list(options), answer: answer.trim() })
  }

  return (
    <div className="card">
      <p role="alert">{t[message] ?? message}</p>
      <form onSubmit={add}>
        <select name="activityId" required>
          {content.activities.map((a) => <option key={a.id} value={a.id}>{t[a.title] ?? a.title}</option>)}
        </select>
        <input name="prompt" placeholder={t.question} required />
        <input name="options" placeholder={t.options} required />
        <input name="answer" placeholder={t.answer} required />
        <input name="errorType" placeholder={t.errorType} />
        <input name="speak" placeholder={t.speakText} />
        <input name="passage" placeholder={t.story} />
        <button>{t.addQuestion}</button>
      </form>
      <ul>
        {content.questions.map((q) => (
          <li key={q.id}>
            [{t[q.activity] ?? q.activity}] {q.prompt}{' '}
            <button onClick={() => edit(q)}>{t.edit}</button>
            <button onClick={() => window.confirm(t.confirmDelete(q.prompt)) && run(`content/${q.id}`, 'DELETE')}>{t.delete}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
