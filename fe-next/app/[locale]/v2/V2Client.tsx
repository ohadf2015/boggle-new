'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { dialServer } from '@/components/v2/link/socketLink';

// Nothing of the game exists before the browser runs it, and no other page pays for its 3D code.
const V2App = dynamic(() => import('@/components/v2/V2App'), { ssr: false });

export default function V2Client({ locale, code }: { locale: string; code: string }) {
  const router = useRouter();
  return <V2App locale={locale} code={code} dial={dialServer} onExit={() => router.push(`/${locale}`)} />;
}
