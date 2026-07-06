import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ReviewOutput } from '@/components/review/ReviewOutput';
import { CodeBlock } from '@/components/review/CodeBlock';
import { formatDate } from '@/lib/format';
import type { CodeReview } from '@/lib/types';

// A single saved review, rebuilt from the stored row. It reuses the exact same
// ReviewOutput the live tool renders, so a review looks identical whether it is
// fresh or three weeks old.
export default async function ReviewDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data } = await supabase
    .from('code_reviews')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!data) notFound();
  const review = data as CodeReview;

  return (
    <div>
      <div className="mb-6">
        <Link href="/history" className="text-sm text-muted transition-colors hover:text-ink">
          ← Back to history
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-ink">Review</h1>
          <span className="rounded border border-border bg-raised px-1.5 py-0.5 font-mono text-[11px] uppercase text-muted">
            {review.language}
          </span>
          {review.is_pr_review && review.github_repo && (
            <span className="font-mono text-xs text-primary">
              {review.github_repo}#{review.github_pr_number}
            </span>
          )}
          <span className="text-xs text-subtle">{formatDate(review.created_at)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="card-label">{review.is_pr_review ? 'Reviewed diff' : 'Reviewed code'}</h2>
          <CodeBlock code={review.code_snippet} showLineNumbers title={review.language} />
        </div>

        <div className="space-y-3">
          <h2 className="card-label">Review</h2>
          <ReviewOutput
            review={{
              overall_score: review.overall_score,
              overall_summary: review.overall_summary,
              issues: review.issues,
              refactored_code: review.refactored_code,
            }}
          />
        </div>
      </div>
    </div>
  );
}
