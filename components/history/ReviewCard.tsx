import Link from 'next/link';
import type { CodeReview } from '@/lib/types';
import { countBySeverity, firstCodeLine, formatDate, formatDuration, scoreTone } from '@/lib/format';

// A single row in the history list. Score badge, a peek at the code, when it ran
// and a severity breakdown so you can spot the reviews that need another look.
const SCORE_STYLE: Record<'great' | 'good' | 'poor', string> = {
  great: 'text-score-great border-score-great/40',
  good: 'text-score-good border-score-good/40',
  poor: 'text-score-poor border-score-poor/40',
};

export function ReviewCard({ review }: { review: CodeReview }) {
  const tone = scoreTone(review.overall_score);

  return (
    <Link
      href={`/history/${review.id}`}
      className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-primary/40"
    >
      <div
        className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-md border ${SCORE_STYLE[tone]}`}
      >
        <span className="tnum text-lg font-bold leading-none">{review.overall_score}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="rounded border border-border bg-raised px-1.5 py-0.5 font-mono text-[11px] uppercase text-muted">
            {review.language}
          </span>
          {review.is_pr_review && review.github_repo && (
            <span className="truncate font-mono text-[11px] text-primary">
              {review.github_repo}#{review.github_pr_number}
            </span>
          )}
        </div>
        <p className="truncate font-mono text-sm text-ink">
          {review.is_pr_review ? review.overall_summary : firstCodeLine(review.code_snippet)}
        </p>
        <p className="mt-1 text-xs text-subtle">
          {formatDate(review.created_at)}
          {review.review_duration_ms ? ` · ${formatDuration(review.review_duration_ms)}` : ''} ·{' '}
          {countBySeverity(review.issues)}
        </p>
      </div>

      <span className="hidden text-sm text-subtle sm:inline">→</span>
    </Link>
  );
}
