/**
 * One page of collection accounts — sample, not the full holder set.
 */

import { ATOMIC_ORIGINS, accountsUrl } from "./origins";

export const DEFAULT_ATOMIC = ATOMIC_ORIGINS[0];
export { ATOMIC_ORIGINS };

export async function fetchAccountSample(
  collection: string,
  options: {
    atomicBase?: string;
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {}
): Promise<{ accounts: string[]; source: string; sampleOnly: true }> {
  const origin = options.atomicBase?.trim() || DEFAULT_ATOMIC;
  const page = options.page ?? 1;
  const limit = options.limit ?? 20;
  const built = accountsUrl(origin, collection, page, limit);
  if (!built.ok) throw new Error(built.reason);

  const res = await fetch(built.url, {
    signal: options.signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`AtomicAssets ${res.status}: ${res.statusText}`);
  const json = await res.json();
  const rows = json.data ?? [];
  const accounts: string[] = [];
  for (const row of rows) {
    const n = (row.account ?? row.owner ?? "").toString().trim().toLowerCase();
    if (n) accounts.push(n);
  }
  return { accounts, source: built.url, sampleOnly: true };
}
