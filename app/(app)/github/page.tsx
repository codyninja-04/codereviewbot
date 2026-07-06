import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { RepoList } from '@/components/github/RepoList';
import { FREE_PR_LIMIT } from '@/lib/constants';
import type { Plan } from '@/lib/types';

// The GitHub hub. If the App is not installed yet it points at the setup guide,
// otherwise it lists the connected repos and shows this month's PR review usage.
export default async function GithubPage({
  searchParams,
}: {
  searchParams: { installed?: string; error?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: install } = await supabase
    .from('github_installations')
    .select('account_name')
    .eq('user_id', user!.id)
    .eq('is_active', true)
    .maybeSingle();

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('plan, reviews_this_month')
    .eq('user_id', user!.id)
    .single();

  const plan = (profile?.plan ?? 'free') as Plan;
  const used = profile?.reviews_this_month ?? 0;

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink">GitHub</h1>
          <p className="mt-1 text-sm text-muted">
            Automatic reviews on every pull request you open.
          </p>
        </div>
        <Link
          href="/github/setup"
          className="shrink-0 rounded-md border border-border px-3 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/40"
        >
          Setup guide
        </Link>
      </div>

      {searchParams.installed && (
        <div className="mb-4 rounded-lg border border-score-great/30 bg-score-great/[0.06] px-4 py-3 text-sm text-ink">
          GitHub App connected. New pull requests will be reviewed automatically.
        </div>
      )}
      {searchParams.error && (
        <div className="mb-4 rounded-lg border border-critical/30 bg-critical/[0.06] px-4 py-3 text-sm text-ink">
          Something went wrong connecting GitHub. Please try the setup guide again.
        </div>
      )}

      {!install ? (
        <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center">
          <p className="text-sm text-muted">No GitHub App installed yet.</p>
          <Link
            href="/github/setup"
            className="mt-3 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-primary-hover"
          >
            Connect GitHub →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm">
            <span className="text-muted">Connected as </span>
            <span className="font-mono text-ink">{install.account_name}</span>
          </div>

          <div>
            <h2 className="card-label mb-3">Connected repositories</h2>
            <RepoList />
          </div>

          <div className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-sm text-muted">
              {plan === 'free' ? (
                <>
                  <span className="font-semibold text-ink">
                    {Math.min(used, FREE_PR_LIMIT)} of {FREE_PR_LIMIT}
                  </span>{' '}
                  PR reviews used this month.{' '}
                  <Link href="/billing" className="text-primary hover:text-primary-hover">
                    Upgrade for unlimited
                  </Link>
                </>
              ) : (
                <>
                  <span className="font-semibold text-ink">{used}</span> reviews this month.
                  Unlimited on your plan.
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
