import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import {
  computeSocialTier,
  resolveSocialCapabilities,
  type SocialCapabilities,
} from '@/lib/families/socialPolicy';

/**
 * Families Policy neutral age screen — persists a self-declared birth YEAR and
 * returns the resolved social tier + capabilities so the client can update UI.
 * Birth year (not full DOB) minimises child PII. Server is authoritative.
 */
const bodySchema = z.object({
  birthYear: z.number().int(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const parsed = bodySchema.safeParse(body);
    const currentYear = new Date().getUTCFullYear();
    const tier = parsed.success ? computeSocialTier(parsed.data.birthYear, currentYear) : 'unknown';
    if (!parsed.success || tier === 'unknown') {
      return NextResponse.json({ error: 'Invalid birth year' }, { status: 400 });
    }

    const { birthYear } = parsed.data;
    const nowIso = new Date().toISOString();

    const admin = createAdminClient();
    if (!admin) return NextResponse.json({ error: 'Failed to save age' }, { status: 500 });

    const { data: stored, error: readError } = await admin
      .from('profiles')
      .select('birth_year')
      .eq('id', user.id)
      .single();
    if (readError) {
      console.error('Failed to read profiles.birth_year:', readError);
      return NextResponse.json({ error: 'Failed to save age' }, { status: 500 });
    }
    const storedYear: number | null = stored?.birth_year ?? null;
    if (computeSocialTier(storedYear, currentYear) === 'child' && tier !== 'child') {
      return NextResponse.json({ error: 'Age can only be changed by support' }, { status: 403 });
    }

    // Only lands on the year that was checked above, so a parallel request cannot slip past the check.
    const write = admin
      .from('profiles')
      .update({ birth_year: birthYear, age_verified_at: nowIso, updated_at: nowIso })
      .eq('id', user.id);
    const { data: written, error } = await (
      storedYear === null ? write.is('birth_year', null) : write.eq('birth_year', storedYear)
    ).select('id');

    if (error) {
      console.error('Failed to update profiles.birth_year:', error);
      return NextResponse.json({ error: 'Failed to save age' }, { status: 500 });
    }

    if (!written?.length) {
      return NextResponse.json({ error: 'Age was changed by another request' }, { status: 409 });
    }

    const capabilities: SocialCapabilities = resolveSocialCapabilities(tier);

    return NextResponse.json({ success: true, tier, capabilities });
  } catch (err) {
    console.error('POST /api/account/age error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
