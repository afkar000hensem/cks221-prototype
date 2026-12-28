import { useState } from 'react'
import { saveResultToIndexedDB } from '../progress/resultStore.js'
import { saveResult } from '../sync/queue.js'

function listen(text) {
    if (!('speechSynthesis' in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'en-US';
    voice.rate = 0.85;

    window.speechSynthesis.speak(voice);
}

const CHILD = 'c1' // Aina, until there is a login

export default function ActivityRunner({ activity, onBack }) {
  const [session] = useState(() => activity.start())
  const [i, setI] = useState(0)
  const [results, setResults] = useState([])

  const answer = chosen => {
    const q = session.questions[i]

    const result = activity.complete(q, chosen)

    saveResultToIndexedDB(result, CHILD).then(saveResult).catch(console.error)
    setResults(prev => [...prev, result])

    setI(prev => prev + 1)
  }

  const totalStars = results.reduce((total, result) => total + result.stars, 0)

  if (i >= session.questions.length) {
    return (
      <main className="screen activity-screen">
        <header className="activity-header">
          <h1>{activity.title}</h1>
        </header>
        <section className="activity-result" aria-live="polite">
          <h2>Well done!</h2>
          <p>
            You earned {totalStars}{' '}
            {totalStars === 1 ? 'star' : 'stars'}
            {' '}out of {results.length}.
          </p>
        </section>
        <button onClick={onBack}>Back to activities</button>
      </main>
    )
  }

  const q = session.questions[i]

  return (
    <main className="screen activity-screen">
      <header className="activity-header">
        <button onClick={onBack}>Back</button>
        <div>
          <h1>{activity.title}</h1>
          <p className="activity-progress">
            Question {i + 1} of {session.questions.length}
          </p>
        </div>
      </header>
      <section className="activity-content" aria-labelledby="activity-prompt">
        {q.passage && (
          <div className="activity-passage">
            <p>{q.passage}</p>
            <button className="activity-audio" onClick={() => listen(q.passage)}>
              🔊 Listen to story
            </button>
          </div>
        )}

        <h2 id="activity-prompt">{q.prompt}</h2>
        {q.speak && (
          <button className="activity-audio" onClick={() => listen(q.speak)}>
            🔊 Listen
          </button>
        )}

        <div className="activity-options">
          {q.options.map(o => (
            <button
              className="activity-option"
              key={o}
              onClick={() => answer(o)}
            >
              {o}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}