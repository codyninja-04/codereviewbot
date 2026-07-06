'use client';

import { useEffect, useState } from 'react';

interface Repo {
  id: number;
  full_name: string;
  language: string | null;
  private: boolean;
}

// Lists the repos the installed App can see. It fetches from our own API so the
// GitHub App token never touches the browser. Purely informational here: the
// auto review toggle lives at the account level for now.
export function RepoList() {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/github/repos')
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (json.error) setError(json.error);
        else setRepos(json.repos ?? []);
      })
      .catch(() => !cancelled && setError('Could not load repositories.'));
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
        {error}
      </div>
    );
  }

  if (!repos) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 animate-pulse-soft rounded-lg border border-border bg-surface" />
        ))}
      </div>
    );
  }

  if (repos.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-subtle">
        No connected repositories yet. Install the app above to get started.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {repos.map((repo) => (
        <div
          key={repo.id}
          className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3"
        >
          <div className="min-w-0">
            <p className="truncate font-mono text-sm text-ink">{repo.full_name}</p>
            <p className="mt-0.5 text-xs text-subtle">
              {repo.language || 'Unknown'} · {repo.private ? 'Private' : 'Public'}
            </p>
          </div>
          <span className="rounded-full border border-score-great/40 px-2 py-0.5 text-xs font-medium text-score-great">
            Auto review on
          </span>
        </div>
      ))}
    </div>
  );
}
