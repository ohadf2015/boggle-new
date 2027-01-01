import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { getExamPassProductId } from '@/lib/exams/server/pass';
import { ExamRequestError } from '@/lib/exams/server/service';
import { locales, type Locale } from '@/i18n/config';
import { getPolarClient } from '@/lib/polar';

/**
 * Buying an exam pass. Switched off until POLAR_EXAM_PASS_PRODUCT_ID is set.
 * Apart from Teacher Pro's checkout on purpose: that one turns away everybody
 * who isn't a teacher, and must keep doing so.
 */
export const POST = (request: NextRequest) =>
  examRoute(request, '/api/exams/pass/checkout', async ({ playerId, email, body }) => {
    const productId = getExamPassProductId();
    if (!productId) throw new ExamRequestError(503, 'pass_not_on_sale');
    const locale = locales.includes(body.locale as Locale) ? (body.locale as Locale) : 'he';
    const site = process.env.NEXT_PUBLIC_APP_URL || 'https://lexiclash.live';
    const { url } = await getPolarClient().createCheckout({
      userId: playerId, productId, email, locale, allowTrial: false, redirectUrl: `${site}/${locale}/admin/game-lab/exams`,
    });
    return { url };
  });
