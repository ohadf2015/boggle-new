import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckList, CompareTable, CtaBand, FaqList, LandingButton, LandingHero, LandingPage, LinkPills, Section, TileGrid } from '@/components/landing/kit';
import { LANDING_ART } from '@/components/landing/kit/art';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ locale: string }>;
}

const BASE_URL = 'https://www.lexiclash.live';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { locale } = await params;
    const isSwedish = locale === 'sv';
    const pageUrl = `${BASE_URL}/sv/lexiclash-vs-wordfeud`;

    return {
        title: 'LexiClash vs Wordfeud — Vilket Ordspel Är Bäst 2026? | LexiClash',
        description: 'LexiClash vs Wordfeud i jämförelse: realtid kontra turordning, korta rundor istället för dagslånga matcher, 2-50 spelare, gratis i webbläsaren utan nedladdning. Se vilket ordspel som passar dig.',
        keywords: 'lexiclash vs wordfeud, wordfeud alternativ, gratis ordspel online, ordspel multiplayer, snabbt ordspel svenska, ordspel utan väntetid, bästa ordspelet 2026, ordspel i webbläsaren, alfapet alternativ',
        openGraph: {
            title: 'LexiClash vs Wordfeud — Realtid eller Turordning?',
            description: 'I Wordfeud turas ni om. I LexiClash spelar alla samtidigt, 2-50 spelare, utan nedladdning. Full jämförelse för svenska ordspelfans.',
            locale: 'sv_SE',
            type: 'website',
            url: pageUrl,
            images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Wordfeud jämförelse' }],
        },
        twitter: {
            card: 'summary_large_image',
            title: 'LexiClash vs Wordfeud — Vilket är bäst?',
            description: 'Ordspel i realtid med 2-50 spelare i webbläsaren. Full jämförelse mot Wordfeud.',
            images: [`${BASE_URL}/og-image-en.webp`],
        },
        alternates: {
            canonical: pageUrl,
            languages: {
                'x-default': pageUrl,
                sv: pageUrl,
                'sv-SE': pageUrl,
            },
        },
        robots: { index: isSwedish, follow: true },
    };
}

const faqs = [
    {
        q: 'Hur skiljer sig LexiClash från Wordfeud?',
        a: 'Wordfeud är turbaserat — du och din motståndare lägger ord i tur och ordning, ofta med dagar mellan dragen. LexiClash är synkront i realtid: alla spelare ser samma bokstavsrutnät samtidigt och letar ord parallellt. En runda tar en till tre minuter. Båda spelen är gratis att spela, men rytmen är helt olika.',
    },
    {
        q: 'Hur många kan spela LexiClash samtidigt?',
        a: `Mellan 2 och ${MAX_PLAYERS_PER_ROOM} spelare i samma rum. I Wordfeud möts två spelare, men du kan ha upp till 30 matcher igång samtidigt. LexiClash är byggt för fester, klassrum, kollegor på distans och familjekvällar — alla på samma rutnät.`,
    },
    {
        q: 'Behöver jag ladda ner en app?',
        a: 'Nej — LexiClash körs i webbläsaren. Det fungerar på iPhone, Android, surfplatta och dator utan installation. Du kan installera det som en Progressive Web App om du vill ha det på hemskärmen, men det är frivilligt. Wordfeud är en app för iPhone, iPad och Android.',
    },
    {
        q: 'Behöver jag ett konto?',
        a: 'Nej, du kan spela direkt som gäst. Inget Google-konto, inget Facebook-konto, ingen e-post krävs. Konto är valfritt och behövs bara om du vill spara framsteg och använda dem på flera enheter.',
    },
    {
        q: 'Är ordlistan lika omfattande som Wordfeud?',
        a: 'Vi har inte jämfört listorna ord för ord. LexiClash har en egen svensk ordlista som vi fyller på, och Wordfeud har en svensk ordbok bland sina tio språk. Ett ord som godkänns i det ena spelet kan alltså saknas i det andra.',
    },
    {
        q: 'Vad kostar LexiClash?',
        a: 'Gratis. Alla spellägen, dagliga utmaningar och flerspelarrum är öppna utan betalning. Vi visar annonser för att hålla det gratis, till exempel i menyer och mellan spel, men aldrig mitt i en flerspelarrunda. Det går inte att köpa fördelar för pengar. Mynt tjänar du genom att spela.',
    },
    {
        q: 'Kan jag spela mot vänner specifikt, eller bara slumpmässiga motståndare?',
        a: 'Båda. Skapa ett rum och dela koden på fyra tecken via SMS, WhatsApp eller QR-kod — dina vänner går med direkt. Du kan också gå med i öppna rum för att möta okända spelare. Fattas det folk kan bottar hoppa in, och de är märkta som bottar. Även i Wordfeud kan du spela mot vänner eller få en slumpad motståndare.',
    },
    {
        q: 'Finns det ett klassrumsläge för lärare?',
        a: 'Ja. LexiClash Education kräver ingen elevregistrering och eleverna spelar alltid gratis. För lärare är det 7 dagar gratis med kort, sedan $9 i månaden. Bygg egna ordlistor från läroplanen, kör ordförrådsdueller, följ elevernas framsteg på en lärarpanel. Lämpligt för svensktalande klassrum, ESL/SFI och språkundervisning.',
    },
    {
        q: 'Vad är skillnaden mellan Wordfeud, Alfapet och LexiClash?',
        a: 'Wordfeud och Alfapet bygger på samma idé som Scrabble: du lägger brickor på en spelplan och väntar på motståndarens drag. I LexiClash finns ingen spelplan och ingen tur. Alla letar ord i samma bokstavsrutnät samtidigt, och en runda är över på en till tre minuter.',
    },
];

const faqJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'sv-SE',
    url: `${BASE_URL}/sv/lexiclash-vs-wordfeud`,
    mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
});

export default async function LexiClashVsWordfeudPage({ params }: PageProps) {
    const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="sv" play={{ href: `/${locale}/multiplayer`, label: 'Spela LexiClash Gratis' }}>
      <script type="application/ld+json">{faqJsonLd}</script>

      <LandingHero
        eyebrow="LexiClash vs Wordfeud"
        title="LexiClash vs Wordfeud — Vilket Ordspel Passar Dig?"
        lead="Wordfeud är turbaserat: du lägger ett ord, motståndaren svarar när det passar. Perfekt för långsamma matcher."
        actions={
          <>
            <LandingButton href={`/${locale}/multiplayer`}>Spela LexiClash Gratis</LandingButton>
            <LandingButton href={`/${locale}/daily`} variant="secondary">Daglig Utmaning</LandingButton>
          </>
        }
        art={LANDING_ART.duel('Två LexiClash-maskotar möts i en ordduell')}
        artTone="cyan"
        more={
          <p>
            I LexiClash spelar alla samtidigt: 2-{MAX_PLAYERS_PER_ROOM} spelare på samma rutnät, och en runda tar en till tre minuter. Det är vi som gör LexiClash. Uppgifterna om Wordfeud kommer från spelets egen webbplats och appbutikerna, kontrollerade den 1 januari 2027.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education`, label: 'För Lärare' }]} />
      </LandingHero>

      <Section title="Sida Vid Sida">
        <CompareTable
          columns={['Funktion', 'LexiClash', 'Wordfeud']}
          rows={[
            ['Speltakt', 'Realtid (synkront)', 'Turbaserat'],
            ['Längd', '1-3 minuter per runda', 'Minuter eller timmar per drag, du väljer'],
            ['Antal spelare per rum', `2 till ${MAX_PLAYERS_PER_ROOM}`, '2 per match, upp till 30 matcher samtidigt'],
            ['Spelmekanik', 'Hitta ord på delat rutnät', 'Lägg ord på en spelplan med 15×15 rutor'],
            ['Svensk ordlista', 'Ja', 'Ja'],
            ['Konto krävs', 'Nej (valfritt)', 'Se appen'],
            ['Plattformar', 'Webb + Android', 'iPhone, iPad och Android'],
            ['Bjud in vänner', 'Kod på fyra tecken / QR / länk', 'Sök upp vänner i appen'],
            ['Pris', 'Gratis (annonser)', 'Gratis (annonser och köp i appen)'],
            ['Daglig utmaning', 'Ja (Word Hunt och Word Wheel)', 'Nämns inte'],
            ['Klassrumsläge', 'Ja, lärarpanel (7 dagar gratis med kort, sedan $9/mån)', 'Nämns inte'],
            ['Antal språk', '6 (EN, HE, SV, JA, ES, RU)', '10, bland annat alla nordiska utom isländska'],
          ]}
        />
      </Section>

      <Section title="Realtid Eller Turordning?">
        <TileGrid
          columns={2}
          items={[
            {
              tone: 'cyan',
              title: 'Wordfeud (Asynkron Turordning)',
              body: 'Du gör ditt drag, motståndaren gör sitt — kanske om en timme, kanske om tre dagar. För strategiska spelare är väntetiden faktiskt en del av charmen: du har gott om tid att hitta det perfekta ordet. För andra känns det utdraget. Wordfeud låter dig också blanda om spelplanens bonusrutor och chatta med motståndaren.',
            },
            {
              tone: 'pink',
              title: 'LexiClash (Synkron Realtid)',
              body: 'Alla spelare ser samma rutnät av slumpmässiga bokstäver. Klockan tickar. Du letar ord genom att koppla ihop intilliggande bokstäver — diagonalt, vertikalt, horisontellt. Längre ord = mer poäng. Flera ord i rad ger extrapoäng. När tiden är ute är rundan slut. Mer puls, mindre väntan. Bra för fester och pauser; sämre för "jag svarar imorgon när jag har tid"-stilen.',
            },
          ]}
        />
      </Section>

      <Section title="Vad Du Får I LexiClash">
        <TileGrid
          variant="paper"
          items={[
            { title: 'Daglig utmaning i Wordle-stil', body: 'Word Hunt Survival och Word Wheel är dagliga pussel som är lika för alla. Dela resultatet och håll din svit vid liv.' },
            { title: `Multiplayer för upp till ${MAX_PLAYERS_PER_ROOM} spelare`, body: 'Skapa ett rum, dela koden, få in hela klassen eller hela festen samtidigt på samma rutnät. Wordfeud spelar du en mot en.' },
            { title: 'Klassrumsläge för lärare', body: 'Egna ordlistor från läroplanen, ordförrådsdueller och en lärarpanel med elevernas framsteg. Gratis för elever, utan konto. Lärare provar 7 dagar gratis med kort, sedan $9 i månaden.' },
            { title: 'Hjärnträning: fyra korta övningar', body: 'Öva på snabbhet, minne, uppmärksamhet, kombos och ovanliga bokstäver när du vill spela själv.' },
            { title: '6 språk i samma app', body: 'Engelska, hebreiska (RTL), svenska, japanska, spanska, ryska. Användbart för språkstudier. Wordfeud har tio språk, bland annat norska, danska och finska som vi saknar.' },
            { title: 'Ingen registrering krävs', body: 'Klicka Spela, ange smeknamn, kör. Konto är valfritt och sparar dina framsteg mellan enheter.' },
          ]}
        />
      </Section>

      <Section title="När Du Ska Välja Vilket">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-cyan">Välj Wordfeud Om Du Vill:</h3>
            <CheckList
              items={[
                'Spela Scrabble-stil med taktisk planering',
                'Ha matcher som pågår i dagar — inget tidstryck',
                'Möta en specifik motståndare 1 mot 1',
                'Ha flera matcher igång samtidigt, upp till 30',
                'Ha en lugnare, eftertänksam ordspelupplevelse',
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-lime">Välj LexiClash Om Du Vill:</h3>
            <CheckList
              items={[
                'Spela en runda på ett par minuter',
                'Få med hela festen eller klassen, upp till 50 personer',
                'Spela direkt i webbläsaren utan att ladda ner',
                'Ha daglig utmaning med streaks (Wordle-stil)',
                'Använda klassrumsläge i undervisningen',
                'Spela på flera språk i samma app',
              ]}
            />
          </div>
        </div>
      </Section>

      <Section title="Vanliga Frågor">
        <FaqList items={faqs} />
      </Section>

      <Section title="Andra Jämförelser">
        <TileGrid
          variant="paper"
          items={[
            { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', body: 'Multiplayer vs 1 dagligt pussel' },
            { href: `/${locale}/lexiclash-vs-scrabble`, title: 'LexiClash vs Scrabble GO', body: 'Realtid vs turordning' },
            { href: `/${locale}/lexiclash-vs-cabanagrams`, title: 'LexiClash vs Cabanagrams', body: 'Delat rutnät vs personligt' },
          ]}
        />
      </Section>

      <CtaBand
        tone="pink"
        title="Sammanfattning"
        body={
          <div className="flex flex-col gap-3">
            <p>
              Gillar du långsam, taktisk Scrabble-stil mot en motståndare i taget ska du välja Wordfeud. Du får gott om tid för varje drag och kan ha många matcher igång samtidigt.
            </p>
            <p>
              LexiClash passar när ni är flera som vill spela samtidigt: korta rundor, 2-{MAX_PLAYERS_PER_ROOM} spelare i samma rum, ingen nedladdning och två dagliga pussel. De två går bra att kombinera. Wordfeud till morgonkaffet, LexiClash till festen.
            </p>
            <p>Båda är gratis att spela och båda har svenska ordlistor. Skillnaden är om du vill vänta på din tur eller spela samtidigt.</p>
          </div>
        }
        actions={<LandingButton href={`/${locale}/multiplayer`}>Prova LexiClash Nu — Gratis, Ingen Nedladdning</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
