import { useState } from 'react'
import { useLanguage } from '../child/lang.jsx'
import { MS } from '../child/questions.ms.js'
import { playSound } from '../effects/sounds.js'
import { saveResult } from '../sync/queue'
import { saveResultToIndexedDB } from '../progress/resultStore.js'

function listen(text, lang = 'en-US') {
    if (!('speechSynthesis' in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = lang;
    voice.rate = 0.85;
    voice.volume = 0.6;

    window.speechSynthesis.speak(voice);
}

const DASHBOARD_CHILD = 'c1' // Aina, until the dashboard uses the logged-in child

// Brief green or red tint over the whole screen. It does not block taps.
function flash(correct) {
    const tint = document.createElement('div')
    tint.style.cssText = `position:fixed;inset:0;z-index:9999;pointer-events:none;background:${correct ? '#22c55e' : '#ef4444'}`
    document.body.append(tint)
    tint.animate([{ opacity: 0.45 }, { opacity: 0 }], 400).onfinish = () => tint.remove()
}

export default function ActivityRunner({ activity, onBack }) {
  const [session] = useState(() => activity.start())
  const [i, setI] = useState(0)
  const [results, setResults] = useState([])
  const { t, toggle, button } = useLanguage()
  const title = t[activity.id] ?? activity.title
  const ms = t.speech === 'ms-MY'
  const show = text => (ms && MS[text]) || text
  const say = text => listen(show(text), ms && MS[text] ? 'ms-MY' : 'en-US')

  const answer = chosen => {
    const q = session.questions[i]
    const r = activity.complete(q, chosen)

    playSound(r.stars ? 'correct' : 'wrong')
    flash(r.stars)

    // Local copy for the teacher dashboard
    saveResultToIndexedDB({ ...r, owner: localStorage.getItem('childId') }, DASHBOARD_CHILD).catch(console.error)

    const next = [...results, { prompt: q.prompt, chosen, ...r }]

    setResults(next)
    setI(i + 1)

    if (next.length === session.questions.length) {
      saveResult({
        id: crypto.randomUUID(),
        activity: activity.id,
        time: new Date().toISOString(),
        answers: next.map(({ prompt, chosen }) => ({ prompt, chosen })),
      })
    }
  }

  const totalStars = results.reduce((total, result) => total + result.stars, 0)

  if (i >= session.questions.length) {
    return (
      <main className="screen activity-screen">
        <header className="activity-header">
          <h1>{title}</h1>
        </header>
        <section className="activity-result" aria-live="polite">
          <h2>{t.wellDone}</h2>
          <p>{t.earned(totalStars, results.length)}</p>
        </section>
        <button onClick={onBack}>{t.backActivities}</button>
      </main>
    )
  }

  const q = session.questions[i]

  return (
    <main className="screen activity-screen">
      <header className="activity-header">
        <button onClick={onBack}>{t.back}</button>
        <button onClick={toggle}>🌐 {button}</button>
        <div>
          <h1>{title}</h1>
          <p className="activity-progress">
            {t.questionOf(i + 1, session.questions.length)}
          </p>
        </div>
      </header>
      <section className="activity-content" aria-labelledby="activity-prompt">
        {q.passage && (
          <div className="activity-passage">
            <p>{show(q.passage)}</p>
            <button className="activity-audio" onClick={() => say(q.passage)}>
              🔊 {t.listenStory}
            </button>
          </div>
        )}

        <h2 id="activity-prompt">{show(q.prompt)}</h2>
        {q.speak && (
          <button className="activity-audio" onClick={() => say(q.speak)}>
            🔊 {t.listen}
          </button>
        )}

        <div className="activity-options">
          {q.options.map(o => (
            <button
              className="activity-option"
              data-silent="true"
              key={o}
              onClick={() => answer(o)}
            >
              {show(o)}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}