import { describe, expect, it } from "vitest";
import { classOverview, individualReport, mistakeStatistics, starCalculation } from "./logic.js";
import { CHILDREN, SAMPLE_RESULTS } from "./sampleData.js";

describe("progress logic", () => {
  it("adds up stars", () => expect(starCalculation(SAMPLE_RESULTS)).toBe(2));
  it("flags repeated mistakes", () =>
    expect(mistakeStatistics(SAMPLE_RESULTS)[0]).toEqual({ errorType: "b/d mix-up", count: 3, repeated: true }));
  it("reports one child", () =>
    expect(individualReport(SAMPLE_RESULTS, "c1")).toMatchObject({ answered: 2, correct: 50, stars: 1 }));
  it("handles no results", () =>
    expect(classOverview([], CHILDREN)).toMatchObject({ answered: 0, correct: 0, stars: 0 }));
});
