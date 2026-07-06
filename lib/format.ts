import type { IssueSeverity, ReviewIssue } from './types';
import { SEVERITY_ORDER } from './constants';

// Sort issues so the reader always sees the scary ones first. Ties break by the
// line number so a single file reads roughly top to bottom within a severity.
export function sortIssues(issues: ReviewIssue[]): ReviewIssue[] {
  return [...issues].sort((a, b) => {
    const bySeverity = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
    if (bySeverity !== 0) return bySeverity;
    return (a.line_start ?? 0) - (b.line_start ?? 0);
  });
}

// A short "2 critical, 3 high, 1 low" style summary for history cards.
export function countBySeverity(issues: ReviewIssue[]): string {
  const order: IssueSeverity[] = ['critical', 'high', 'medium', 'low', 'info'];
  const counts = new Map<IssueSeverity, number>();
  for (const issue of issues) {
    counts.set(issue.severity, (counts.get(issue.severity) ?? 0) + 1);
  }
  const parts = order
    .filter((s) => counts.get(s))
    .map((s) => `${counts.get(s)} ${s}`);
  return parts.length ? parts.join(', ') : 'no issues';
}

// Which score bucket a review falls into, used to colour the score badge.
export function scoreTone(score: number): 'great' | 'good' | 'poor' {
  if (score >= 8) return 'great';
  if (score >= 6) return 'good';
  return 'poor';
}

export function scoreHeadline(score: number): string {
  if (score >= 9) return 'Excellent, close to production ready';
  if (score >= 8) return 'Good code, minor improvements possible';
  if (score >= 6) return 'Decent code with some issues to address';
  if (score >= 4) return 'Works, but needs fixing before merge';
  return 'Has critical issues to resolve first';
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDuration(ms: number | null): string {
  if (!ms) return '';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

// The first meaningful line of a snippet, for the history card preview.
export function firstCodeLine(code: string, max = 72): string {
  const line = code
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!line) return '(empty)';
  return line.length > max ? `${line.slice(0, max)}…` : line;
}
