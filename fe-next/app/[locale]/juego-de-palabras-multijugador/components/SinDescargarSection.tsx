import Link from 'next/link';
import { CompareTable, Prose, Section } from '@/components/landing/kit';
import { ES_DICT_FLOOR } from '../data';

/**
 * Competitor headings for "apalabrados online gratis sin descargar", answered
 * without a download how-to. Title and description are frozen.
 */
const QUERY = 'apalabrados online gratis sin descargar';

const MODES: { theirs: string; ours: string }[] = [
  { theirs: 'Modo clásico', ours: 'Sala en tiempo real, 2–50, ronda de 60 s' },
  { theirs: 'Adivina la palabra', ours: 'Rueda de palabras diaria' },
  { theirs: 'Jugar con amigos', ours: 'Un enlace de WhatsApp y entran todos' },
];

const H3 = 'font-neo-display text-xl font-bold';

export function SinDescargarSection({ locale }: { locale: string }) {
  return (
    <Section
      title={QUERY}
      intro={
        <>
          Apalabrados es una app con tablero y atril. LexiClash es otro juego de palabras que se abre en el navegador:{' '}
          <strong className="text-neo-white">{QUERY}</strong> aquí significa crear sala, mandar el enlace y jugar.
          Cero tienda, cero APK, cero cuenta.
        </>
      }
    >
      <div data-seo="sin-descargar" className="grid gap-8 lg:grid-cols-2">
        <div
          className="flex flex-col gap-3"
        >
          <h3 className={H3}>Requisitos: cero descarga</h3>
          <CompareTable
            highlight={2}
            columns={['Antes de la primera palabra', 'Apalabrados (app)', 'LexiClash']}
            rows={[
              ['Instalación', 'App de Google Play', 'Nada que instalar'],
              ['Precio', 'Gratis, con anuncios y compras', 'Gratis, con anuncios'],
              ['Cómo se juega', 'Tablero y atril de 7 fichas', 'Una cuadrícula para toda la sala'],
              ['Palabras en español', 'No lo indica su ficha', `${ES_DICT_FLOOR}+`],
            ]}
            caption={
              <>
                Datos de Apalabrados leídos el 1 ene 2027 en su ficha de Google Play. {ES_DICT_FLOOR}+ es una cifra
                redondeada a la baja de las palabras en español que acepta LexiClash. Crece cuando entra una
                palabra aprobada.
              </>
            }
          />
        </div>
        <div className="flex flex-col gap-3">
          <h3 className={H3}>Modos de Apalabrados, sin instalar la app</h3>
          <CompareTable
            columns={['Su modo', 'Aquí, sin descargar']}
            rows={MODES.map((row) => [row.theirs, row.ours])}
            captionHidden
            caption="Qué modo de Apalabrados cubre LexiClash sin descarga."
          />
        </div>
      </div>
      <Prose className="grid max-w-none gap-6 space-y-0 md:grid-cols-2">
        <div className="space-y-2">
          <h3>¿Se puede jugar en el ordenador sin descargar?</h3>
          <p>
            Sí. El mismo enlace abre en el escritorio, en el móvil y en la tablet. No hay versión de PC que
            instalar. Entra a <Link href={`/${locale}/multiplayer`}>la sala multijugador</Link>, pulsa Crear sala y
            pega el enlace. Quien no tenga la app también entra.
          </p>
        </div>
        <div className="space-y-2">
          <h3>Idiomas y puntos, sin la app</h3>
          <p>
            Español es uno de 6 idiomas del navegador (EN, HE, SV, JA, ES, RU). La Ñ se conserva. El valor de
            cada ficha en español está en la tabla de las 100 fichas más abajo — no hace falta la app para
            consultarlo, ni para jugarlo.
          </p>
        </div>
      </Prose>
    </Section>
  );
}
