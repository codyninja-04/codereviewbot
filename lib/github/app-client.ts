import { App } from '@octokit/app';

// A single GitHub App instance, authenticated with the app's private key. From
// it we mint short lived per installation clients that can read PRs and post
// reviews on the repos a user granted access to. Kept lazy so a missing key in
// local dev does not crash an unrelated import.
let cached: App | null = null;

export function getGithubApp(): App {
  if (cached) return cached;

  const privateKey = (process.env.GITHUB_APP_PRIVATE_KEY || '').replace(/\\n/g, '\n');

  cached = new App({
    appId: process.env.GITHUB_APP_ID!,
    privateKey,
    webhooks: { secret: process.env.GITHUB_WEBHOOK_SECRET! },
  });

  return cached;
}

// A REST client scoped to one installation, which is how the App API grants
// access to a specific user or org's repositories.
export async function getInstallationClient(installationId: string) {
  const app = getGithubApp();
  return app.getInstallationOctokit(parseInt(installationId, 10));
}
