import { useEffect, useState } from "react";
import ClassOverview from "./ClassOverview.jsx";
import IndividualReport from "./IndividualReport.jsx";
import { classOverview, individualReport } from "./logic.js";

// Reads sample data plus this device's results. Replace with the /api/reports routes later.
export default function TeacherDashboard() {
  const [results, setResults] = useState([]);
  const [CHILDREN, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/reports", {
      headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => { setChildren(data.children); setResults(data.results); })
      .catch(() => setError("Could not load results. Log in as a teacher at /login."));
  }, []);

  const child = CHILDREN.find((c) => c.id === selected);

  return (
    <main className="screen">
      <h1>Teacher dashboard</h1>
      {error && <p role="alert">{error}</p>}
      <ClassOverview overview={classOverview(results, CHILDREN)} onSelect={setSelected} />
      {child
        ? <IndividualReport name={child.name} report={individualReport(results, child.id)} />
        : <p>Choose a child to see their report.</p>}
      <p><a href="#">Back to home</a></p>
    </main>
  );
}