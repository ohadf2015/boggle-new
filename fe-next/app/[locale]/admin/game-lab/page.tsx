import { GameLabClient } from './GameLabClient';

// Admin-only through app/[locale]/admin/layout.tsx.
export default function GameLabPage() {
  return <GameLabClient />;
}
