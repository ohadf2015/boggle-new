import { hideUrlSecretsDeep } from './hideUrlSecrets';

/** LogRocket asks these about every page address and every request it records. */
export const LOGROCKET_OPTIONS = {
  browser: { urlSanitizer: (url: string) => hideUrlSecretsDeep(url) },
  network: {
    requestSanitizer: <T extends object>(request: T): T => hideUrlSecretsDeep({ ...request }),
    responseSanitizer: <T extends object>(response: T): T => hideUrlSecretsDeep({ ...response }),
  },
};
