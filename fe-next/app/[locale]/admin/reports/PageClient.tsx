'use client';
import AdminPageShell from '@/components/admin/AdminPageShell';
import { PlayerReportsQueue } from '@/components/admin/reports/PlayerReportsQueue';

export function PageClient() {
  return (
    <AdminPageShell>
      <PlayerReportsQueue />
    </AdminPageShell>
  );
}
