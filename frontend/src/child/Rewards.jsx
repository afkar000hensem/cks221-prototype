import { useEffect, useState } from "react";
import { useLanguage } from "./lang.jsx";
import { getResults } from "../progress/resultStore.js";

// ActivityRunner saves every result under this ID for now
const SAVED_CHILD = "c1";

// Add a new badge here; the page does not need to change
const BADGES = [
  { id: "first", icon: "🌱", need: 1 },
  { id: "bright", icon: "🌟", need: 5 },
  { id: "champion", icon: "🏆", need: 20 },
];

export default function Rewards({ onBack }) {
  const [stars, setStars] = useState(null);
  const [failed, setFailed] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    getResults()
      .then((rows) =>
        setStars(rows.filter((r) => r.child === SAVED_CHILD).reduce((sum, r) => sum + r.stars, 0))
      )
      .catch(() => setFailed(true));
  }, []);

  return (
    <main className="screen">
      <header className="topbar">
        <h1>{t.rewards}</h1>
        <button onClick={onBack}>⬅ {t.back}</button>
      </header>

      {failed && <p role="status">🙂 {t.retry}</p>}

      {stars !== null && (
        <>
          <p role="status">⭐ {t.myStars(stars)}</p>
          <ul className="tiles" style={{ padding: 0, listStyle: "none" }}>
            {BADGES.map((b) => {
              const won = stars >= b.need;
              return (
                <li key={b.id} className="tile" style={{ background: won ? "var(--reward)" : "var(--card)", border: "3px solid", borderRadius: 16, padding: "1rem" }}>
                  <span aria-hidden="true">{won ? b.icon : "🔒"}</span>
                  <div>
                    {t[b.id]}
                    <br />
                    {won ? `✅ ${t.earnedBadge}` : t.needMore(b.need - stars)}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </main>
  );
}
