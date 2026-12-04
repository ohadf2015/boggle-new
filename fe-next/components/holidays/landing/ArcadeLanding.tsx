import Image from 'next/image';
import Link from 'next/link';
import { LandingTopBar } from '@/components/landing/kit';
import { isPartyGame } from '@/lib/holidays/arcade/party/games';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import {
  arcadeGameHref,
  arcadeLandingHolidays,
  arcadeLandingJsonLd,
  type ArcadeLandingHoliday,
  type ArcadeLandingPage,
} from '@/lib/holidays/arcadeLanding';
import { arcadeLandingCopy, type ArcadeLandingCopy } from '@/lib/holidays/arcadeLandingCopy';
import { heroArt } from '@/lib/holidays/landing';
import { fill, formatLandingDate } from '@/lib/holidays/landingCopy';
import { FaqSection } from './HolidayLandingSections';
import { GamesSection, RelatedSection, StepsSection, orderGames } from './ArcadeLandingSections';
import LandingMascot from './LandingMascot';

interface Props {
  page: ArcadeLandingPage;
  now: Date;
}

const ACCENT = {
  hanukkah: { cta: 'bg-neo-holiday-blue text-neo-white', ring: 'border-neo-holiday-blue', chip: 'bg-neo-holiday-blue text-neo-white', spark: '/holidays/props-star.webp' },
  christmas: { cta: 'bg-neo-holiday-red text-neo-white', ring: 'border-neo-holiday-pine', chip: 'bg-neo-holiday-pine text-neo-white', spark: '/holidays/props-snowflake.webp' },
} as const;

const MASCOT = { hanukkah: '/holidays/m-hanukkah.webp', christmas: '/holidays/m-christmas.webp' } as const;

const BUTTON =
  'rounded-neo border-4 border-neo-black px-8 py-4 text-center text-lg font-black shadow-hard transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-pressed motion-reduce:transition-none';

const date = (d: string, copy: ArcadeLandingCopy) => formatLandingDate(d, copy.dateLocale);

/** A playable holiday wins, then one in its preview, then the one whose window comes soonest. */
function leadHoliday(hs: readonly ArcadeLandingHoliday[]): ArcadeLandingHoliday {
  const live = hs.find((h) => h.season.phase === 'live') ?? hs.find((h) => h.season.live);
  if (live) return live;
  const upcoming = hs.filter((h) => h.season.window).sort((a, b) => a.season.window!.start.localeCompare(b.season.window!.start));
  return upcoming[0] ?? hs[0];
}

function statusLine(copy: ArcadeLandingCopy, lead: ArcadeLandingHoliday): string {
  const win = lead.season.window;
  if (!win) return copy.offUnknown;
  const vars = { start: date(win.start, copy), end: date(win.end, copy) };
  if (lead.season.live) return fill(lead.season.phase === 'live' ? copy.liveBadge : copy.soonBadge, vars);
  return fill(copy.offBanner, vars);
}

function whenAnswer(copy: ArcadeLandingCopy, lead: ArcadeLandingHoliday): string {
  const win = lead.season.window;
  return win ? fill(copy.whenA, { start: date(win.start, copy), end: date(win.end, copy) }) : copy.whenUnknown;
}

interface Cta {
  href: string;
  label: string;
}

function ctas(page: ArcadeLandingPage, copy: ArcadeLandingCopy, lead: ArcadeLandingHoliday): { primary: Cta; tv: Cta | null } {
  const { locale } = page;
  const playable = lead.season.phase === 'live';
  if (!playable) return { primary: { href: `/${locale}${copy.ctaOffHref}`, label: copy.ctaOff }, tv: null };
  const classroom = page.kind === 'classroom';
  const games = orderGames(lead.games, classroom);
  const party: ArcadeGameId | undefined = games.find(isPartyGame);
  const tv = party ? { href: arcadeGameHref(locale, lead.holiday, party, true), label: copy.ctaTv } : null;
  if (classroom && tv) return { primary: tv, tv: null };
  const first = copy.ctaGame && games.includes(copy.ctaGame) ? copy.ctaGame : games[0];
  return { primary: { href: arcadeGameHref(locale, lead.holiday, first), label: copy.ctaPlay }, tv };
}

