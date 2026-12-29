// Pure functions, so they are easy to test. Result format: team agreement, section 1.
export const starCalculation = (results) => results.reduce((sum, r) => sum + r.stars, 0);

const percent = (results) =>
  results.length ? Math.round((100 * results.filter((r) => r.score === 1).length) / results.length) : 0;

// Most frequent mistakes first. "repeated" means seen at least twice.
export function mistakeStatistics(results) {
  const counts = {};
  for (const r of results) if (r.errorType) counts[r.errorType] = (counts[r.errorType] || 0) + 1;
  return Object.entries(counts)
    .map(([errorType, count]) => ({ errorType, count, repeated: count >= 2 }))
    .sort((a, b) => b.count - a.count);
}

export function individualReport(results, childId) {
  const own = results.filter((r) => r.child === childId);
  const activities = [...new Set(own.map((r) => r.activity))].map((activity) => {
    const list = own.filter((r) => r.activity === activity);
    return { activity, answered: list.length, correct: percent(list) };
  });
  return {
    child: childId,
    answered: own.length,
    correct: percent(own),
    stars: starCalculation(own),
    activities,
    mistakes: mistakeStatistics(own),
  };
}

export function classOverview(results, children) {
  const ids = new Set(children.map((c) => c.id));
  const inClass = results.filter((r) => ids.has(r.child));
  return {
    answered: inClass.length,
    correct: percent(inClass),
    stars: starCalculation(inClass),
    mistakes: mistakeStatistics(inClass),
    children: children.map((c) => ({ ...c, ...individualReport(inClass, c.id) })),
  };
}
