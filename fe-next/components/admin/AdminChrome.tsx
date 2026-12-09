'use client';

import type { ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import Header from '@/components/Header';
import { AdminNotificationBell } from '@/components/admin/AdminNotificationBell';
import { AdminSidebar } from '@/components/admin/sidebar/AdminSidebar';
import { AdminBottomNav } from '@/components/admin/sidebar/AdminBottomNav';
import { AdminSubNav } from '@/components/admin/sidebar/AdminSubNav';

interface AdminChromeProps {
  children: ReactNode;
  /** Background/text classes for the page frame. */
  className?: string;
  subNav?: boolean;
  /** Standard page padding inside <main>. */
  padded?: boolean;
  notifications?: boolean;
  moderationCount?: number;
}

/** Header, sub-nav, sidebar, main and bottom nav shared by every /admin page. */
export function AdminChrome({
  children,
  className,
  subNav = true,
  padded = true,
  notifications = false,
  moderationCount,
}: AdminChromeProps) {
  const { language } = useLanguage();
  return (
    <div className={cn('flex-1 flex flex-col w-full overflow-x-hidden min-h-screen', className, language === 'he' && 'rtl')}>
      <Header />
      {subNav && <AdminSubNav />}
      <div className="flex flex-1">
        <AdminSidebar moderationCount={moderationCount} />
        <main className={cn('flex-1 min-w-0', padded && 'px-4 py-6 sm:px-6 lg:px-8', 'pb-20 sm:pb-6')}>
          {children}
        </main>
      </div>
      <AdminBottomNav moderationCount={moderationCount} />
      {notifications && <AdminNotificationBell />}
    </div>
  );
}
