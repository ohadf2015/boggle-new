import Link from 'next/link';
import type { ReactNode } from 'react';

const INLINE = /\[([^\]]+)\]\((https:\/\/[^)\s]+|\/[a-z][^)\s]*)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
const LINK_CLASS = 'font-semibold underline decoration-2 underline-offset-2 hover:text-neo-pink';

/** Inline markdown used in post bodies: links, **bold** and *emphasis*. */
export function BlogProse({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, label, href, bold, emphasis] = match;
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    if (bold) parts.push(<strong key={start}>{bold}</strong>);
    else if (emphasis) parts.push(<em key={start}>{emphasis}</em>);
    else if (href.startsWith('/')) parts.push(<Link key={start} href={href} className={LINK_CLASS}>{label}</Link>);
    else {
      parts.push(
        <a key={start} href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
          {label}
        </a>,
      );
    }
    last = start + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
