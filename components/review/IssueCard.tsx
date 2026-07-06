'use client';

import { useState } from 'react';
import type { ReviewIssue } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';
import { CategoryBadge } from './CategoryBadge';
import { CodeDiff } from './CodeDiff';

// One issue from the review. Critical and high issues open by default because a
// junior should never have to click to discover the scary thing. Low and info
// collapse to keep the list scannable. The left border is colour coded by
// severity so the whole list reads as a heat map before you read a word.
const BORDER: Record<ReviewIssue['severity'], string> = {
  critical: 'border-l-critical',
  high: 'border-l-high',
  medium: 'border-l-medium',
  low: 'border-l-low',
  info: 'border-l-info',
};

export function IssueCard({ issue }: { issue: ReviewIssue }) {
  const defaultOpen = issue.severity === 'critical' || issue.severity === 'high';
  const [open, setOpen] = useState(defaultOpen);

  const lineRef =
    issue.line_start != null
      ? issue.line_end != null && issue.line_end !== issue.line_start
        ? `Line ${issue.line_start}–${issue.line_end}`
        : `Line ${issue.line_start}`
      : null;

  const hasDetail = Boolean(
    issue.description || issue.suggestion || issue.code_before || issue.code_after
  );

  return (
    <div
      className={`animate-fade-in rounded-lg border border-l-2 border-border bg-surface ${BORDER[issue.severity]}`}
    >
      <button
        onClick={() => hasDetail && setOpen((o) => !o)}
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <SeverityBadge severity={issue.severity} />
            <CategoryBadge category={issue.category} />
            {lineRef && (
              <span className="font-mono text-xs text-subtle">{lineRef}</span>
            )}
          </div>
          <h3 className="text-[15px] font-semibold leading-snug text-ink">{issue.title}</h3>
        </div>
        {hasDetail && (
          <span className="mt-1 shrink-0 text-subtle transition-transform" aria-hidden>
            {open ? '−' : '+'}
          </span>
        )}
      </button>

      {open && hasDetail && (
        <div className="space-y-3 border-t border-border/60 px-4 py-3">
          {issue.description && (
            <p className="text-sm leading-relaxed text-muted">{issue.description}</p>
          )}

          {issue.suggestion && (
            <div className="rounded-md bg-raised px-3 py-2">
              <p className="text-sm leading-relaxed text-ink">
                <span className="font-semibold text-primary">Fix: </span>
                {issue.suggestion}
              </p>
            </div>
          )}

          <CodeDiff before={issue.code_before} after={issue.code_after} />

          {issue.documentation_url && (
            <a
              href={issue.documentation_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex text-sm font-medium text-primary hover:text-primary-hover"
            >
              Read more about this →
            </a>
          )}
        </div>
      )}
    </div>
  );
}
