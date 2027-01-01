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
    const isSpanish = locale === 'es';
    const pageUrl = `${BASE_URL}/es/lexiclash-vs-apalabrados`;

    return {
        title: 'LexiClash vs Apalabrados — ¿Cuál Juego de Palabras Es Mejor 2026?',
        description: 'LexiClash vs Apalabrados comparados: tiempo real contra por turnos, rondas cortas en lugar de partidas de días, 2-50 jugadores, gratis en el navegador sin descargar. Una alternativa a Apalabrados para jugar en grupo.',
        keywords: 'lexiclash vs apalabrados, alternativa apalabrados, juego de palabras gratis, juego de palabras multijugador online, juego de palabras tiempo real, mejor juego de palabras 2026, juegos de palabras navegador, words with friends español',
        openGraph: {
            title: 'LexiClash vs Apalabrados — ¿Tiempo Real o Por Turnos?',
            description: 'En Apalabrados se juega por turnos. En LexiClash juegan todos a la vez, 2-50 jugadores, sin descarga. Comparación completa para fans hispanohablantes.',
            locale: 'es_ES',
            type: 'website',
            url: pageUrl,
            images: [{ url: `${BASE_URL}/og-image-en.webp`, width: 1200, height: 630, alt: 'LexiClash vs Apalabrados comparación' }],
        },
        twitter: {
            card: 'summary_large_image',
            title: 'LexiClash vs Apalabrados — ¿Cuál es mejor?',
            description: 'Juego de palabras multijugador en tiempo real, 2-50 jugadores en el navegador. Comparación completa con Apalabrados.',
            images: [`${BASE_URL}/og-image-en.webp`],
        },
        alternates: {
            canonical: pageUrl,
            languages: {
                'x-default': pageUrl,
                es: pageUrl,
                'es-ES': pageUrl,
                'es-MX': pageUrl,
                'es-AR': pageUrl,
                'es-CO': pageUrl,
                'es-US': pageUrl,
            },
        },
        robots: { index: isSpanish, follow: true },
    };
}

const faqs = [
    {
        q: '¿En qué se diferencia LexiClash de Apalabrados?',
        a: 'Apalabrados es por turnos — tú juegas, tu rival juega, a veces con horas o días entre cada movimiento. LexiClash es sincronizado en tiempo real: todos los jugadores ven la misma cuadrícula de letras simultáneamente y buscan palabras a la vez. Una ronda dura de uno a tres minutos. Ambos se pueden jugar gratis, pero el ritmo de juego es completamente distinto.',
    },
    {
        q: '¿Cuántos jugadores pueden jugar a LexiClash a la vez?',
        a: `De 2 a ${MAX_PLAYERS_PER_ROOM} jugadores en la misma sala. En Apalabrados te enfrentas a un rival por partida. LexiClash está pensado para fiestas, aulas, equipos remotos y reuniones familiares — todos en la misma cuadrícula al mismo tiempo.`,
    },
    {
        q: '¿Necesito descargar una aplicación?',
        a: 'No — LexiClash funciona en el navegador. Compatible con iPhone, Android, tableta y escritorio sin instalación. Puedes instalarlo como Progressive Web App si quieres tenerlo en la pantalla de inicio, pero es opcional. Apalabrados es una app para iPhone, iPad y Android.',
    },
    {
        q: '¿Necesito una cuenta?',
        a: 'No, puedes jugar como invitado al instante. Sin cuenta de Google, sin Facebook, sin correo electrónico. La cuenta es opcional y solo sirve para guardar tu progreso y usarlo en varios dispositivos.',
    },
    {
        q: '¿El diccionario en español es completo?',
        a: 'LexiClash tiene su propia lista de palabras en español, y la vamos ampliando. No la hemos comparado palabra por palabra con la de Apalabrados, así que una palabra que vale en un juego puede faltar en el otro. Si echas de menos alguna, escríbenos y la revisamos.',
    },
    {
        q: '¿Cuánto cuesta LexiClash?',
        a: 'Gratis. Todos los modos de juego, desafíos diarios y salas multijugador están abiertos sin pago. Mostramos anuncios para mantenerlo gratis, por ejemplo en los menús y entre partidas, pero nunca en mitad de una ronda multijugador. No se pueden comprar ventajas con dinero. Las monedas se ganan jugando.',
    },
    {
        q: '¿Puedo jugar específicamente con amigos o solo contra desconocidos?',
        a: 'Ambas opciones. Crea una sala y comparte el código de 6 caracteres por WhatsApp, SMS o código QR — tus amigos entran al instante. También puedes unirte a salas públicas para enfrentarte a jugadores aleatorios. Si falta gente pueden entrar bots, y aparecen marcados como bots. En Apalabrados también puedes jugar con amigos o contra rivales al azar.',
    },
    {
        q: '¿Hay un modo aula para profesores?',
        a: 'Sí. LexiClash Education no pide registro a los alumnos, que siempre juegan gratis; para profesores son 7 días gratis con tarjeta y después $9 al mes. Crea listas de vocabulario propias, ejecuta duelos de vocabulario, sigue el progreso de los estudiantes en un panel docente. Ideal para aulas hispanohablantes, ESL/ELE y enseñanza de idiomas.',
    },
    {
        q: '¿Se puede jugar a Apalabrados online gratis sin descargar nada?',
        a: 'Apalabrados está pensado para su app de móvil. Si lo que quieres es una partida de palabras con amigos en el navegador, sin instalar nada y sin registrarte, LexiClash se abre en cualquier móvil u ordenador: creas una sala, mandas el enlace y jugáis todos a la vez.',
    },
];

const faqJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'es-ES',
    url: `${BASE_URL}/es/lexiclash-vs-apalabrados`,
    mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
});

export default async function LexiClashVsApalabradosPage({ params }: PageProps) {
    const { locale } = await params;

  return (
    <LandingPage locale={locale} lang="es" play={{ href: `/${locale}/multiplayer`, label: 'Jugar LexiClash Gratis' }}>
      <script type="application/ld+json">{faqJsonLd}</script>

      <LandingHero
        eyebrow="LexiClash vs Apalabrados"
        title="LexiClash vs Apalabrados — ¿Cuál Juego de Palabras Te Conviene?"
        lead="Apalabrados se juega por turnos: colocas una palabra y tu rival responde cuando puede. Perfecto para partidas sin prisa."
        actions={
          <>
            <LandingButton href={`/${locale}/multiplayer`}>Jugar LexiClash Gratis</LandingButton>
            <LandingButton href={`/${locale}/daily`} variant="secondary">Desafío Diario</LandingButton>
          </>
        }
        art={LANDING_ART.duel('Dos mascotas de LexiClash en un duelo de palabras')}
        artTone="yellow"
        more={
          <p>
            En LexiClash juegan todos a la vez: 2-{MAX_PLAYERS_PER_ROOM} jugadores en la misma cuadrícula, en rondas de uno a tres minutos. LexiClash lo hacemos nosotros. Los datos de Apalabrados vienen de sus fichas en las tiendas de apps, consultadas el 1 de enero de 2027.
          </p>
        }
      >
        <LinkPills items={[{ href: `/${locale}/education`, label: 'Para Profesores' }]} />
      </LandingHero>

      <Section title="Lado a Lado">
        <CompareTable
          columns={['Característica', 'LexiClash', 'Apalabrados']}
          rows={[
            ['Ritmo de juego', 'Tiempo real (sincrónico)', 'Por turnos'],
            ['Duración', 'De 1 a 3 minutos por ronda', 'Según lo que tarde cada turno'],
            ['Jugadores por sala', `2 a ${MAX_PLAYERS_PER_ROOM}`, '2 por partida'],
            ['Mecánica de juego', 'Cuadrícula compartida, conectar letras', 'Tablero con fichas, estilo Scrabble'],
            ['Cuenta requerida', 'No (opcional)', 'Consulta la app'],
            ['Plataformas', 'Web + Android', 'iPhone, iPad y Android'],
            ['Invitar amigos', 'Código de 6 caracteres / QR / enlace', 'Desde la app'],
            ['Precio', 'Gratis (con anuncios)', 'Gratis (con anuncios y compras)'],
            ['Potenciadores', 'No se venden', 'Se compran en la tienda del juego'],
            ['Desafío diario', 'Sí (Word Hunt y Word Wheel)', 'No se menciona'],
            ['Modo aula', 'Sí, panel docente (7 días gratis con tarjeta, después $9/mes)', 'No se menciona'],
            ['Idiomas disponibles', '6 (ES, EN, HE, SV, JA, RU)', 'Más de 10, según el App Store'],
          ]}
        />
      </Section>

      <Section title="¿Tiempo Real O Por Turnos?">
        <TileGrid
          columns={2}
          items={[
            {
              tone: 'cyan',
              title: 'Apalabrados (Asíncrono Por Turnos)',
              body: 'Tú haces tu jugada, tu rival la suya — quizás en una hora, quizás en tres días. Para jugadores estratégicos la espera es parte del encanto: tienes tiempo para encontrar la palabra perfecta. Para otros se vuelve eterno. También tiene potenciadores y un reto de adivinar la palabra a partir de una imagen.',
            },
            {
              tone: 'pink',
              title: 'LexiClash (Sincronizado En Tiempo Real)',
              body: 'Todos los jugadores ven la misma cuadrícula de letras aleatorias. El reloj corre. Buscas palabras conectando letras adyacentes — diagonal, vertical, horizontal. Palabras más largas = más puntos. Encadenar palabras da puntos extra. Cuando se acaba el tiempo, termina la ronda. Más adrenalina y menos espera. Genial para fiestas y descansos; menos adecuado para el estilo "respondo cuando tenga tiempo mañana".',
            },
          ]}
        />
      </Section>

      <Section title="Lo Que Encuentras En LexiClash">
        <TileGrid
          variant="paper"
          items={[
            { title: 'Desafío Diario Estilo Wordle', body: 'Word Hunt Survival y Word Wheel son puzles diarios iguales para todos. Comparte el resultado y mantén tu racha.' },
            { title: `Multijugador Para Hasta ${MAX_PLAYERS_PER_ROOM} Personas`, body: 'Crea una sala, comparte el código, mete a toda la clase o toda la fiesta a la vez en la misma cuadrícula. En Apalabrados juegas uno contra uno.' },
            { title: 'Modo Aula Para Profesores', body: 'Listas de vocabulario propias del programa, duelos léxicos, panel docente con progreso. Gratis para los alumnos, sin registro. El profesor prueba 7 días gratis con tarjeta y después paga $9 al mes.' },
            { title: 'Gimnasio Mental: cuatro ejercicios cortos', body: 'Practica velocidad, memoria, atención, combos y letras raras cuando quieras jugar por tu cuenta.' },
            { title: 'Seis Idiomas', body: 'Español, inglés, hebreo, sueco, japonés y ruso. Cada sala se juega en un idioma, y cada uno tiene su propia lista de palabras.' },
            { title: 'Sin Registro Obligatorio', body: 'Pulsa Jugar, escribe un alias, listo. La cuenta es opcional y guarda tu progreso entre dispositivos.' },
          ]}
        />
      </Section>

      <Section title="Cuándo Elegir Cada Uno">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-cyan">Elige Apalabrados Si Quieres:</h3>
            <CheckList
              items={[
                'Jugar estilo Scrabble con planificación táctica',
                'Partidas que duran días — sin presión de tiempo',
                'Enfrentarte a un rival concreto 1 contra 1',
                'Usar potenciadores y casillas multiplicadoras',
                'Una experiencia más pausada y reflexiva',
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="font-neo-display text-xl font-bold text-neo-lime">Elige LexiClash Si Quieres:</h3>
            <CheckList
              items={[
                'Una ronda de un par de minutos',
                'Reunir a toda la fiesta o la clase, hasta 50 personas',
                'Jugar directo en el navegador sin descargar',
                'Desafío diario con rachas (estilo Wordle)',
                'Usar modo aula para enseñar vocabulario',
                'Jugar en varios idiomas en la misma app',
              ]}
            />
          </div>
        </div>
      </Section>

      <Section title="Preguntas Frecuentes">
        <FaqList items={faqs} />
      </Section>

      <Section title="Otras Comparaciones">
        <TileGrid
          variant="paper"
          items={[
            { href: `/${locale}/lexiclash-vs-wordle`, title: 'LexiClash vs Wordle', body: 'Multijugador vs un puzle diario' },
            { href: `/${locale}/lexiclash-vs-scrabble`, title: 'LexiClash vs Scrabble GO', body: 'Tiempo real vs por turnos' },
            { href: `/${locale}/lexiclash-vs-cabanagrams`, title: 'LexiClash vs Cabanagrams', body: 'Cuadrícula compartida vs personal' },
          ]}
        />
        <p className="mt-5 text-lg">
          ¿Te has quedado con siete fichas y ninguna idea? Aquí puedes{' '}
          <Link href={`/${locale}/tools/word-solver`} className="font-bold underline decoration-2 underline-offset-4">
            buscar palabras con tus letras en desorden
          </Link>
          .
        </p>
      </Section>

      <CtaBand
        tone="pink"
        title="Resumen"
        body={
          <div className="flex flex-col gap-3">
            <p>
              Si te gusta el estilo Scrabble pausado y táctico contra un rival concreto, elige Apalabrados. Tienes todo el tiempo que quieras para cada jugada, y el tablero premia una buena colocación.
            </p>
            <p>
              LexiClash va mejor cuando sois varios y queréis jugar a la vez: rondas cortas, 2-{MAX_PLAYERS_PER_ROOM} jugadores en la misma sala, sin descargas y con dos puzles diarios. Puedes usar los dos. Apalabrados con el café de la mañana, LexiClash en la fiesta.
            </p>
            <p>Los dos se pueden jugar gratis y en español. La diferencia es si prefieres esperar tu turno o jugar todos a la vez.</p>
          </div>
        }
        actions={<LandingButton href={`/${locale}/multiplayer`}>Jugar LexiClash Ahora — Gratis, Sin Descarga</LandingButton>}
        art={LANDING_ART.trophy('')}
      />
    </LandingPage>
  );
}
