'use client';

import nextDynamic from 'next/dynamic';
import { useAuth } from '@/contexts/AuthContext';

const ClassSaveSheet = nextDynamic(() => import('./ClassSaveSheet'), { ssr: false, loading: () => null });

/** Keyed by the guest: a new student on this device starts with nothing open. */
export default function ClassSaveGate() {
  const { user } = useAuth();
  return user?.is_anonymous === true ? <ClassSaveSheet key={user.id} guestId={user.id} /> : null;
}
