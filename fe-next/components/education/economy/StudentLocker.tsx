'use client';

import { useEffect, useRef, useState } from 'react';
import { Package } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useChestLocker } from './useChestLocker';
import LockerGrid from './LockerGrid';

/** Locker chip for the student hub. Hidden until the student owns a chest item. */
export default function StudentLocker() {
  const { t } = useLanguage();
  const { items } = useChestLocker();
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const onPointer = (e: Event) => { if (!rootRef.current?.contains(e.target as Node)) close(); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  if (items.length === 0) return null;

  const toggle = () => {
    // Pinned to the viewport, not to the chip: the chip sits at a screen edge (the far end in RTL),
    // so a panel hung off it ran off the screen on a phone.
    if (!open && buttonRef.current) setTop(Math.round(buttonRef.current.getBoundingClientRect().bottom) + 8);
    setOpen((o) => !o);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        data-testid="student-locker"
        aria-expanded={open}
        onClick={toggle}
        className="inline-flex min-h-11 items-center gap-1 rounded-neo-lg border-2 border-neo-black bg-neo-cyan px-3 font-black text-neo-navy shadow-hard-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
      >
        <Package aria-hidden="true" className="h-5 w-5" />
        <span>{items.length}</span>
      </button>
      {open && (
        <div
          data-testid="student-locker-panel"
          style={{ top }}
          className="fixed inset-x-3 z-50 mx-auto max-h-[60dvh] w-auto max-w-xs overflow-y-auto rounded-neo border-3 border-edu-line bg-edu-surface p-3 text-edu-ink shadow-hard-xl"
        >
          <h3 className="mb-2 text-base font-bold">{t('economy.locker.title')}</h3>
          <LockerGrid items={items} />
        </div>
      )}
    </div>
  );
}
