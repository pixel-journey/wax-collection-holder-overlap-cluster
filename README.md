# wax-collection-holder-overlap-cluster

> **Trust:** `educational-reference`  
> Jaccard on **caller-supplied** account lists. A sample page is not the holder set.

## What is true

| Piece | Role |
| --- | --- |
| `src/jaccard.ts` | Pure Jaccard + pairwise edges (no network) |
| `src/jaccard.test.ts` | alice+bob vs bob+carol → 1/3 |
| `examples/live/` | Optional one-page Atomic accounts sample |
| UI | Demo fixtures, typed lists, or sample-page compare |

## What is not claimed

- Full holder-set crawl
- D3 force graph product
- Math.random “similarity”
- Partnership or collusion conclusions from page 1

## Run

```bash
npm test
npm run dev
```

See [docs/API-USAGE.md](docs/API-USAGE.md).
