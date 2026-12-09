'use client';

/**
 * AdminPageShell — the shared chrome for every /admin page.
 *
 * Two dozen admin PageClients used to hand-roll the same block: auth guard
 * (with the profile-still-loading gap that used to bounce real admins home),
 * Header, AdminSubNav, sidebar + main, AdminBottomNav. This is that block once.
 * Pages pass only their <main> children.
 */

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AdminChrome } from '@/components/admin/AdminChrome';

export function AdminPageShell({ children, notifications = true }: { children: ReactNode; notifications?: boolean }) {
  const { user, profile, isAdmin, loading } = useAuth();
  const { language } = useLanguage();
  const router = useRouter();

  // `loading` flips false when the session resolves, but `profile` is fetched
  // afterwards — during that gap `profile` is null. Don't treat a real admin
  // as non-admin (and bounce them home) before the profile has actually loaded.
  const profileLoading = !loading && !!user && !profile;

  useEffect(() => {
    if (!loading && !profileLoading && !isAdmin) {
      router.replace(`/${language}`);
    }
  }, [isAdmin, loading, profileLoading, router, language]);

  if (loading || profileLoading || !isAdmin) return null;

  return (
    <AdminChrome className="bg-neo-navy text-neo-white" padded={false} notifications={notifications}>
      {children}
    </AdminChrome>
  );
}

export default AdminPageShell;
