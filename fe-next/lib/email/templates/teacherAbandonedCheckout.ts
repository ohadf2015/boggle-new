import { firstName } from './teacherEmailLayout';
import type { TeacherLocale } from '@/lib/education/types';
import { abandonedCheckoutUpgradeUrl, type CheckoutMode } from '@/lib/education/abandonedCheckout';
import { renderNeoEmail, type NeoAccent, type NeoArt } from '@/lib/email/kit/neoEmail';
import { ABANDONED_CHECKOUT_COPY, type AbandonedCheckoutEmailMode } from './teacherAbandonedCheckout.copy';

export type { AbandonedCheckoutEmailMode };


interface Args {
  full_name: string;
  locale: TeacherLocale;
  mode: AbandonedCheckoutEmailMode;
}

const CONTACT = 'lexiclash.game@gmail.com';

const LOOK: Record<AbandonedCheckoutEmailMode, { accent: NeoAccent; art: NeoArt }> = {
  paid: { accent: 'cyan', art: 'welcome' },
  trial: { accent: 'lime', art: 'welcome' },
  keep: { accent: 'purple', art: 'hourglass' },
  ended: { accent: 'pink', art: 'miss-you' },
};

export function teacherAbandonedCheckout({ full_name, locale, mode }: Args) {
  const c = ABANDONED_CHECKOUT_COPY[locale] || ABANDONED_CHECKOUT_COPY.en;
  const m = c.modes[mode];

  const html = renderNeoEmail({
    lang: locale,
    dir: c.dir,
    preheader: m.preheader,
    ...LOOK[mode],
    kicker: c.kicker,
    headline: m.headline,
    greeting: c.greeting(firstName(full_name) || full_name),
    blocks: [
      { type: 'p', text: m.lead, strong: true },
      { type: 'p', text: c.body },
      { type: 'callout', title: c.priceTitle, text: c.price },
      { type: 'p', text: c.ask },
    ],
    cta: { label: m.cta, href: abandonedCheckoutUpgradeUrl(locale) },
    signoff: c.signoff,
  });

  return { subject: m.subject, html, replyTo: CONTACT };
}
