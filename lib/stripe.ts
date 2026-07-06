import Stripe from 'stripe';

// One Stripe client for checkout and the billing webhook. Lazy so the key only
// needs to exist when billing is actually touched.
let cached: Stripe | null = null;

export function getStripe(): Stripe {
  if (cached) return cached;
  // No apiVersion pinned on purpose: it defaults to the account's version, which
  // keeps this off the treadmill of bumping a literal every SDK release.
  cached = new Stripe(process.env.STRIPE_SECRET_KEY!);
  return cached;
}
