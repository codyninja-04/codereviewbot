import { createClient } from '@/lib/supabase/server';
import { UpgradeButton } from '@/components/billing/UpgradeButton';
import { LIMITS, PRO_PRICE_LABEL } from '@/lib/constants';
import type { Plan } from '@/lib/types';

function Feature({ children, on = true }: { children: React.ReactNode; on?: boolean }) {
  return (
    <li className="flex items-start gap-2 text-sm text-muted">
      <span className={on ? 'text-score-great' : 'text-subtle'}>{on ? '✓' : '·'}</span>
      <span>{children}</span>
    </li>
  );
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: { success?: string; canceled?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('plan, reviews_this_month, plan_expires_at')
    .eq('user_id', user!.id)
    .single();

  const plan = (profile?.plan ?? 'free') as Plan;
  const used = profile?.reviews_this_month ?? 0;
  const isPro = plan !== 'free';

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-ink">Billing</h1>
        <p className="mt-1 text-sm text-muted">Your plan and usage.</p>
      </div>

      {searchParams.success && (
        <div className="mb-4 rounded-lg border border-score-great/30 bg-score-great/[0.06] px-4 py-3 text-sm text-ink">
          You are on Pro now. Thanks for the support, reviews are unlimited from here.
        </div>
      )}
      {searchParams.canceled && (
        <div className="mb-4 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
          Checkout canceled. You are still on your current plan.
        </div>
      )}

      <div className="mb-6 rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted">Current plan</p>
            <p className="text-lg font-semibold text-ink">{isPro ? 'Pro' : 'Free'}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted">This month</p>
            <p className="tnum text-lg font-semibold text-ink">
              {used}
              {!isPro && ` / ${LIMITS.free}`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-6">
          <h3 className="font-semibold text-ink">Free</h3>
          <p className="mt-1 text-3xl font-bold text-ink">$0</p>
          <ul className="mt-4 space-y-2">
            <Feature>{LIMITS.free} manual reviews a month</Feature>
            <Feature>5 automatic PR reviews</Feature>
            <Feature>30 days of history</Feature>
            <Feature on={false}>Refactored code on every review</Feature>
          </ul>
        </div>

        <div className="rounded-lg border border-primary/50 bg-surface p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-primary">Pro</h3>
            <span className="rounded-full border border-primary/40 px-2 py-0.5 text-xs text-primary">
              {PRO_PRICE_LABEL}
            </span>
          </div>
          <p className="mt-1 text-3xl font-bold text-ink">{PRO_PRICE_LABEL}</p>
          <ul className="mt-4 space-y-2">
            <Feature>Unlimited manual and PR reviews</Feature>
            <Feature>History kept forever</Feature>
            <Feature>Refactored code on every review</Feature>
            <Feature>Per-repo custom review rules</Feature>
          </ul>

          <div className="mt-6">
            {isPro ? (
              <div className="rounded-md border border-border bg-raised px-4 py-2.5 text-center text-sm text-muted">
                You are on Pro. Thank you.
              </div>
            ) : (
              <UpgradeButton />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
