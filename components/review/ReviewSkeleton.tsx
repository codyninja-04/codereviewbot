// The loading state while Claude reads the code. It mirrors the shape of a real
// review, a score card then a few issue cards, so the layout does not jump when
// the result lands.
export function ReviewSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="h-2 w-2 animate-pulse-soft rounded-full bg-primary" />
        Claude is reviewing your code…
      </div>

      <div className="flex gap-4 rounded-lg border border-border bg-surface p-4">
        <div className="h-20 w-20 shrink-0 animate-pulse-soft rounded-lg bg-raised" />
        <div className="flex-1 space-y-2 py-1">
          <div className="h-4 w-2/3 animate-pulse-soft rounded bg-raised" />
          <div className="h-3 w-full animate-pulse-soft rounded bg-raised" />
          <div className="h-3 w-4/5 animate-pulse-soft rounded bg-raised" />
        </div>
      </div>

      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-lg border border-border bg-surface p-4">
          <div className="mb-3 flex gap-2">
            <div className="h-5 w-16 animate-pulse-soft rounded bg-raised" />
            <div className="h-5 w-20 animate-pulse-soft rounded bg-raised" />
          </div>
          <div className="h-4 w-3/4 animate-pulse-soft rounded bg-raised" />
        </div>
      ))}
    </div>
  );
}
