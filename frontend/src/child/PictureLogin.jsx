import { useState } from "react";
import { useLanguage } from "./lang.jsx";

// Dummy data: replace with Person 2's login API later
const PROFILES = [
  { id: "c1", name: "Aina", face: "👧", secret: ["cat", "apple", "car"] },
  { id: "c2", name: "Adam", face: "👦", secret: ["fish", "ball", "cat"] },
];

const PICTURES = [
  { id: "cat", icon: "🐱" },
  { id: "fish", icon: "🐟" },
  { id: "apple", icon: "🍎" },
  { id: "ball", icon: "⚽" },
  { id: "car", icon: "🚗" },
  { id: "star", icon: "⭐" },
];

export default function PictureLogin({ onLogin }) {
  const [child, setChild] = useState(null);
  const [picked, setPicked] = useState([]);
  const [retry, setRetry] = useState(false);
  const { t, toggle, button } = useLanguage();

  function choose(id) {
    const next = [...picked, id];
    setRetry(false);
    if (next.length < child.secret.length) return setPicked(next);
    if (next.every((p, i) => p === child.secret[i])) return onLogin(child);
    setPicked([]);
    setRetry(true);
  }

  if (!child) {
    return (
      <main className="screen">
        <header className="topbar">
          <h1>{t.who}</h1>
          <button onClick={toggle}>🌐 {button}</button>
        </header>
        <div className="tiles">
          {PROFILES.map((p) => (
            <button key={p.id} className="tile" onClick={() => setChild(p)}>
              <span aria-hidden="true">{p.face}</span>
              {p.name}
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <header className="topbar">
        <h1>{t.tap}</h1>
        <button onClick={() => { setChild(null); setPicked([]); setRetry(false); }}>
          ⬅ {t.back}
        </button>
      </header>
      <p role="status">
        {retry ? `🙂 ${t.retry}` : `${picked.length} ${t.picked}`}
      </p>
      <div className="tiles">
        {PICTURES.map((p) => (
          <button key={p.id} className="tile" onClick={() => choose(p.id)}>
            <span aria-hidden="true">{p.icon}</span>
            {t[p.id]}
          </button>
        ))}
      </div>
    </main>
  );
}
