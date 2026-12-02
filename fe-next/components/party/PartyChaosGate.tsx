'use client';

import dynamic from 'next/dynamic';
import { useAuth } from '@/contexts/AuthContext';

const PartyChaos = dynamic(() => import('./PartyChaos'), { ssr: false });

/** Beta: only admins see the slapstick layer, and nobody else downloads it. */
export function PartyChaosGate() {
  const { isAdmin } = useAuth();
  return isAdmin ? <PartyChaos /> : null;
}
