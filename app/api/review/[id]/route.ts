import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Fetch a single past review. RLS already scopes this to the owner, so a bad id
// or someone else's review simply comes back empty.
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('code_reviews')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Review not found' }, { status: 404 });
  }

  return NextResponse.json({ review: data });
}
