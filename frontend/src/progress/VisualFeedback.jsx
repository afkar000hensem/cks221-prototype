// Icon and words as well as colour, so colour is never the only signal.
export default function VisualFeedback({ correct }) {
  return (
    <div role="status">
      {correct !== null && (
        <p className={`feedback ${correct ? "right" : "wrong"}`}>
          <span aria-hidden="true">{correct ? "⭐" : "🔁"}</span>
          {correct ? "Well done!" : "Nearly! Try again."}
        </p>
      )}
    </div>
  );
}
