import { Volume2 } from 'lucide-react';

export const MpRoundMute = () => (
  <button type="button" className="inline-flex items-center justify-center shrink-0 w-9 h-9 rounded-neo border-2 border-neo-black bg-neo-navy-light text-neo-white shadow-hard-sm">
    <Volume2 className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
  </button>
);
