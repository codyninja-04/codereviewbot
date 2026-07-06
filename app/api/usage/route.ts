import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUsage } from '@/lib/rate-limit/check-limit';
import type { Plan } from '@/lib/types';

// A small endpoint the account and billing pages poll to show "3 of 10 reviews
// used this month" without recomputing it in the client.
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('plan')
    .eq('user_id', user.id)
    .single();

  const plan = (profile?.plan ?? 'free') as Plan;
  const planType = plan === 'free' ? 'free' : plan === 'team' ? 'team' : 'pro';

  const usage = await getUsage(user.id, planType);

  return NextResponse.json({ plan, ...usage });
}
