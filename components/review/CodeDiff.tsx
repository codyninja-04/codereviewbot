import { CodeBlock } from './CodeBlock';

// The before and after for a single issue. Side by side on desktop, stacked on
// mobile. The diff is the most valuable thing in an issue card because every
// developer reads one instantly, so it gets room to breathe.
export function CodeDiff({
  before,
  after,
}: {
  before: string | null;
  after: string | null;
}) {
  if (!before && !after) return null;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {before && <CodeBlock code={before} title="Current" tone="removed" />}
      {after && <CodeBlock code={after} title="Suggested" tone="added" copyable />}
    </div>
  );
}
