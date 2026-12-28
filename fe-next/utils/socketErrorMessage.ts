/**
 * Translates backend socket 'error' event payloads to localized strings.
 *
 * Backend emits `{ code: ErrorCode, message: string }` where `message` is English
 * (from ErrorRegistry). The frontend maps `code` → `socketErrors.<CODE>` translation
 * key, falling back to backend `message` (English) and then a generic key.
 */

export interface SocketErrorPayload {
  code?: string;
  message?: string;
}

// Matches LanguageContext's real `t(path, fallback?)` — was single-arg only,
// which forbade the valid `t(key, 'fallback')` form used below.
type Translator = (key: string, fallback?: string) => string;

export function socketErrorMessage(
  payload: SocketErrorPayload | string | undefined,
  t: Translator
): string {
  if (typeof payload === 'string') return payload;
  if (!payload) return t('common.errorOccurred', 'An error occurred');

  if (payload.code) {
    const key = `socketErrors.${payload.code}`;
    const translated = t(key);
    // Treat "echo of key" (no translation found) as miss.
    if (translated && translated !== key) return translated;
  }

  if (payload.message) return payload.message;

  return t('common.errorOccurred', 'An error occurred');
}
