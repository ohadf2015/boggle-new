'use client';

import { useEffect, useRef } from 'react';
import { useLinkStatus } from 'next/link';
import { Loader } from '@/components/ui/Loader';
import { cn } from '@/lib/utils';

/** Covers its Link with the loader while the next page is on its way. Takes no space. Pair with LINK_PENDING;
 * a see-through button passes the background behind it. */
export function LinkPendingMark({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  const mark = useRef<HTMLSpanElement>(null);

  // LINK_PENDING stops the pointer, not a repeated Enter: stopped at keydown, no click exists for trackers to count.
  useEffect(() => {
    const link = pending ? mark.current?.closest('a') : null;
    if (!link) return;
    const swallow = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
    };
    link.addEventListener('keydown', swallow);
    link.addEventListener('click', swallow);
    return () => {
      link.removeEventListener('keydown', swallow);
      link.removeEventListener('click', swallow);
    };
  }, [pending]);

  if (!pending) return null;
  return (
    <span
      ref={mark}
      data-link-pending
      aria-hidden
      className={cn('absolute inset-0 grid place-items-center overflow-hidden rounded-[inherit] bg-inherit', className)}
    >
      <Loader />
    </span>
  );
}
