import { LinkPills, Prose, Section } from '@/components/landing/kit';

/** WordCraft, the turn-based rack-and-board game, for searchers who want tiles rather than the shared live grid. */
export function FichasYAtrilSection({ locale }: { locale: string }) {
  return (
    <Section title="¿Prefieres fichas, atril y turnos? Juega a WordCraft">
      <div data-seo="fichas-y-atril" className="flex flex-col gap-5">
        <Prose>
          <p>
            Si lo que te gusta del Scrabble es colocar fichas en un tablero, en LexiClash tienes WordCraft. Te tocan
            fichas en un atril, normalmente siete, y por turnos vas cruzando palabras sobre el tablero. Se juega en
            español, gratis, en el navegador y sin registrarte.
          </p>
          <ul>
            <li>La Ñ vale 8 puntos y la Z, 10. Hay dos comodines. CH, LL y RR se forman con fichas sueltas.</li>
            <li>El tablero es de 11×11 en el móvil y de 13×13 en pantallas más grandes.</li>
            <li>
              Cada ficha que colocas conquista su casilla, y si cruzas una palabra del rival le quitas esas casillas.
              Gana quien tiene más casillas al final.
            </li>
          </ul>
          <p>
            No es Scrabble, y aquí no hay casillas de doble o triple. Puedes jugar contra el bot o con
            alguien a tu lado, compartiendo el móvil.
          </p>
        </Prose>
        <LinkPills
          items={[
            { href: `/${locale}/word-craft`, label: 'Jugar contra el bot' },
            { href: `/${locale}/word-craft?vs=human`, label: 'Dos jugadores en un móvil' },
          ]}
        />
      </div>
    </Section>
  );
}
