'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { pressClasses } from '@/components/education/motion';

interface ClassGameTeacherChoiceProps {
  t: (key: string) => string;
  href: string;
  leads: boolean;
  onChoose: () => void;
}

/** The teacher's half of the signed-out class game screen: start one, with what it takes said up front. */
export function ClassGameTeacherChoice({ t, href, leads, onChoose }: ClassGameTeacherChoiceProps) {
  const Heading = leads ? 'h1' : 'h2';
  return (
    <section
      data-testid="class-game-teacher-choice"
      className="flex w-full flex-col justify-end gap-3 rounded-neo-xl border-[3px] border-edu-line bg-edu-surface p-4 text-center shadow-[0_8px_0_0] shadow-neo-cyan sm:gap-5 sm:p-8"
    >
      <Image
        src="/mascot/teacher/teacher-hero.webp"
        alt=""
        width={1024}
        height={1024}
        sizes="220px"
        className="mx-auto size-[clamp(6.5rem,24dvh,13.5rem)] max-sm:hidden"
      />
      <Heading className="text-balance font-neo-display text-[1.75rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-4xl">
        {t('joinByCode.teacherTitle')}
      </Heading>
      <p className="text-pretty font-neo-body text-[0.9375rem] font-bold leading-snug text-edu-ink/85 sm:text-lg">
        {t('joinByCode.teacherNote')}
      </p>
      <Link
        href={href}
        onClick={onChoose}
        data-testid="class-game-teacher-start"
        className={cn(
          'flex min-h-12 w-full items-center justify-center rounded-neo-lg border-[3px] border-neo-black px-4 py-2 font-neo-display text-lg font-black text-neo-black sm:min-h-16 sm:text-xl',
          pressClasses(4),
          leads ? 'bg-neo-lime shadow-neo-lime-dark' : 'bg-neo-cyan shadow-neo-cyan-dark',
        )}
      >
        {t('joinByCode.teacherStart')}
      </Link>
    </section>
  );
}
