import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getGithubApp } from '@/lib/github/app-client';

// GitHub redirects here after a user installs the App. It carries an
// installation_id, which we look up to grab the account name and type, then link
// it to the signed in user so their PRs can be matched back to their plan.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const installationId = searchParams.get('installation_id');

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }
  if (!installationId) {
    return NextResponse.redirect(`${origin}/github?error=missing_installation`);
  }

  try {
    const app = getGithubApp();
    const { data: installation } = await app.octokit.request(
      'GET /app/installations/{installation_id}',
      { installation_id: parseInt(installationId, 10) }
    );

    const account = installation.account as { login?: string; type?: string } | null;

    await supabase.from('github_installations').upsert(
      {
        user_id: user.id,
        installation_id: installationId,
        account_name: account?.login ?? 'unknown',
        account_type: account?.type === 'Organization' ? 'Organization' : 'User',
        is_active: true,
      },
      { onConflict: 'installation_id' }
    );

    await supabase
      .from('user_profiles')
      .update({ github_app_installation_id: installationId })
      .eq('user_id', user.id);

    return NextResponse.redirect(`${origin}/github?installed=1`);
  } catch (err) {
    console.error('install handler failed', err);
    return NextResponse.redirect(`${origin}/github?error=install_failed`);
  }
}
