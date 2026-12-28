import { CODE_RE, DAILY_GAMES, GAMES } from '@/shared/v2/types';
import V2Client from './V2Client';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ r?: string | string[]; daily?: string | string[]; game?: string | string[] }>;
}

export default async function V2Page({ params, searchParams }: Props) {
  const [{ locale }, { r, daily, game }] = await Promise.all([params, searchParams]);
  const code = typeof r === 'string' ? r.toUpperCase() : '';
  return <V2Client locale={locale} code={CODE_RE.test(code) ? code : ''} daily={DAILY_GAMES.find((g) => g === daily)} game={GAMES.find((g) => g === game)} />;
}
