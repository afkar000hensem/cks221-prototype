import { useLanguage } from "../child/lang.jsx";

export default function IndividualReport({ report, name }) {
  const { t } = useLanguage();

  return (
    <section>
      <h2>{t.reportOf(name)}</h2>
      <p>{t.summary(report.answered, report.correct, report.stars)}</p>
      <h3>{t.activities}</h3>
      <ul>
        {report.activities.map((a) => (
          <li key={a.activity}>{t[a.activity] ?? a.activity}: {t.activityLine(a.correct, a.answered)}</li>
        ))}
      </ul>
      <h3>{t.mistakes}</h3>
      {report.mistakes.length === 0 ? <p>{t.noMistakes}</p> : (
        <ul>
          {report.mistakes.map((m) => (
            <li key={m.errorType}>
              {t[m.errorType] ?? m.errorType}: {t.times(m.count)}
              {m.repeated && <strong> {t.practice}</strong>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
