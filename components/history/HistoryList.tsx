'use client';

import { useMemo, useState } from 'react';
import type { CodeReview } from '@/lib/types';
import { ReviewCard } from './ReviewCard';

type Source = 'all' | 'manual' | 'pr';
type Sort = 'recent' | 'lowest' | 'highest';

// Client side filtering over the reviews the server already loaded. Small enough
// to keep in memory, snappy enough that a filter feels instant. Filters cover
// the questions you actually ask of your history: which language, PRs vs pastes,
// and only the ones that turned up something critical.
export function HistoryList({ reviews }: { reviews: CodeReview[] }) {
  const [source, setSource] = useState<Source>('all');
  const [language, setLanguage] = useState<string>('all');
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('recent');

  const languages = useMemo(
    () => Array.from(new Set(reviews.map((r) => r.language))).sort(),
    [reviews]
  );

  const filtered = useMemo(() => {
    let list = reviews.filter((r) => {
      if (source === 'manual' && r.is_pr_review) return false;
      if (source === 'pr' && !r.is_pr_review) return false;
      if (language !== 'all' && r.language !== language) return false;
      if (criticalOnly && !r.issues.some((i) => i.severity === 'critical')) return false;
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'lowest') return a.overall_score - b.overall_score;
      if (sort === 'highest') return b.overall_score - a.overall_score;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return list;
  }, [reviews, source, language, criticalOnly, sort]);

  const selectClass =
    'rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-ink outline-none focus:border-primary';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select value={source} onChange={(e) => setSource(e.target.value as Source)} className={selectClass}>
          <option value="all">All sources</option>
          <option value="manual">Manual only</option>
          <option value="pr">Pull requests</option>
        </select>

        <select value={language} onChange={(e) => setLanguage(e.target.value)} className={selectClass}>
          <option value="all">All languages</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
          <option value="recent">Most recent</option>
          <option value="lowest">Lowest score</option>
          <option value="highest">Highest score</option>
        </select>

        <button
          onClick={() => setCriticalOnly((c) => !c)}
          className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
            criticalOnly
              ? 'border-critical/40 bg-critical/10 text-critical'
              : 'border-border bg-surface text-muted hover:text-ink'
          }`}
        >
          Has critical
        </button>

        <span className="ml-auto text-xs text-subtle">
          {filtered.length} of {reviews.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-subtle">
          No reviews match these filters.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </div>
  );
}
