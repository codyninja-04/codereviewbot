// The three step guide on the GitHub setup page. It links out to the App install
// flow on GitHub, since that grant has to happen on GitHub's side.
const APP_SLUG = process.env.NEXT_PUBLIC_GITHUB_APP_SLUG || 'codereviewbot';

const STEPS = [
  {
    n: 1,
    title: 'Install the CodeReviewBot GitHub App',
    body: 'Grant access to the repos you want reviewed. You can pick specific repos or a whole org.',
  },
  {
    n: 2,
    title: 'Choose your repositories',
    body: 'Every pull request opened on a connected repo gets reviewed automatically.',
  },
  {
    n: 3,
    title: 'Open a pull request',
    body: 'The review lands as a PR comment within a minute, with a score and line by line notes.',
  },
];

export function InstallGuide() {
  return (
    <div className="space-y-4">
      {STEPS.map((step) => (
        <div key={step.n} className="flex gap-4 rounded-lg border border-border bg-surface p-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 font-mono text-sm font-bold text-primary">
            {step.n}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
            <p className="mt-1 text-sm text-muted">{step.body}</p>
          </div>
        </div>
      ))}

      <a
        href={`https://github.com/apps/${APP_SLUG}/installations/new`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 font-medium text-background transition-opacity hover:opacity-90"
      >
        <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden>
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        Install on GitHub
      </a>
    </div>
  );
}
