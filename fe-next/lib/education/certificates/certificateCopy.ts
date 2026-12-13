import { EDU_MASCOT, type EduMascotPose } from '@/lib/education/mascotArt';
import { pluralKeyOf } from '@/lib/i18n/pluralKey';
import type { Certificate, CertificateAward } from './classCertificates';

type Translate = (key: string, params?: Record<string, string | number>) => string;

const ART: Record<CertificateAward, EduMascotPose> = {
  champion: 'podium',
  runnerUp: 'endOfYear',
  third: 'success',
  mostImproved: 'earlyFinisher',
  mostWords: 'reviewTest',
  longestWord: 'spellingBee',
  sharpshooter: 'tip',
  rareWord: 'esl',
  explorer: 'welcome',
};

export const CERTIFICATE_AWARDS = Object.keys(ART) as CertificateAward[];

export function certificateArt(award: CertificateAward): string {
  return EDU_MASCOT[ART[award]];
}

const STAT = 'teacher.certificates.stat';

export function certificateLines(cert: Certificate, t: Translate, language: string): { title: string; stat: string } {
  const title = t(`teacher.certificates.award.${cert.award}`);
  const { stat } = cert;
  switch (stat.kind) {
    case 'score':
    case 'words':
      return { title, stat: t(pluralKeyOf(`${STAT}.${stat.kind}`, stat.value, language), { count: stat.value }) };
    case 'word':
      return { title, stat: t(`${STAT}.${cert.award === 'rareWord' ? 'rareWord' : 'longestWord'}`, { word: stat.value }) };
    case 'accuracy':
    case 'gain':
      return { title, stat: t(`${STAT}.${stat.kind}`, { count: stat.value }) };
    case 'played':
      return { title, stat: t(`${STAT}.played`) };
  }
}
