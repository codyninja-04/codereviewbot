import { scoreHeadline, scoreTone } from '@/lib/format';

// The verdict, front and centre. The whole point is that the reader knows
// whether the code is fundamentally fine or fundamentally broken before they
// scroll into twelve issue cards.
const RING: Record<'great' | 'good' | 'poor', string> = {
  great: 'text-score-great border-score-great/40',
  good: 'text-score-good border-score-good/40',
  poor: 'text-score-poor border-score-poor/40',
};

export function ScoreCard({ score, summary }: { score: number; summary: string }) {
  const tone = scoreTone(score);

  return (
    <div className="flex gap-4 rounded-lg border border-border bg-surface p-4">
      <div
        className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-lg border-2 ${RING[tone]}`}
      >
        <span className="tnum text-4xl font-bold leading-none">{score}</span>
        <span className="mt-1 text-[11px] text-subtle">/ 10</span>
      </div>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-ink">{scoreHeadline(score)}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">{summary}</p>
      </div>
    </div>
  );
}
