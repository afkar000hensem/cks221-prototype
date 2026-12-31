import { useEffect, useState } from 'react'
import ActivityRunner from './ActivityRunner.jsx'
import { makeActivity } from './Activity.js'
import { getActivity } from './ActivityRegistry.js'

// Gets the questions from the database. Offline, it uses the last copy saved on
// this device, or else the built-in questions
async function loadActivity(id) {
  const builtIn = getActivity(id)
  const key = `questions:${id}`
  let questions = null

  try {
    const res = await fetch(`/api/activities/${id}`, { signal: AbortSignal.timeout(3000) })
    if (res.ok) {
      questions = await res.json()
      localStorage.setItem(key, JSON.stringify(questions))
    }
  } catch {
    // No connection: fall through to the saved copy
  }

  try {
    questions = questions ?? JSON.parse(localStorage.getItem(key))
    return makeActivity({ id, title: builtIn.title, questions })
  } catch {
    return builtIn
  }
}

export default function ActivityLoader({ id, onBack }) {
  const [activity, setActivity] = useState(null)

  useEffect(() => {
    let open = true
    loadActivity(id).then((a) => { if (open) setActivity(a) })
    return () => { open = false }
  }, [id])

  if (!activity) return <main className="screen" aria-busy="true">⏳</main>
  return <ActivityRunner activity={activity} onBack={onBack} />
}