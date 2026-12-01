import { describe, expect, it } from "vitest";
import { demoHolderSets, jaccard, pairwiseJaccard } from "./jaccard";

describe("jaccard", () => {
  it("scores alice+bob against bob+carol as 1/3", () => {
    const row = jaccard(["alice", "bob"], ["bob", "carol"]);
    expect(row.ok).toBe(true);
    if (!row.ok) return;
    expect(row.intersection).toBe(1);
    expect(row.union).toBe(3);
    expect(row.score).toBeCloseTo(1 / 3);
  });

  it("builds sorted pairwise edges from the demo sets", () => {
    const row = pairwiseJaccard(demoHolderSets());
    expect(row.ok).toBe(true);
    if (!row.ok) return;
    expect(row.edges.length).toBe(3);
    const ab = row.edges.find((e) => e.left === "set-a" && e.right === "set-b");
    expect(ab?.score).toBeCloseTo(1 / 3);
  });
});
