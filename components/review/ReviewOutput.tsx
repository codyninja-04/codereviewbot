'use client';

import { useState } from 'react';
import type { ReviewResult } from '@/lib/types';
import { sortIssues } from '@/lib/format';
import { ScoreCard } from './ScoreCard';
import { IssueCard } from './IssueCard';
import { CodeBlock } from './CodeBlock';

// The full review, assembled: verdict first, then issues hardest to softest,
// then the optional refactor. Issues are always sorted by severity here, never
// trusting whatever order the model returned.
export function ReviewOutput({ review }: { review: ReviewResult }) {
  const issues = sortIssues(review.issues);
  const [showRefactor, setShowRefactor] = useState(false);

  return (
    <div className="space-y-4">
      <ScoreCard score={review.overall_score} summary={review.overall_summary} />

      {issues.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="card-label">
              {issues.length} {issues.length === 1 ? 'issue' : 'issues'}
            </h3>
          </div>
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-score-great/30 bg-score-great/[0.06] px-4 py-3 text-sm text-ink">
          No real issues found. Clean, readable code.
        </div>
      )}

      {review.refactored_code && (
        <div className="rounded-lg border border-border bg-surface">
          <button
            onClick={() => setShowRefactor((s) => !s)}
            className="flex w-full items-center justify-between px-4 py-3 text-left"
          >
            <span className="text-sm font-semibold text-ink">
              Here is a cleaned up version
            </span>
            <span className="text-subtle">{showRefactor ? '−' : '+'}</span>
          </button>
          {showRefactor && (
            <div className="border-t border-border/60 p-4">
              <CodeBlock code={review.refactored_code} showLineNumbers copyable title="Refactored" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
