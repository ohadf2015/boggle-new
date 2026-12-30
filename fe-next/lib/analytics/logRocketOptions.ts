import { hideUrlSecrets } from './hideUrlSecrets';

const AUTH_CALL = /\/(?:auth\/v1|api\/auth)(?:[/?#]|$)/;

interface NetworkEvent {
  reqId: string;
  method: string;
  url?: string;
  status?: number;
}

/** Built from scratch, so headers, bodies and any field a later SDK adds stay out: they hold sign-in tokens. */
export const LOGROCKET_OPTIONS = {
  console: { isEnabled: false },
  dom: { inputSanitizer: true },
  browser: { urlSanitizer: (url: string) => hideUrlSecrets(String(url)) },
  network: {
    // Null drops the call and its answer.
    requestSanitizer: ({ reqId, method, url }: NetworkEvent & { url: string }) =>
      AUTH_CALL.test(url) ? null : { reqId, method, url: hideUrlSecrets(url), headers: {} },
    responseSanitizer: ({ reqId, method, status }: NetworkEvent) => ({ reqId, method, status, headers: {} }),
  },
};