export default function ArcadeLanding({ page, now }: Props) {
  const { locale } = page;
  const copy = arcadeLandingCopy(page);
  const all = arcadeLandingHolidays(page, now);
  const lead = leadHoliday(all);
  // The holiday you can play right now leads the page, its art and its games list.
  const holidays = [lead, ...all.filter((h) => h !== lead)];
  const accent = ACCENT[lead.holiday];
  const hero = heroArt(lead.holiday);
  const faqs = [...copy.faqs, { q: copy.whenQ, a: whenAnswer(copy, lead) }];
  const names = Object.fromEntries(Object.entries(copy.games).map(([id, g]) => [id, g.name]));
  const { primary, tv } = ctas(page, copy, lead);
  const playable = lead.season.phase === 'live';

  return (
    <main dir={locale === 'he' ? 'rtl' : 'ltr'} lang={locale} className="min-h-screen bg-neo-navy text-neo-white">
      <script
        id={`ld-arcade-${page.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(arcadeLandingJsonLd(page, holidays, names, faqs)).replace(/</g, '\\u003c') }}
      />
      <LandingTopBar locale={locale} play={primary} />
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-2 sm:px-6">
        <section className={`relative overflow-hidden rounded-neo-xl border-4 ${accent.ring} bg-neo-navy shadow-hard-xl`}>
          <Image src={hero.url} alt="" width={hero.width} height={hero.height} priority sizes="(min-width: 1024px) 960px, 100vw" className="h-36 w-full object-cover sm:h-56" />
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:p-8">
            <div className="-mt-20 self-center sm:-mt-28 sm:self-auto">
              <LandingMascot src={MASCOT[lead.holiday]} label={copy.mascotLabel} sparkSrc={accent.spark} />
            </div>
            <div className="flex-1">
              <p
                data-testid="arcade-landing-status"
                data-phase={lead.season.phase}
                className={`mb-3 inline-block rounded-neo-pill border-2 border-neo-black px-3 py-1 text-sm font-bold shadow-hard-sm ${playable ? accent.chip : 'bg-neo-holiday-snow text-neo-navy'}`}
              >
                {statusLine(copy, lead)}
              </p>
              <h1 className="font-neo-display text-3xl font-black leading-tight sm:text-5xl">{page.h1}</h1>
            </div>
          </div>
          <div className="px-5 pb-6 sm:px-8 sm:pb-8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link data-testid="arcade-landing-cta" href={primary.href} className={`${BUTTON} ${accent.cta}`}>
                {primary.label}
              </Link>
              {tv && (
                <Link
                  data-testid="arcade-landing-tv"
                  href={tv.href}
                  className="rounded-neo border-4 border-neo-holiday-snow px-6 py-4 text-center font-bold text-neo-holiday-snow shadow-hard transition-[background-color] hover:bg-neo-holiday-snow/10"
                >
                  {tv.label}
                </Link>
              )}
            </div>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neo-gray-200">{copy.answer}</p>
          </div>
        </section>

        <GamesSection copy={copy} holidays={holidays} locale={locale} classroom={page.kind === 'classroom'} />
        <StepsSection copy={copy} />
        <FaqSection title={copy.faqTitle} faqs={faqs} />
        <RelatedSection copy={copy} locale={locale} />

        <section className="mt-12 rounded-neo-xl border-4 border-neo-black bg-neo-navy-light p-6 text-center shadow-hard-lg sm:p-10">
          <h2 className="font-neo-display text-2xl font-black sm:text-3xl">{copy.closingTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-neo-gray-200">{copy.closingBody}</p>
          <Link href={primary.href} className={`mt-6 inline-block ${BUTTON} ${accent.cta}`}>
            {primary.label}
          </Link>
        </section>
      </div>
    </main>
  );
}
