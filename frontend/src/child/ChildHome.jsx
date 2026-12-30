import { useState } from "react";
import { useLanguage } from "./lang.jsx";

// Add a new tile here; the layout does not need to change
const TILES = [
  { id: "audiobook", icon: "📖", color: "var(--audio)" },
  { id: "phonics", icon: "🔤", color: "var(--phonics)" },
  { id: "quiz", icon: "❓", color: "var(--quiz)" },
  { id: "counting", icon: "🔢", color: "var(--quiz)" },
  { id: "rewards", icon: "⭐", color: "var(--reward)" },
];

function speak(text, lang) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = lang;
  voice.rate = 0.85;
  window.speechSynthesis.speak(voice);
}

export default function ChildHome({ name, onOpen, onLogout }) {
  const [large, setLarge] = useState(() => document.documentElement.dataset.text === "large");
  const { t, toggle, button } = useLanguage();

  function toggleSize() {
    document.documentElement.dataset.text = large ? "" : "large";
    setLarge(!large);
  }

  const readAloud = () =>
    speak(`${t.hello} ${name}. ${t.choose}: ${TILES.map((x) => t[x.id]).join(", ")}.`, t.speech);

  return (
    <main className="screen">
      <header className="topbar">
        <h1>{t.hello}, {name}</h1>
        <div>
          <button onClick={readAloud}>🔊 {t.read}</button>{" "}
          <button onClick={toggle}>🌐 {button}</button>{" "}
          <button onClick={toggleSize} aria-pressed={large}>
            {large ? t.smaller : t.bigger}
          </button>
          {" "}<button onClick={onLogout}>🚪 {t.logout}</button>
        </div>
      </header>

      <div className="tiles">
        {TILES.map((x) => (
          <button key={x.id} className="tile" style={{ background: x.color }} onClick={() => onOpen(x.id)}>
            <span aria-hidden="true">{x.icon}</span>
            {t[x.id]}
          </button>
        ))}
      </div>
    </main>
  );
}