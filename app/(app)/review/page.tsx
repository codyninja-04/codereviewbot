import { createClient } from '@/lib/supabase/server';
import { ReviewWorkbench } from '@/components/review/ReviewWorkbench';
import type { FocusArea } from '@/lib/types';

// The main tool. It preloads the user's saved defaults (language and focus areas)
// so a returning user does not reset their preferences on every visit.
export default async function ReviewPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('default_language, default_review_focus')
    .eq('user_id', user!.id)
    .single();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-ink">Review code</h1>
        <p className="mt-1 text-sm text-muted">
          Paste code, add a line of context, and get a senior level review with fixes.
        </p>
      </div>

      <ReviewWorkbench
        defaultLanguage={profile?.default_language || 'typescript'}
        defaultFocus={(profile?.default_review_focus as FocusArea[]) || []}
      />
    </div>
  );
}
