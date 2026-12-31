import { useEffect, useState } from "react";
import { useLanguage } from "./lang.jsx";
import { useLockout } from "../useLockout.js";

const PICTURES = { cat: "🐱", dog: "🐶", sun: "☀️", ball: "⚽", fish: "🐟", star: "⭐" };
// Used only by "npm run dev" when the server is not running
const DEMO_SECRET = "cat,sun,ball";
const DEMO_PROFILES = [{ id: "demo", name: "Adam" }];

export default function PictureLogin({ onLogin }) {
  const [child, setChild] = useState(null);
  const [picked, setPicked] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { t, toggle, button } = useLanguage();
  const [profiles, setProfiles] = useState([]);
  const { locked, text, lock } = useLockout();

  useEffect(() => {
    fetch("/api/auth/children")
      .then((res) => {
        if (!res.ok) throw new Error("server error");
        return res.json();
      })
      .then(setProfiles)
      .catch(() => {
        if (import.meta.env.DEV) return setProfiles(DEMO_PROFILES);
        setMessage("offline");
      });
  }, []);

  async function login(pictures) {
    try {
      const res = await fetch("/api/auth/picture-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ childId: child.id, pictures }),
      });
      if (res.status >= 500) throw new Error("server down");
      if (res.status === 429) {
        lock(res);
        setPicked([]);
        setBusy(false);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("childId", child.id);
        return onLogin(data);
      }
      setMessage(res.status === 401 ? "wrong" : data.error);
    } catch {
      if (import.meta.env.DEV && pictures.join(",") === DEMO_SECRET) {
        localStorage.setItem("childId", child.id);
        return onLogin({ name: child.name, role: "child" });
      }
      setMessage(import.meta.env.DEV ? "wrong" : "offline");
    }
    setPicked([]);
    setBusy(false);
  }

  function choose(id) {
    const next = [...picked, id];
    setPicked(next);
    setMessage("");
    if (next.length === 3) {
      setBusy(true);
      login(next);
    }
  }

  function back() {
    setChild(null);
    setPicked([]);
    setMessage("");
  }

  return (
    <main className="screen">
      <header className="topbar">
        <h1>{child ? t.tap : t.who}</h1>
        <div>
          <button onClick={toggle}>🌐 {button}</button>{" "}
          <a className="link-button" href="/login">{t.staffLink}</a>{" "}
          {child && <button onClick={back} disabled={busy}>⬅ {t.back}</button>}
        </div>
      </header>
      {(child || message || locked) && (
        <p role="status">
          {locked ? `⏳ ${text}` : message ? `🙂 ${t[message] ?? message}` : `${picked.length} ${t.picked}`}
        </p>
      )}
      <div className="tiles">
        {!child
          ? profiles.map((p) => (
              <button key={p.id} className="tile" onClick={() => setChild(p)}>
                <span aria-hidden="true">👦</span>
                {p.name}
              </button>
            ))
          : Object.entries(PICTURES).map(([id, icon]) => (
              <button key={id} className="tile" disabled={busy || locked} onClick={() => choose(id)}>
                <span aria-hidden="true">{icon}</span>
                {t[id]}
              </button>
            ))}
      </div>
    </main>
  );
}