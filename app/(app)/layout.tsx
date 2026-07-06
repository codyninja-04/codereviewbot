import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import type { Plan } from '@/lib/types';

// The shell around every signed in page. It guards auth once, here, so the pages
// underneath can assume there is a user. The profile it loads feeds the header's
// plan badge and usage counter.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('plan, reviews_this_month, github_username')
    .eq('user_id', user.id)
    .single();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          plan={(profile?.plan ?? 'free') as Plan}
          reviewsThisMonth={profile?.reviews_this_month ?? 0}
          githubUsername={profile?.github_username ?? null}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
