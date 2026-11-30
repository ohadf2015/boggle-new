'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { buildHomeWebMcpTools, getModelContext, registerWebMcpTools } from './webMcpTools';

/** Registers the homepage's WebMCP tools in browsers that support WebMCP. Renders nothing. */
export default function HomeWebMcpTools({ locale }: { locale: string }) {
  const router = useRouter();
  useEffect(() => {
    return registerWebMcpTools(getModelContext(), buildHomeWebMcpTools(locale, (href) => router.push(href)));
  }, [locale, router]);
  return null;
}
