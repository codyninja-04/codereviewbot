import type { IssueCategory } from '@/lib/types';

// A neutral chip for the issue category. It labels, it does not shout, so the
// severity badge stays the loudest thing on the card.
const LABELS: Record<IssueCategory, string> = {
  security: 'Security',
  bug: 'Bug',
  performance: 'Performance',
  naming: 'Naming',
  readability: 'Readability',
  architecture: 'Architecture',
  type_safety: 'Type safety',
  error_handling: 'Error handling',
  best_practice: 'Best practice',
  dead_code: 'Dead code',
};

export function CategoryBadge({ category }: { category: IssueCategory }) {
  return (
    <span className="inline-flex items-center rounded border border-border bg-raised px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-muted">
      {LABELS[category] ?? category}
    </span>
  );
}
