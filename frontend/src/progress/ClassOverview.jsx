import { useLanguage } from "../child/lang.jsx";

export default function ClassOverview({ overview, onSelect }) {
  const { t } = useLanguage();
  const top = overview.mistakes[0]?.errorType;

  return (
    <section>
      <h2>{t.overview}</h2>
      <p>{t.summary(overview.answered, overview.correct, overview.stars)}</p>
      <p>{t.common}: {top ? t[top] ?? top : t.none}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>{t.child}</th><th>{t.answers}</th><th>{t.correct}</th><th>{t.stars}</th></tr></thead>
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
