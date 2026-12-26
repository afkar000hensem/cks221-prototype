export const CHILDREN = [
  { id: "c1", name: "Aina" },
  { id: "c2", name: "Ben" },
  { id: "c3", name: "Devi" },
];

const row = (id, child, activity, errorType) => ({
  id, child, activity, errorType,
  score: errorType ? 0 : 1, stars: errorType ? 0 : 1,
  time: "2026-12-25T10:30:00.000Z",
});

export const SAMPLE_RESULTS = [
  row("s1", "c1", "phonics", "b/d mix-up"),
  row("s2", "c1", "quiz", null),
  row("s3", "c2", "phonics", "b/d mix-up"),
  row("s4", "c2", "phonics", "b/d mix-up"),
  row("s5", "c2", "quiz", "rhyme"),
  row("s6", "c3", "quiz", null),
  row("s7", "c3", "quiz", "colour"),
];
