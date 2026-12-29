export default function IndividualReport({ report, name }) {
  return (
    <section>
      <h2>{name}’s report</h2>
      <p>{report.answered} answers, {report.correct}% correct, {report.stars} stars</p>
      <h3>Activities</h3>
      <ul>
        {report.activities.map((a) => (
          <li key={a.activity}>{a.activity}: {a.correct}% of {a.answered} correct</li>
        ))}
      </ul>
      <h3>Mistakes</h3>
      {report.mistakes.length === 0 ? <p>No mistakes recorded.</p> : (
        <ul>
          {report.mistakes.map((m) => (
            <li key={m.errorType}>
              {m.errorType}: {m.count} {m.count === 1 ? "time" : "times"}
              {m.repeated && <strong> (needs practice)</strong>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
