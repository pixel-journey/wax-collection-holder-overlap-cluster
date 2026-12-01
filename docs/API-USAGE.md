# API usage

Jaccard math is pure in `src/jaccard.ts`. Live mode loads **one page** of accounts per collection for education only.

```http
GET https://wax.api.atomicassets.io/atomicassets/v1/accounts?collection_name=pixeljourney&page=1&limit=20
```

A page is not the holder set. Do not report partnership overlap from sample pages. Custom origin: `https` only, no path. Prefer `limit` ≤ 20 for demos; wait between multi-collection calls.

Docs: [AtomicAssets API](https://docs.wax.io/apis/atomic-api.htm).
