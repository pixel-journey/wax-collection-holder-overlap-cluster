/**
 * Jaccard on two caller-supplied account lists.
 * Nothing is fetched. Duplicate names count once.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type Jaccard =
  | { ok: false; reason: string }
  | { ok: true; intersection: number; union: number; score: number };

function unique(
  label: string,
  names: readonly string[]
): { ok: false; reason: string } | { ok: true; set: Set<string> } {
  if (names.length < 1 || names.length > 64) {
    return { ok: false, reason: `${label} must list 1 to 64 accounts` };
  }
  const set = new Set<string>();
  for (const name of names) {
    const n = name.trim().toLowerCase();
    if (!NAME.test(n)) return { ok: false, reason: `${name} is not an account` };
    set.add(n);
  }
  return { ok: true, set };
}

export function jaccard(left: readonly string[], right: readonly string[]): Jaccard {
  const a = unique("left", left);
  if (!a.ok) return a;
  const b = unique("right", right);
  if (!b.ok) return b;
  let intersection = 0;
  for (const name of a.set) if (b.set.has(name)) intersection += 1;
  const union = a.set.size + b.set.size - intersection;
  return { ok: true, intersection, union, score: intersection / union };
}

export type PairEdge = {
  left: string;
  right: string;
  intersection: number;
  union: number;
  /** 0–1 Jaccard; multiply by 100 for percent display. */
  score: number;
};

/**
 * All pairwise Jaccard edges for labeled sets.
 * Labels are collection (or cluster) names, not Antelope accounts.
 */
export function pairwiseJaccard(
  sets: { label: string; accounts: readonly string[] }[]
): { ok: false; reason: string } | { ok: true; edges: PairEdge[] } {
  if (sets.length < 2 || sets.length > 8) {
    return { ok: false, reason: "need 2 to 8 labeled sets" };
  }
  const edges: PairEdge[] = [];
  for (let i = 0; i < sets.length; i++) {
    for (let j = i + 1; j < sets.length; j++) {
      const row = jaccard(sets[i].accounts, sets[j].accounts);
      if (!row.ok) {
        return {
          ok: false,
          reason: `${sets[i].label} vs ${sets[j].label}: ${row.reason}`,
        };
      }
      edges.push({
        left: sets[i].label,
        right: sets[j].label,
        intersection: row.intersection,
        union: row.union,
        score: row.score,
      });
    }
  }
  edges.sort((a, b) => b.score - a.score);
  return { ok: true, edges };
}

/** Educational fixtures matching the README claim (alice+bob vs bob+carol → 1/3). */
export function demoHolderSets(): { label: string; accounts: string[] }[] {
  return [
    { label: "set-a", accounts: ["alice", "bob"] },
    { label: "set-b", accounts: ["bob", "carol"] },
    { label: "set-c", accounts: ["alice", "dave", "erin"] },
  ];
}
