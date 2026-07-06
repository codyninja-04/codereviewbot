import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { HistoryList } from '@/components/history/HistoryList';
import type { CodeReview } from '@/lib/types';

// Everything the user has ever reviewed, newest first. RLS keeps it to their own
// rows, so the query is refreshingly plain.
export default async function HistoryPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from('code_reviews')
    .select(
      'id, user_id, created_at, language, code_snippet, context, focus_areas, overall_score, overall_summary, issues, refactored_code, is_pr_review, github_repo, github_pr_number, review_duration_ms'
    )
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(200);

  const reviews = (data ?? []) as CodeReview[];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-ink">History</h1>
        <p className="mt-1 text-sm text-muted">Every review you have run, manual and pull request.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center">
          <p className="text-sm text-muted">No reviews yet.</p>
          <Link
            href="/review"
            className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-primary-hover"
          >
            Review your first snippet →
          </Link>
        </div>
      ) : (
        <HistoryList reviews={reviews} />
      )}
    </div>
  );
}
