import { Award } from 'lucide-react';
import { cn } from '@/lib/utils';

export function certificatesHref(language: string, classroomId: string, gameCode: string): string {
  return `/${language}/teacher/certificates?${new URLSearchParams({ class: classroomId, game: gameCode })}`;
}

interface CertificatesLinkProps {
  language: string;
  classroomId: string;
  gameCode: string;
  label: string;
  className?: string;
}

/** Opens the printable sheet in its own tab: on a shared room screen the class never sees the sheet or its Pro option. */
export function CertificatesLink({ language, classroomId, gameCode, label, className }: CertificatesLinkProps) {
  return (
    <a
      href={certificatesHref(language, classroomId, gameCode)}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="certificates-link"
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-neo-lg border-[3px] border-edu-line bg-edu-surface px-3 font-neo-display text-base font-bold text-edu-ink shadow-edu-lip-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan',
        className,
      )}
    >
      <Award className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </a>
  );
}
