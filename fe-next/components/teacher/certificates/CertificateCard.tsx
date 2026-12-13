import { cn } from '@/lib/utils';
import type { Certificate, CertificateAward } from '@/lib/education/certificates/classCertificates';
import { certificateArt, certificateLines } from '@/lib/education/certificates/certificateCopy';

type Translate = (key: string, params?: Record<string, string | number>) => string;

const BAND: Record<CertificateAward, string> = {
  champion: 'bg-neo-lime',
  runnerUp: 'bg-neo-cyan',
  third: 'bg-neo-pink',
  mostImproved: 'bg-neo-purple',
  mostWords: 'bg-neo-cyan',
  longestWord: 'bg-neo-pink',
  sharpshooter: 'bg-neo-lime',
  rareWord: 'bg-neo-purple',
  explorer: 'bg-neo-cyan',
};

export interface CertificateCardProps {
  cert: Certificate;
  className: string;
  modeLabel: string;
  date: string;
  teacherName: string;
  language: string;
  t: Translate;
}

/**
 * One landscape certificate at 3:2, sized in container units so the screen preview and the
 * printed page (A4 or Letter) lay out the same.
 */
export function CertificateCard({ cert, className, modeLabel, date, teacherName, language, t }: CertificateCardProps) {
  const { title, stat } = certificateLines(cert, t, language);
  return (
    <li data-testid="certificate" data-cert-page="" className="list-none [container-type:inline-size] break-inside-avoid">
      <article className="relative flex aspect-[3/2] w-full flex-col overflow-hidden border-[0.9cqw] border-neo-black bg-neo-cream text-neo-black shadow-hard print:shadow-none">
        <header className={cn('relative flex h-[30%] shrink-0 flex-col justify-center gap-[0.8cqw] border-b-[0.7cqw] border-neo-black ps-[6cqw] pe-[31cqw]', BAND[cert.award])}>
          <p className="font-neo-display text-[2cqw] font-black uppercase tracking-[0.3em]">{t('teacher.certificates.kicker')}</p>
          <h2 className="font-neo-display text-[6.4cqw] font-black uppercase leading-none" dir="auto">{title}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element -- printed pages need the file itself, decoded before window.print() */}
          <img
            src={certificateArt(cert.award)}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            className="absolute -bottom-[14cqw] end-[3cqw] size-[26cqw] object-contain"
          />
        </header>
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-[1.4cqw] ps-[6cqw] pe-[31cqw]">
          <p className="font-neo-body text-[2.2cqw] font-bold uppercase tracking-widest text-neo-black/70">{t('teacher.certificates.presentedTo')}</p>
          <p className="font-neo-display text-[8cqw] font-black leading-[1.05] [overflow-wrap:anywhere]" dir="auto">
            {cert.name}
          </p>
          <p className="w-fit rounded-neo border-[0.4cqw] border-neo-black px-[1.6cqw] py-[0.6cqw] font-neo-display text-[2.8cqw] font-bold" dir="auto">
            {stat}
          </p>
          <p data-testid="certificate-context" className="font-neo-body text-[2.1cqw] font-bold text-neo-black/80" dir="auto">
            {modeLabel} · <bdi>{className}</bdi> · {date}
          </p>
        </div>
        <footer className="flex shrink-0 items-end justify-between gap-[4cqw] px-[6cqw] pb-[3.2cqw]">
          <div data-testid="certificate-teacher" className="w-[42%]">
            <div className="h-[3.5cqw] border-b-[0.35cqw] border-neo-black" />
            <p className="mt-[0.6cqw] font-neo-body text-[1.8cqw] font-bold" dir="auto">
              {t('teacher.certificates.teacherLine')}
              {teacherName ? <> · <bdi>{teacherName}</bdi></> : null}
            </p>
          </div>
          <p className="font-neo-display text-[1.7cqw] font-bold text-neo-black/70" dir="auto">{t('teacher.certificates.madeWith', { site: 'lexiclash.live' })}</p>
        </footer>
      </article>
    </li>
  );
}
