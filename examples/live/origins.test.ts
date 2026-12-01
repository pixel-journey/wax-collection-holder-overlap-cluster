import assert from "node:assert/strict";
import { test } from "node:test";
import { ATOMIC_ORIGINS, accountsUrl } from "./origins.ts";

test("builds a collection accounts page URL", () => {
  const row = accountsUrl(ATOMIC_ORIGINS[0], "PixelJourney", 1, 20);
  assert.equal(row.ok, true);
  if (!row.ok) return;
  assert.equal(
    row.url,
    "https://wax.api.atomicassets.io/atomicassets/v1/accounts?collection_name=pixeljourney&page=1&limit=20"
  );
  assert.equal(accountsUrl("https://wax.api.atomicassets.io/v1", "pixeljourney", 1, 20).ok, false);
});
