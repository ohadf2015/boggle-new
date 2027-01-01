import Link from 'next/link';
import { Prose, Section } from '@/components/landing/kit';

/** The H2 and first sentence must contain the exact GSC query "scrabble online español multijugador". */
export function MultijugadorIntent({ locale }: { locale: string }) {
  return (
    <Section title="¿Qué es scrabble online español multijugador?">
      <Prose>
        <p>
          <strong>Scrabble online español multijugador</strong> es jugar una partida de palabras en español con
          otras personas a la vez, sin esperar turno. En LexiClash todos ven la misma
          cuadrícula y buscan palabras en tiempo real: 2 a 50 jugadores, rondas de 60 segundos, en el navegador.
        </p>
        <p>
          Pulsa Crear sala, pega el enlace en WhatsApp y tus amigos entran. Sin app, sin registrarse, con
          diccionario español (Ñ incluida). Si falta gente pueden entrar bots, que llevan su etiqueta.
        </p>
        <p>
          ¿Solo quieres practicar? Hay bots. ¿Prefieres jugar con gente?{' '}
          <Link href={`/${locale}/multiplayer`}>Abre el modo multijugador</Link> y comparte el enlace.
        </p>
      </Prose>
    </Section>
  );
}
