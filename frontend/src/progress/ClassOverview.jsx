export default function ClassOverview({ overview, onSelect }) {
  return (
    <section>
      <h2>Class overview</h2>
      <p>{overview.answered} answers, {overview.correct}% correct, {overview.stars} stars</p>
      <p>Most common mistake: {overview.mistakes[0]?.errorType ?? "none yet"}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Child</th><th>Answers</th><th>Correct</th><th>Stars</th></tr></thead>
          <tbody>
            {overview.children.map((c) => (
              <tr key={c.id}>
                <td><button onClick={() => onSelect(c.id)}>{c.name}</button></td>
                <td>{c.answered}</td>
                <td>{c.answered ? `${c.correct}%` : "–"}</td>
                <td>{c.stars}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
