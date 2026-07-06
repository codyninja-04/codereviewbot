import Link from 'next/link';
import { InstallGuide } from '@/components/github/InstallGuide';

export default function GithubSetupPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/github" className="text-sm text-muted transition-colors hover:text-ink">
          ← Back to GitHub
        </Link>
        <h1 className="mt-3 text-xl font-semibold text-ink">Connect GitHub</h1>
        <p className="mt-1 text-sm text-muted">
          Three steps and every pull request gets a review as a comment.
        </p>
      </div>

      <InstallGuide />

      <p className="mt-6 text-xs text-subtle">
        CodeReviewBot only reads the diffs on pull requests and posts its review as a comment. It
        never pushes code or changes your repository.
      </p>
    </div>
  );
}
