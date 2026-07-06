'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

// GitHub is the only way in, because the PR bot needs a GitHub identity anyway
// and it saves everyone a password. We request repo and read:user so the app can
// list repositories for the pull request reviews.
export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${appUrl}/auth/callback`,
        scopes: 'read:user',
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm text-center">
        <div className="mb-8 font-mono text-2xl font-bold">
          <span className="text-primary">›</span> CodeReviewBot
        </div>
        <div className="rounded-lg border border-border bg-surface p-8">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with GitHub to save your reviews and turn on automatic pull request reviews.
          </p>

          <button
            onClick={signIn}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            {loading ? 'Redirecting to GitHub…' : 'Continue with GitHub'}
          </button>

          {error && <p className="mt-4 text-sm text-critical">{error}</p>}
        </div>
        <p className="mt-6 font-mono text-xs text-subtle">
          Just want to try it?{' '}
          <a href="/demo" className="text-primary hover:text-primary-hover">
            Use the demo
          </a>
          , no account needed.
        </p>
      </div>
    </main>
  );
}
