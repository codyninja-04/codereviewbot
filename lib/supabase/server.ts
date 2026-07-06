import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Server side Supabase client wired to the request cookies, so auth state
 * carries through server components, route handlers and server actions.
 */
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component where cookies are read only. The
            // middleware refreshes the session, so this is safe to ignore.
          }
        },
      },
    }
  );
}

/**
 * Service role client that bypasses RLS. Only ever used inside route handlers
 * that already established who the write is for, such as the GitHub webhook
 * that has no signed in cookie to lean on.
 */
export function createServiceClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: { getAll() { return []; }, setAll() {} },
    }
  );
}
