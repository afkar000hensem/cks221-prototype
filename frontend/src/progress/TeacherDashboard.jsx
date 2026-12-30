import { useEffect, useState } from "react";
import ClassOverview from "./ClassOverview.jsx";
import IndividualReport from "./IndividualReport.jsx";
import StaffHeader from "../StaffHeader.jsx";
import { classOverview, individualReport } from "./logic.js";
import { useLanguage } from "../child/lang.jsx";

export default function TeacherDashboard() {
  const [results, setResults] = useState([]);
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const { t } = useLanguage();

  useEffect(() => {
    fetch("/api/reports", {
      headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => { setChildren(data.children); setResults(data.results); })
      .catch(() => setError("loadError"));
  }, []);

  const child = children.find((c) => c.id === selected);
  // Clicking the open child again closes the report
  const toggle = (id) => setSelected((current) => (current === id ? null : id));

  return (
    <main className="staff">
      <StaffHeader />
      <p role="alert">{t[error]}</p>

      <section className="card">
        <h2>{t.reports}</h2>
        {children.map((c) => (
          <button key={c.id} aria-expanded={selected === c.id} onClick={() => toggle(c.id)}>
            {c.name} {selected === c.id ? "▲" : "▼"}
          </button>
        ))}
        {child && (
          <div className="report-panel">
            <IndividualReport name={child.name} report={individualReport(results, child.id)} />
          </div>
        )}
      </section>

      <section className="card">
        <ClassOverview overview={classOverview(results, children)} onSelect={toggle} />
      </section>
    </main>
  );
}