import { useState } from "react";

// Add a new tile here; the layout does not need to change
const TILES = [
  { id: "audiobook", label: "Audiobooks", icon: "📖", color: "var(--audio)" },
  { id: "phonics", label: "Phonics Match", icon: "🔤", color: "var(--phonics)" },
  { id: "quiz", label: "Quiz", icon: "❓", color: "var(--quiz)" },
  { id: "counting", label: "Count the Stars", icon: "🔢", color: "var(--quiz)" },
  { id: "rewards", label: "My Rewards", icon: "⭐", color: "var(--reward)" },
];

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = 0.85;
  window.speechSynthesis.speak(voice);
}

export default function ChildHome({ name, onOpen }) {
  const [large, setLarge] = useState(false);

  function toggleSize() {
    document.documentElement.dataset.text = large ? "" : "large";
    setLarge(!large);
  }

  const readAloud = () =>
    speak(`Hello ${name}. Choose one: ${TILES.map((t) => t.label).join(", ")}.`);

  return (
    <main className="screen">
      <header className="topbar">
        <h1>Hello, {name}</h1>
        <div>
          <button onClick={readAloud}>🔊 Read to me</button>{" "}
          <button onClick={toggleSize} aria-pressed={large}>
            {large ? "A− Smaller text" : "A+ Bigger text"}
          </button>
        </div>
      </header>

      <div className="tiles">
        {TILES.map((t) => (
          <button key={t.id} className="tile" style={{ background: t.color }} onClick={() => onOpen(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
    </main>
  );
}
