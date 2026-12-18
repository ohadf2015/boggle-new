import { readReturningSignals } from '@/utils/returningVisitor';

export const SIGNED_IN_CLASS = 'mp-signed-in';

/** Inline <script> body: marks <html> before paint when a live session is stored, so guest-only rows take no room. */
export const SIGNED_IN_HINT_SCRIPT =
  '(function(){try{if((' +
  readReturningSignals.toString() +
  ')(window.localStorage,document.cookie,"",[],true))document.documentElement.classList.add(' +
  JSON.stringify(SIGNED_IN_CLASS) +
  ')}catch(e){}})();';
