/** Teachers' room (/[locale]/teacher/community): teachers share activities, tips and questions with each other. */

'use client';

import { useParams } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { TeacherGate } from '@/components/education/TeacherGate';
import { EducationShell } from '@/components/education/shell/EducationShell';
import { TeacherRoom } from '@/components/teacher/room/TeacherRoom';

export default function TeacherCommunityPageClient({ blogTitles }: { blogTitles: Record<string, string> }) {
  const { t } = useLanguage();
  const params = useParams();
  const locale = (params.locale as string) || 'en';
  return (
    <EducationShell scrollRegionLabel={t('teacher.nav.community')}>
      <TeacherGate>
        <TeacherRoom locale={locale} blogTitles={blogTitles} />
      </TeacherGate>
    </EducationShell>
  );
}
