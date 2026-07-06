import { getInstallationClient } from './app-client';

// Post the finished review back onto the pull request as a review. A weak score
// requests changes, a healthy one is left as a plain comment so the bot never
// blocks a good PR.
export async function postPRReviewComment(
  installationId: string,
  owner: string,
  repo: string,
  prNumber: number,
  reviewMarkdown: string,
  overallScore: number
): Promise<void> {
  const octokit = await getInstallationClient(installationId);

  const scoreEmoji = overallScore >= 8 ? '✅' : overallScore >= 6 ? '⚠️' : '❌';
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://codereviewbot.dev';

  const body = `## 🤖 CodeReviewBot Analysis ${scoreEmoji}

**Score: ${overallScore}/10**

${reviewMarkdown}

---
*Powered by [CodeReviewBot](${appUrl}) — AI code reviews for every PR*`;

  await octokit.request('POST /repos/{owner}/{repo}/pulls/{pull_number}/reviews', {
    owner,
    repo,
    pull_number: prNumber,
    event: overallScore >= 7 ? 'COMMENT' : 'REQUEST_CHANGES',
    body,
  });
}
