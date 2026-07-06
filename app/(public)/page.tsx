import Link from 'next/link';
import { PRO_PRICE_LABEL } from '@/lib/constants';

// The landing page. It has one job: get a developer to the demo, where the
// quality of the review sells the product better than any headline could.

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm text-muted">
      <span className="mt-0.5 text-score-great">✓</span>
      <span>{children}</span>
    </li>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Nav */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <span className="font-mono text-lg font-bold text-ink">
          <span className="text-primary">›</span> CodeReviewBot
        </span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/demo" className="text-muted transition-colors hover:text-ink">
            Demo
          </Link>
          <Link
            href="/login"
            className="rounded-md bg-primary px-3 py-1.5 font-medium text-background transition-colors hover:bg-primary-hover"
          >
            Sign in
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="hero-grid border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-primary">
            AI code review, senior level
          </p>
          <h1 className="text-4xl font-bold leading-tight text-ink sm:text-5xl">
            The senior dev review you never had
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            Paste code or connect a repo and Claude reviews it the way a good engineer would:
            real bugs, security holes, performance traps, naming and architecture, each with a fix.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/demo"
              className="rounded-md bg-primary px-6 py-3 font-semibold text-background transition-colors hover:bg-primary-hover"
            >
              Try it free, no signup →
            </Link>
            <Link
              href="/login"
              className="rounded-md border border-border px-6 py-3 font-semibold text-ink transition-colors hover:border-primary/40"
            >
              Connect GitHub
            </Link>
          </div>
          <p className="mt-4 font-mono text-xs text-subtle">
            3 free reviews on the demo · No card required
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              t: 'Paste or connect',
              d: 'Drop code into the in-browser editor, or install the GitHub App and let it watch your pull requests.',
            },
            {
              t: 'Claude reviews it',
              d: 'A score out of ten, a plain English summary, and every issue ranked from critical down to a nice to know.',
            },
            {
              t: 'See the fix',
              d: 'Each issue comes with a before and after diff, so you learn the fix, not just the flaw.',
            },
          ].map((step) => (
            <div key={step.t} className="rounded-lg border border-border bg-surface p-6">
              <h3 className="text-base font-semibold text-ink">{step.t}</h3>
              <p className="mt-2 text-sm text-muted">{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What it catches */}
      <section className="border-t border-border bg-surface/40">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="text-center text-2xl font-bold text-ink">More than a linter</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted">
            Linters catch syntax. CodeReviewBot catches the things a senior would flag in review.
          </p>
          <div className="mt-10 grid gap-x-10 gap-y-3 sm:grid-cols-2">
            <CheckItem>SQL injection, XSS and exposed secrets</CheckItem>
            <CheckItem>Logic bugs that only bite in production</CheckItem>
            <CheckItem>N+1 queries and other performance traps</CheckItem>
            <CheckItem>Missing error handling and edge cases</CheckItem>
            <CheckItem>Naming that will confuse the next reader</CheckItem>
            <CheckItem>Over-complex code begging to be simplified</CheckItem>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <h2 className="text-center text-2xl font-bold text-ink">Simple pricing</h2>
        <div className="mx-auto mt-10 grid max-w-3xl gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="font-semibold text-ink">Free</h3>
            <p className="mt-1 text-3xl font-bold text-ink">$0</p>
            <ul className="mt-4 space-y-2">
              <CheckItem>10 manual reviews a month</CheckItem>
              <CheckItem>5 automatic PR reviews</CheckItem>
              <CheckItem>30 days of history</CheckItem>
            </ul>
          </div>
          <div className="rounded-lg border border-primary/50 bg-surface p-6">
            <h3 className="font-semibold text-primary">Pro</h3>
            <p className="mt-1 text-3xl font-bold text-ink">
              {PRO_PRICE_LABEL}
            </p>
            <ul className="mt-4 space-y-2">
              <CheckItem>Unlimited manual and PR reviews</CheckItem>
              <CheckItem>History kept forever</CheckItem>
              <CheckItem>Refactored code on every review</CheckItem>
              <CheckItem>Per-repo custom review rules</CheckItem>
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-8 text-center text-sm text-subtle">
          <span className="font-mono">
            <span className="text-primary">›</span> CodeReviewBot
          </span>{' '}
          · A better first reviewer for every developer
        </div>
      </footer>
    </main>
  );
}
