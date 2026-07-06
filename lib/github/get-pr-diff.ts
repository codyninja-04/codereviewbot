import { getInstallationClient } from './app-client';

// Only source files are worth a review. Lockfiles, images and build output just
// waste tokens and noise up the comment.
const REVIEWABLE = /\.(ts|tsx|js|jsx|py|go|java|rb|php|rs|swift|kt|c|cpp|cs)$/;

export interface PRFile {
  filename: string;
  additions: number;
  deletions: number;
  patch: string | undefined;
}

// Pull the reviewable slice of a PR and stitch the patches into one diff string
// for Claude, with a per file header so line references stay meaningful. We go
// through octokit.request rather than the rest plugin so the code does not lean
// on a plugin the App's base client may not carry.
export async function getPRDiff(
  installationId: string,
  owner: string,
  repo: string,
  prNumber: number
): Promise<{ diff: string; files: PRFile[] }> {
  const octokit = await getInstallationClient(installationId);

  const { data: files } = await octokit.request(
    'GET /repos/{owner}/{repo}/pulls/{pull_number}/files',
    { owner, repo, pull_number: prNumber, per_page: 100 }
  );

  const reviewableFiles = files.filter(
    (f) => f.patch && REVIEWABLE.test(f.filename) && f.status !== 'removed'
  );

  const diff = reviewableFiles
    .map((f) => `// File: ${f.filename} (+${f.additions} -${f.deletions})\n${f.patch}`)
    .join('\n\n---\n\n');

  return {
    diff,
    files: reviewableFiles.map((f) => ({
      filename: f.filename,
      additions: f.additions,
      deletions: f.deletions,
      patch: f.patch,
    })),
  };
}
