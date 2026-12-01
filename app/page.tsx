'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  demoHolderSets,
  jaccard,
  pairwiseJaccard,
  type PairEdge,
} from '../src/jaccard';
import { fetchAccountSample } from '../examples/live/atomicassets';

type Mode = 'typed' | 'demo' | 'sample';

function parseList(text: string): string[] {
  return text
    .split(/[,\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 64);
}

export default function HolderOverlapCluster() {
  const [mode, setMode] = useState<Mode>('demo');
  const [leftText, setLeftText] = useState('alice, bob');
  const [rightText, setRightText] = useState('bob, carol');
  const [colA, setColA] = useState('pixeljourney');
  const [colB, setColB] = useState('alien.worlds');
  const [origin, setOrigin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<string | null>(null);
  const [pair, setPair] = useState<ReturnType<typeof jaccard> | null>(null);
  const [edges, setEdges] = useState<PairEdge[] | null>(null);

  const demoEdges = useMemo(() => {
    const row = pairwiseJaccard(demoHolderSets());
    return row.ok ? row.edges : [];
  }, []);

  const runTyped = useCallback(() => {
    setError(null);
    setMeta(null);
    setEdges(null);
    const row = jaccard(parseList(leftText), parseList(rightText));
    setPair(row);
    if (!row.ok) setError(row.reason);
  }, [leftText, rightText]);

  const runSample = useCallback(async () => {
    setLoading(true);
    setError(null);
    setMeta(null);
    setPair(null);
    setEdges(null);
    try {
      const base = origin.trim() || undefined;
      const [a, b] = await Promise.all([
        fetchAccountSample(colA, { atomicBase: base, limit: 20 }),
        fetchAccountSample(colB, { atomicBase: base, limit: 20 }),
      ]);
      if (a.accounts.length === 0 || b.accounts.length === 0) {
        setError('One or both samples returned no accounts.');
        return;
      }
      const row = jaccard(a.accounts, b.accounts);
      setPair(row);
      if (!row.ok) {
        setError(row.reason);
        return;
      }
      setMeta(
        `SAMPLE ONLY (page 1, limit 20) — not full holder sets · ${a.source} · ${b.source}`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sample fetch failed');
    } finally {
      setLoading(false);
    }
  }, [colA, colB, origin]);

  const showEdges = mode === 'demo' ? demoEdges : edges;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-2xl tracking-widest text-emerald-400 mb-2 font-bold">
          HOLDER OVERLAP (JACCARD)
        </div>
        <div className="text-xs opacity-60 mb-6">
          Pixel Journey · Pure set math · Sample pages are not full holder sets
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMode('demo')}
            className={`px-4 py-2 rounded-xl text-sm ${
              mode === 'demo' ? 'bg-emerald-600' : 'bg-white/10'
            }`}
          >
            Demo fixtures
          </button>
          <button
            type="button"
            onClick={() => setMode('typed')}
            className={`px-4 py-2 rounded-xl text-sm ${
              mode === 'typed' ? 'bg-sky-600' : 'bg-white/10'
            }`}
          >
            Typed lists
          </button>
          <button
            type="button"
            onClick={() => setMode('sample')}
            className={`px-4 py-2 rounded-xl text-sm ${
              mode === 'sample' ? 'bg-amber-600' : 'bg-white/10'
            }`}
          >
            Live sample page
          </button>
        </div>

        {mode === 'typed' && (
          <div className="border border-white/10 bg-black/40 p-4 rounded-2xl mb-6 flex flex-col gap-3">
            <label className="text-xs opacity-70">Left accounts (comma-separated, max 64)</label>
            <input
              value={leftText}
              onChange={(e) => setLeftText(e.target.value)}
              className="bg-black/60 border border-white/10 px-4 py-3 rounded-xl font-mono text-sm"
            />
            <label className="text-xs opacity-70">Right accounts</label>
            <input
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              className="bg-black/60 border border-white/10 px-4 py-3 rounded-xl font-mono text-sm"
            />
            <button
              type="button"
              onClick={runTyped}
              className="self-start px-6 py-3 rounded-xl bg-sky-600 text-sm"
            >
              Score Jaccard
            </button>
          </div>
        )}

        {mode === 'sample' && (
          <div className="border border-white/10 bg-black/40 p-4 rounded-2xl mb-6 flex flex-col gap-3">
            <p className="text-xs text-amber-200/80">
              Loads one page per collection (limit 20). Jaccard on samples is a soft signal, not audience size.
            </p>
            <input
              value={colA}
              onChange={(e) => setColA(e.target.value)}
              className="bg-black/60 border border-white/10 px-4 py-3 rounded-xl font-mono text-sm"
              placeholder="collection A"
            />
            <input
              value={colB}
              onChange={(e) => setColB(e.target.value)}
              className="bg-black/60 border border-white/10 px-4 py-3 rounded-xl font-mono text-sm"
              placeholder="collection B"
            />
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="bg-black/60 border border-white/10 px-4 py-3 rounded-xl font-mono text-sm"
              placeholder="Custom Atomic origin (optional)"
            />
            <button
              type="button"
              onClick={runSample}
              disabled={loading}
              className="self-start px-6 py-3 rounded-xl bg-amber-600 text-sm disabled:opacity-50"
            >
              {loading ? 'Fetching…' : 'Compare samples'}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-xl p-3">
            {error}
          </div>
        )}
        {meta && (
          <div className="mb-4 text-xs opacity-50 break-all">{meta}</div>
        )}

        {pair && pair.ok && (
          <div className="border border-white/10 bg-black/40 rounded-2xl p-4 mb-6 text-sm">
            Intersection <span className="font-mono">{pair.intersection}</span> · union{' '}
            <span className="font-mono">{pair.union}</span> · Jaccard{' '}
            <span className="font-mono text-emerald-400">
              {(pair.score * 100).toFixed(1)}%
            </span>
          </div>
        )}

        {mode === 'demo' && showEdges && showEdges.length > 0 && (
          <div className="border border-white/10 bg-black/40 rounded-2xl p-4 mb-6">
            <div className="text-xs opacity-50 mb-2">Demo pairwise edges</div>
            <ul className="space-y-2 text-sm font-mono">
              {showEdges.map((e) => (
                <li key={`${e.left}-${e.right}`}>
                  {e.left} ↔ {e.right} · {(e.score * 100).toFixed(1)}% ({e.intersection}/{e.union})
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs opacity-60">
              Fixture: alice+bob vs bob+carol is 1/3. No network.
            </p>
          </div>
        )}

        <p className="text-xs opacity-60">
          Pure Jaccard lives in <code className="text-emerald-400/80">src/jaccard.ts</code>. A full
          partnership claim needs complete holder sets, not page 1.
        </p>
      </div>
    </div>
  );
}
