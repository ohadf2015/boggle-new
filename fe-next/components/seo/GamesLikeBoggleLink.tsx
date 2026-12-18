import Link from 'next/link';

export function GamesLikeBoggleLink({ lead, className }: { lead: string; className: string }) {
  return (
    <p className={className}>
      {lead}{' '}
      <Link
        href="/en/blog/best-boggle-alternatives-2026"
        className="font-bold text-neo-cyan underline decoration-2 underline-offset-4"
      >
        games like Boggle
      </Link>
      .
    </p>
  );
}
