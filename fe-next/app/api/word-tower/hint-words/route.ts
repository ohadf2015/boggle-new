import { NextResponse } from 'next/server';
import { loadCommonWords } from '@/lib/adventure/play/commonWords';

const LANGUAGES = new Set(['en', 'he', 'sv', 'ja', 'es', 'ru']);

/** Everyday words the tower's stuck hint prefers. Static per language. */
export async function GET(req: Request) {
  const lang = new URL(req.url).searchParams.get('lang') ?? 'en';
  const words = LANGUAGES.has(lang) ? await loadCommonWords(lang) : [];
  return NextResponse.json({ words }, { headers: { 'Cache-Control': 'public, max-age=86400' } });
}
