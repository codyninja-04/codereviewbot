import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, type PlanType } from '@/lib/rate-limit/check-limit';
import { reviewCode } from '@/lib/claude/code-reviewer';
import { CLAUDE_MODEL } from '@/lib/claude/client';
import { MAX_CODE_LENGTH } from '@/lib/constants';
import type { Plan } from '@/lib/types';

// The core endpoint. Anyone can call it: signed in users get their plan's quota
// and their review saved, anonymous demo users get a tiny trial keyed to their
// IP. The heavy lifting is one call to reviewCode, everything else is guarding
// the quota and persisting the result.
export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Work out the plan and the rate limit identity.
  let planType: PlanType = 'anonymous';
  let rateId: string;

  if (user) {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('plan')
      .eq('user_id', user.id)
      .single();
    const plan = (profile?.plan ?? 'free') as Plan;
    planType = plan === 'free' ? 'free' : plan === 'team' ? 'team' : 'pro';
    rateId = user.id;
  } else {
    // Fall back to the caller's IP so the demo trial is per visitor, not global.
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'anon';
    rateId = `anon:${ip}`;
  }

  const { allowed, remaining } = await checkRateLimit(rateId, planType);
  if (!allowed) {
    return NextResponse.json(
      {
        error: user
          ? 'Monthly review limit reached. Upgrade to Pro for unlimited reviews.'
          : 'Demo limit reached. Create a free account to keep reviewing.',
      },
      { status: 429 }
    );
  }

  let body: { code?: string; language?: string; context?: string | null; focusAreas?: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { code, language, context, focusAreas } = body;

  if (!code?.trim()) {
    return NextResponse.json({ error: 'No code provided' }, { status: 400 });
  }
  if (code.length > MAX_CODE_LENGTH) {
    return NextResponse.json(
      { error: `Code too long. Max ${MAX_CODE_LENGTH.toLocaleString()} characters.` },
      { status: 400 }
    );
  }

  const startTime = Date.now();

  try {
    const review = await reviewCode({
      code,
      language: language || 'javascript',
      context: context ?? null,
      focusAreas: focusAreas || [],
    });

    // Persist for signed in users and bump their usage counter.
    if (user) {
      await supabase.from('code_reviews').insert({
        user_id: user.id,
        language: language || 'javascript',
        code_snippet: code,
        context: context ?? null,
        focus_areas: focusAreas || [],
        overall_score: review.overall_score,
        overall_summary: review.overall_summary,
        issues: review.issues,
        refactored_code: review.refactored_code,
        review_duration_ms: Date.now() - startTime,
        model_used: CLAUDE_MODEL,
      });

      await supabase.rpc('increment_review_count', { user_uuid: user.id });
    }

    return NextResponse.json({ data: review, remaining });
  } catch (err) {
    console.error('review failed', err);
    return NextResponse.json({ error: 'Review failed. Please try again.' }, { status: 500 });
  }
}
