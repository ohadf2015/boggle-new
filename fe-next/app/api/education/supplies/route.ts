import { NextResponse } from 'next/server';
import { supplyRegion } from '@/lib/education/teacherSupplies';
import { getSupplyCards } from '@/lib/education/teacherSuppliesFetch';

/** GET /api/education/supplies?locale=en: Shopli product cards for the teacher Home, [] when none. */
export async function GET(request: Request) {
  const region = supplyRegion(new URL(request.url).searchParams.get('locale') ?? '');
  const cards = region ? await getSupplyCards(region) : [];
  return NextResponse.json(
    { cards },
    { headers: { 'Cache-Control': cards.length ? 'public, max-age=3600, s-maxage=3600' : 'no-store' } },
  );
}
