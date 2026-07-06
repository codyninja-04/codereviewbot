import { createHmac, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { getPRDiff } from '@/lib/github/get-pr-diff';
import { postPRReviewComment } from '@/lib/github/post-review-comment';
import { reviewPRDiff } from '@/lib/claude/pr-reviewer';
import { CLAUDE_MODEL } from '@/lib/claude/client';
import { FREE_PR_LIMIT } from '@/lib/constants';

// Constant time compare so a mismatched signature does not leak timing. Returns
// false on any length mismatch rather than throwing.
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export async function POST(request: Request) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const signature = request.headers.get('x-hub-signature-256') ?? '';
  const body = await request.text();

  if (!secret) {
    console.error('GITHUB_WEBHOOK_SECRET not set');
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 });
  }

  const expected = 'sha256=' + createHmac('sha256', secret).update(body).digest('hex');
  if (!safeEqual(signature, expected)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = request.headers.get('x-github-event');
  const payload = JSON.parse(body);

  // We only care about a PR being opened or pushed to. Everything else is acked
  // and ignored so GitHub stops retrying.
  if (event !== 'pull_request') return NextResponse.json({ ok: true });
  if (!['opened', 'synchronize'].includes(payload.action)) {
    return NextResponse.json({ ok: true });
  }

  const { repository, pull_request, installation } = payload;
  const supabase = createServiceClient();

  const { data: githubInstall } = await supabase
    .from('github_installations')
    .select('user_id')
    .eq('installation_id', String(installation.id))
    .maybeSingle();

  if (!githubInstall) return NextResponse.json({ ok: true });

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('plan, receive_pr_reviews, reviews_this_month')
    .eq('user_id', githubInstall.user_id)
    .single();

  if (!profile?.receive_pr_reviews) return NextResponse.json({ ok: true });

  // Free tier gets a capped number of automatic PR reviews per month.
  if (profile.plan === 'free' && (profile.reviews_this_month || 0) >= FREE_PR_LIMIT) {
    return NextResponse.json({ ok: true });
  }

  const [owner, repo] = repository.full_name.split('/');

  // Fire and forget: GitHub wants a fast ack, the review runs after we respond.
  runPRReview({
    installationId: String(installation.id),
    owner,
    repo,
    prNumber: pull_request.number,
    prTitle: pull_request.title,
    prBody: pull_request.body || '',
    language: repository.language || 'javascript',
    userId: githubInstall.user_id,
  }).catch((err) => console.error('PR review failed', err));

  return NextResponse.json({ ok: true });
}

async function runPRReview(args: {
  installationId: string;
  owner: string;
  repo: string;
  prNumber: number;
  prTitle: string;
  prBody: string;
  language: string;
  userId: string;
}) {
  const supabase = createServiceClient();
  const { diff } = await getPRDiff(args.installationId, args.owner, args.repo, args.prNumber);

  // Nothing reviewable (docs only PR, generated files) so we skip quietly.
  if (!diff.trim()) return;

  const review = await reviewPRDiff({
    prTitle: args.prTitle,
    prDescription: args.prBody,
    diff,
    repoLanguage: args.language,
  });

  await postPRReviewComment(
    args.installationId,
    args.owner,
    args.repo,
    args.prNumber,
    review.pr_comment_markdown,
    review.overall_score
  );

  await supabase.from('code_reviews').insert({
    user_id: args.userId,
    language: args.language,
    code_snippet: diff.slice(0, 10000),
    overall_score: review.overall_score,
    overall_summary: review.overall_summary,
    issues: review.issues,
    is_pr_review: true,
    github_repo: `${args.owner}/${args.repo}`,
    github_pr_number: args.prNumber,
    model_used: CLAUDE_MODEL,
  });

  await supabase.rpc('increment_review_count', { user_uuid: args.userId });
}
