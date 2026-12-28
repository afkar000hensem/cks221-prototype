import { useEffect, useState } from "react";
import VisualFeedback from "./VisualFeedback.jsx";
import { playSoundFeedback, prepareSound } from "./feedback.js";
import { saveResultToIndexedDB } from "./resultStore.js";
import { saveResult } from "../sync/queue.js";

// One sample question until Person 1's activity engine is ready.
export default function PracticeDemo() {
  const [correct, setCorrect] = useState(null);
  const [stars, setStars] = useState(0);
  const [error, setError] = useState("");

  useEffect(prepareSound, []);

  async function answer(choice, tapped) {
    const ok = choice === "b";
    playSoundFeedback(ok);
    setCorrect(ok);
    requestAnimationFrame(() =>
      console.log(`feedback frame: ${(performance.now() - tapped).toFixed(1)} ms`));
    const result = {
      activity: "phonics", score: ok ? 1 : 0, stars: ok ? 1 : 0,
      errorType: ok ? null : "b/d mix-up", time: new Date().toISOString(),
    };
    setStars((s) => s + result.stars);
    try {
      const row = await saveResultToIndexedDB(result, "c1");
      await saveResult(row); // queued until the server accepts it
      setError("");
    } catch {
      setError("This answer was not saved. Check that browser storage is allowed.");
    }
  }

  return (
    <main className="screen">
      <h1>Which letter starts “ball”?</h1>
      <p>Stars: {stars}</p>
      <div className="choices">
        {["b", "d"].map((c) => <button key={c} disabled={correct === true} onClick={(e) => answer(c, e.timeStamp)}>{c}</button>)}
      </div>
      <VisualFeedback correct={correct} />
      {error && <p role="alert">{error}</p>}
      <p><a href="#">Back to home</a></p>
    </main>
  );
}
