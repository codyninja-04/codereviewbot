import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GitHub sends the user back here after they approve sign in. We swap the code
// for a session, then stash the GitHub OAuth token and username on their profile
// so the app can list repos later. Everyone lands on the review page.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const errorDescription = searchParams.get('error_description');

  if (errorDescription) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(errorDescription)}`);
  }
  if (!code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('Sign in failed')}`);
  }

  const { session, user } = data;
  const meta = user.user_metadata ?? {};

  const updates: Record<string, unknown> = {
    github_username: meta.user_name ?? null,
    updated_at: new Date().toISOString(),
  };
  // The provider token is only handed to us right here, so save it now.
  if (session.provider_token) {
    updates.github_access_token = session.provider_token;
  }

  await supabase.from('user_profiles').update(updates).eq('user_id', user.id);

  return NextResponse.redirect(`${origin}/review`);
}
