'use client';
import AdminPageShell from '@/components/admin/AdminPageShell';
import { SchoolLeadsQueue } from '@/components/admin/SchoolLeadsQueue';

export function PageClient() {
  return (
    <AdminPageShell notifications={false}>
      <SchoolLeadsQueue />
    </AdminPageShell>
  );
}
