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

  if (i >= session.questions.length) {
    return (
      <div style={{ textAlign: 'center', fontSize: 24 }}>
        <h1>
          Stars: {results.reduce((s, r) => s + r.stars, 0)}
          {' / '}
          {results.length}
        </h1>

        <pre style={{ textAlign: 'left', fontSize: 14 }}>
          {JSON.stringify(results, null, 2)}
        </pre>

        <button
          style={{ fontSize: 24 }}
          onClick={onBack}
        >
          Back
        </button>
      </div>
    )
  }

  const q = session.questions[i]

  return (
    <div style={{ textAlign: 'center', fontSize: 28 }}>

      {q.passage && (
        <div>
          <p>{q.passage}</p>

          <button onClick={() => listen(q.passage)}>
            🔊 Listen
          </button>
        </div>
      )}

      <h2>{q.prompt}</h2>

      {q.options.map(o => (
        <button
          key={o}
          style={{
            fontSize: 40,
            margin: 12,
            padding: 28
          }}
          onClick={() => answer(o)}
        >
          {o}
        </button>
      ))}

    </div>
  )
}