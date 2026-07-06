import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { createServiceClient } from '@/lib/supabase/server';

// Stripe tells us when a subscription starts, renews or ends. We verify the
// signature, then flip the user's plan and expiry to match. The service client
// is used because there is no signed in cookie on a Stripe callback.
export async function POST(request: Request) {
  const stripe = getStripe();
  const signature = request.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const body = await request.text();

  if (!signature || !secret) {
    return NextResponse.json({ error: 'Not configured' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error('stripe signature check failed', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = createServiceClient();

  async function setPlanByCustomer(customerId: string, plan: 'free' | 'pro', sub?: Stripe.Subscription) {
    // current_period_end has lived on both the subscription and its items across
    // API versions, so read whichever this SDK exposes without fighting the types.
    const anySub = sub as unknown as {
      current_period_end?: number;
      items?: { data?: Array<{ current_period_end?: number }> };
    };
    const periodEnd = anySub?.current_period_end ?? anySub?.items?.data?.[0]?.current_period_end;
    const expiresAt = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;

    await supabase
      .from('user_profiles')
      .update({
        plan,
        stripe_subscription_id: sub?.id ?? null,
        plan_expires_at: expiresAt,
      })
      .eq('stripe_customer_id', customerId);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerId = session.customer as string;
      if (session.subscription) {
        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        await setPlanByCustomer(customerId, 'pro', sub);
      }
      break;
    }
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      const active = sub.status === 'active' || sub.status === 'trialing';
      await setPlanByCustomer(sub.customer as string, active ? 'pro' : 'free', sub);
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      await setPlanByCustomer(sub.customer as string, 'free', sub);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
