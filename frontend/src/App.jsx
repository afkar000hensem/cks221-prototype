import React, { useState } from 'react';
import { listActivities } from './activities/ActivityRegistry.js';

const CHILD = 'sample-child';

export default function App() {

    const [session, setSession] = useState(null);
    const [i, setI] = useState(0);
    const [results, setResults] = useState([]);

    const begin = a => {
        setSession({ ...a.start(), api: a });
        setI(0);
        setResults([]);
    };

    const answer = chosen => {
        const q = session.questions[i];

        setResults([
            ...results,
            {
                child: CHILD,
                ...session.api.complete(q, chosen)
            }
        ]);

        setI(i + 1);
    };

    if (!session) {
        return (
            <div style={{ textAlign: 'center', fontSize: 28 }}>
                <h1>Choose an activity</h1>

                {listActivities().map(a => (
                    <button
                        key={a.id}
                        style={{
                            fontSize: 28,
                            margin: 8,
                            padding: 24
                        }}
                        onClick={() => begin(a)}
                    >
                        {a.title}
                    </button>
                ))}
            </div>
        );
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
                    onClick={() => setSession(null)}
                >
                    Back
                </button>
            </div>
        );
    }

    const q = session.questions[i];

    return (
        <div style={{ textAlign: 'center', fontSize: 28 }}>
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
    );
}