import { useEffect, useState } from "react";
import ClassOverview from "./ClassOverview.jsx";
import IndividualReport from "./IndividualReport.jsx";
import { classOverview, individualReport } from "./logic.js";
import { getResults } from "./resultStore.js";
import { CHILDREN, SAMPLE_RESULTS } from "./sampleData.js";

// Reads sample data plus this device's results. Replace with the /api/reports routes later.
export default function TeacherDashboard() {
  const [results, setResults] = useState(SAMPLE_RESULTS);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getResults()
      .then((saved) => setResults([...SAMPLE_RESULTS, ...saved]))
      .catch(() => setError("Saved results could not be read. Showing sample data only."));
  }, []);

  const child = CHILDREN.find((c) => c.id === selected);

  return (
    <main className="screen">
      <h1>Teacher dashboard</h1>
      <p>Demo data: totals include made-up sample results.</p>
      {error && <p role="alert">{error}</p>}
      <ClassOverview overview={classOverview(results, CHILDREN)} onSelect={setSelected} />
      {child
        ? <IndividualReport name={child.name} report={individualReport(results, child.id)} />
        : <p>Choose a child to see their report.</p>}
      <p><a href="#">Back to home</a></p>
    </main>
  );
}
