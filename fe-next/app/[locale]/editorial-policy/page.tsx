import type { Metadata } from 'next';
import Link from 'next/link';
import { LandingButton, LandingPage, Prose } from '@/components/landing/kit';
import { withBodyLocales } from '@/lib/seo/bodyLocales';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ locale: string }>;
}

const SITE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const url = `${SITE_URL}/${locale}/editorial-policy`;
  return withBodyLocales({
    title: 'Editorial Policy & Standards - LexiClash',
    description:
      'How LexiClash researches, writes, fact-checks, reviews and updates every article. Our editorial standards, sourcing policy, corrections process, and AI disclosure.',
    alternates: {
      canonical: url,
      languages: {
        'x-default': `${SITE_URL}/en/editorial-policy`,
        en: `${SITE_URL}/en/editorial-policy`,
        he: `${SITE_URL}/he/editorial-policy`,
        sv: `${SITE_URL}/sv/editorial-policy`,
        ja: `${SITE_URL}/ja/editorial-policy`,
        es: `${SITE_URL}/es/editorial-policy`,
      },
    },
    robots: { index: true, follow: true },
  }, '/editorial-policy', locale);
}

export default async function EditorialPolicyPage({ params }: PageProps) {
  const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="en" className="max-w-3xl gap-8 sm:gap-10">
      <header className="flex flex-col items-start gap-4 lg:pt-6">
        <h1 className="font-neo-display text-[2rem] font-bold leading-[1.1] text-balance sm:text-5xl">
          Editorial Policy &amp; Standards
        </h1>
        <p className="rounded-full border-2 border-neo-black bg-neo-yellow px-3 py-1 text-xs font-bold text-neo-black shadow-hard-sm">
          Last updated: January 1, 2027 · Ohad Fisher, editor
        </p>
      </header>

      <Prose paper className="max-w-none space-y-8">

        <Section title="Our Mission">
          <p>
            LexiClash publishes word-game guides, cognitive-science explainers, and language-learning
            research. Every article exists to help a real player improve, learn, or make a better
            decision — never just to rank in search engines. If a topic does not pass that test, we do
            not publish it.
          </p>
        </Section>

        <Section title="Who Writes for LexiClash">
          <p>
            <Link href={`/${locale}/about/ohad-fisher`}>Ohad Fisher</Link>, who founded and runs LexiClash, is the
            editor and is responsible for everything published here. Many articles compare LexiClash with other word
            games. LexiClash is our own product, so read those comparisons with that in mind.
          </p>
          <p>
            We do not accept paid placements, sponsored links or guest posts from agencies.
          </p>
        </Section>

        <Section title="How We Research">
          <ol>
            <li>
              <strong>Other games.</strong> Rules, prices and features are checked against the official site or store
              page of the game. They change, so check there before you pay for anything.
            </li>
            <li>
              <strong>Research claims.</strong> When an article says what a study found, we link the study or the
              institution that published it. Word games are not a medical treatment and we do not present them as one.
            </li>
            <li>
              <strong>Our own game.</strong> Rules, modes and limits are checked against the version you can play today.
            </li>
          </ol>
        </Section>

        <Section title="Fact-Checking &amp; Review">
          <p>
            Articles are reviewed when a game, a price or a study they rely on changes. The date on an article shows
            when its text was last revised.
          </p>
        </Section>

        <Section title="Sourcing &amp; Citations">
          <p>
            Sources appear as links in the text. We prefer the original paper or the official page to a summary of it.
            If you find a claim that should have a source and does not, tell us and we will add one or remove the claim.
          </p>
        </Section>

        <Section title="Use of AI">
          <p>
            We use AI tools to help draft, edit, translate and check articles. Ohad Fisher decides what is published
            and is responsible for errors, whichever tool was involved.
          </p>
        </Section>

        <Section title="Corrections Policy">
          <p>
            If you find an error, email <a href="mailto:lexiclash.game@gmail.com">lexiclash.game@gmail.com</a> with the address of the article and what is
            wrong. We correct confirmed errors in the article itself.
          </p>
        </Section>

        <Section title="Independence &amp; Funding">
          <p>
            LexiClash is paid for by Teacher Pro subscriptions, optional purchases in the game and advertising.
            Advertisers do not see articles before they are published and cannot ask for changes.
          </p>
        </Section>

        <Section title="Contact the Editorial Team">
          <p>
            Editor-in-chief:{' '}
            <a href="mailto:lexiclash.game@gmail.com">lexiclash.game@gmail.com</a>
            <br />
            General contact:{' '}
            <Link href={`/${locale}/contact`}>
              /contact
            </Link>
            <br />
            Author profile:{' '}
            <Link href={`/${locale}/about/ohad-fisher`}>
              Ohad Fisher
            </Link>
          </p>
        </Section>

      </Prose>

      <LandingButton href={`/${locale}/about`} variant="secondary" className="self-start">
        &larr; Back to About
      </LandingButton>
    </LandingPage>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
