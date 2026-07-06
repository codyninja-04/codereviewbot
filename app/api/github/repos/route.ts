import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getInstallationClient } from '@/lib/github/app-client';

// Lists the repositories the user's GitHub App installation can see. We read the
// installation id off their profile, then ask the App API on their behalf, so
// the token never leaves the server.
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const { data: install } = await supabase
    .from('github_installations')
    .select('installation_id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (!install) {
    return NextResponse.json({ repos: [] });
  }

  try {
    const octokit = await getInstallationClient(install.installation_id);
    const { data } = await octokit.request('GET /installation/repositories', {
      per_page: 100,
    });

    const repos = data.repositories.map((r) => ({
      id: r.id,
      full_name: r.full_name,
      language: r.language ?? null,
      private: r.private,
    }));

    return NextResponse.json({ repos });
  } catch (err) {
    console.error('list repos failed', err);
    return NextResponse.json({ error: 'Could not load repositories.' }, { status: 502 });
  }
}
