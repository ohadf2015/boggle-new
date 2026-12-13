import type { LastGamePlayer } from '@/lib/supabase/analyticsLastGame';
import { buildCertificates, type Certificate } from './classCertificates';

export type ProSetState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; certificates: Certificate[] }
  | { status: 'error' };

export interface CertificateViewInput {
  players: LastGamePlayer[];
  fallbackName: string;
  entitlement: { hasPro: boolean; known: boolean; loading: boolean };
  proSet: ProSetState;
}

export interface CertificateView {
  podium: Certificate[];
  /** Students who played this game: the whole-class set's size. */
  classSize: number;
  /** The server's whole-class set, once a Pro teacher has it. */
  classSet: Certificate[] | null;
  /** Only a teacher confirmed free, with students left off the podium, sees the lock; an unread entitlement keeps the free set. */
  locked: boolean;
  classPending: boolean;
  classFailed: boolean;
}

export function certificateView({ players, fallbackName, entitlement, proSet }: CertificateViewInput): CertificateView {
  const pro = entitlement.hasPro && !entitlement.loading;
  const podium = buildCertificates({ players, set: 'podium', fallbackName });
  return {
    podium,
    classSize: players.length,
    classSet: pro && proSet.status === 'ready' ? proSet.certificates : null,
    locked: entitlement.known && !entitlement.loading && !entitlement.hasPro && players.length > podium.length,
    classPending: pro && (proSet.status === 'idle' || proSet.status === 'loading'),
    classFailed: pro && proSet.status === 'error',
  };
}
