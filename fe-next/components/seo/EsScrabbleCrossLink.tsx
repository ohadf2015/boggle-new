import Link from 'next/link';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

type AnchorVariant = 'words' | 'anagram' | 'daily' | 'leaderboard' | 'blog' | 'home' | 'query';

interface Props {
  locale: string;
  anchorVariant: AnchorVariant;
  /** Exact-query anchor for GR #11111. Off by default so other anchors stay diverse. */
  queryAnchor?: boolean;
}

const ANCHORS: Record<AnchorVariant, { text: string; tagline: string }> = {
  words: {
    text: 'Juega Scrabble en español multijugador online',
    tagline: `Alternativa gratuita — sin descargas, hasta ${MAX_PLAYERS_PER_ROOM} jugadores en tiempo real`,
  },
  anagram: {
    text: 'Alternativa a Scrabble en línea — gratis y sin app',
    tagline: 'Forma palabras con tus amigos en tiempo real, directo desde el navegador',
  },
  daily: {
    text: 'Scrabble online en español — multijugador en tiempo real',
    tagline: `Partidas rápidas con 2-${MAX_PLAYERS_PER_ROOM} jugadores. Gratis. Sin descarga ni registro`,
  },
  leaderboard: {
    text: 'Scrabble competitivo online: sube en el ranking en tiempo real',
    tagline: `Compite con 2-${MAX_PLAYERS_PER_ROOM} jugadores en español. Rankings diarios, semanales y de todos los tiempos.`,
  },
  blog: {
    text: 'Prueba la alternativa a Scrabble multijugador en español',
    tagline: 'Crea sala, invita por enlace y juega gratis en tiempo real — sin descarga ni registro.',
  },
  home: {
    text: 'Jugar Scrabble Online Gratis en Español',
    tagline: 'Multijugador con amigos en tiempo real — sin registro, sin descarga. ¡Empieza ya!',
  },
  query: {
    text: 'scrabble online español multijugador',
    tagline: 'Crea sala, invita por enlace y juega en tiempo real — sin app, sin registro.',
  },
};

export function EsScrabbleCrossLink({ locale, anchorVariant, queryAnchor = false }: Props) {
  if (locale !== 'es') return null;
  const { text, tagline } = ANCHORS[anchorVariant];
  return (
    <aside className="my-8 rounded-neo-lg border-3 border-neo-black bg-neo-cream p-5 text-neo-black shadow-hard-xl">
      <Link
        href="/es/juego-de-palabras-multijugador"
        className="block group"
      >
        <h3 className="font-neo-display text-lg font-black text-neo-black underline decoration-neo-pink decoration-4 underline-offset-4">
          {text}
        </h3>
        <p className="mt-2 text-sm text-neo-black/80">{tagline}</p>
      </Link>
      {queryAnchor ? (
        <Link
          href="/es/juego-de-palabras-multijugador"
          className="mt-3 block text-sm font-bold text-neo-black underline decoration-neo-cyan decoration-2 underline-offset-4"
        >
          scrabble español online gratis sin registrarse
        </Link>
      ) : null}
    </aside>
  );
}
