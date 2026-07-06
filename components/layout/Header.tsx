'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Plan } from '@/lib/types';

// The top bar of the signed in app. Shows the plan and usage on the right, plus
// sign out. On mobile it doubles as the only nav, since the sidebar is hidden.
export function Header({
  plan,
  reviewsThisMonth,
  githubUsername,
}: {
  plan: Plan;
  reviewsThisMonth: number;
  githubUsername: string | null;
}) {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  const planLabel = plan === 'free' ? 'Free' : plan === 'pro' ? 'Pro' : 'Team';

  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:px-6">
      <Link href="/review" className="font-mono text-sm font-bold text-ink md:hidden">
        <span className="text-primary">›</span> CodeReviewBot
      </Link>

      <div className="ml-auto flex items-center gap-3 text-sm">
        <span className="hidden text-muted sm:inline">
          {reviewsThisMonth.toLocaleString()} reviews this month
        </span>
        <Link
          href="/billing"
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            plan === 'free'
              ? 'border-border text-muted'
              : 'border-primary/40 text-primary'
          }`}
        >
          {planLabel}
        </Link>
        {githubUsername && (
          <span className="hidden font-mono text-xs text-subtle md:inline">
            @{githubUsername}
          </span>
        )}
        <button
          onClick={signOut}
          className="text-muted transition-colors hover:text-ink"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
