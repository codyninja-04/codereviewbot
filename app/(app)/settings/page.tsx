import { createClient } from '@/lib/supabase/server';
import { SettingsForm } from '@/components/settings/SettingsForm';
import type { FocusArea } from '@/lib/types';

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('default_language, default_review_focus, receive_pr_reviews, github_username')
    .eq('user_id', user!.id)
    .single();

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-ink">Settings</h1>
        <p className="mt-1 text-sm text-muted">Defaults for new reviews and the PR bot.</p>
      </div>

      <div className="mb-6 rounded-lg border border-border bg-surface px-4 py-3 text-sm">
        <span className="text-muted">Signed in as </span>
        <span className="font-mono text-ink">
          {user?.email ?? profile?.github_username ?? 'you'}
        </span>
      </div>

      <SettingsForm
        initialLanguage={profile?.default_language || 'typescript'}
        initialFocus={(profile?.default_review_focus as FocusArea[]) || []}
        initialReceivePr={profile?.receive_pr_reviews ?? true}
      />
    </div>
  );
}
