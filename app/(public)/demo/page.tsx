import Link from 'next/link';
import { ReviewWorkbench } from '@/components/review/ReviewWorkbench';

// The demo is the whole acquisition loop: someone pastes code, the review blows
// them away, they sign up. Same engine as the real tool, just capped and with a
// sign up nudge instead of an upgrade one when the trial runs out.
export default function DemoPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-mono text-lg font-bold text-ink">
          <span className="text-primary">›</span> CodeReviewBot
        </Link>
        <Link
          href="/login"
          className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-background transition-colors hover:bg-primary-hover"
        >
          Sign in
        </Link>
      </header>

      <div className="mx-auto max-w-6xl px-6 pb-16">
        <div className="mb-6 rounded-lg border border-primary/30 bg-primary/[0.06] px-4 py-3 text-sm text-ink">
          You are in the free demo. Reviews are not saved. Paste some code and see what you get.
        </div>

        <ReviewWorkbench demo />
      </div>
    </main>
  );
}
