// Also matches a bare query string, and inside an encoded address, such as ?next=%2Fen%3Fcode%3Dabc.
const param = (names: string) => String.raw`((?:^|[?&#]|%3F|%26|%23)(?:${names})(?:=|%3D))(?:(?!%26|%23)[^&#\s"'<>])+`;
const SIGN_IN_PARAM = param('token_hash|code|access_token|refresh_token');
// Fields that open a room or class. `?join=1` is a plain flag.
const ROOM_PARAMS = ['room', 'pin', 'join'];
const SECRET_PARAM = param(String.raw`token_hash|code|access_token|refresh_token|(?!join(?:=|%3D)1\b)(?:${ROOM_PARAMS.join('|')})`);

// A report link opens a child's report and a join code opens a class, so the part after these is a secret.
const PRIVATE_SECTIONS = ['report', 'join'];
const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'];

/** The same sections and fields in the form gr.js takes in data-private-paths. It hides `code` by itself. */
export const PRIVATE_PATHS = [
  ...['', ...LOCALES.map((l) => `${l}/`)].flatMap((l) => PRIVATE_SECTIONS.map((s) => `/${l}${s}/`)),
  ...ROOM_PARAMS.map((p) => `?${p}`),
].join(',');

// Only at the start of an address, plain or encoded: a source file such as app/[locale]/join/[code]/page.js keeps its name.
const SLASH = '(?:/|%(?:25)?2F)';
const PRIVATE_SEGMENT = String.raw`((?:^|[^\w.~%/()[\]-]|${SLASH}{2}[\w.:-]+|\.[a-z]{2,})(?:${SLASH}(?:${LOCALES.join('|')}))?${SLASH}(?:${PRIVATE_SECTIONS.join('|')})${SLASH})`
  + String.raw`(?:[^\s"'\x60<>()[\]\\/?#&%,]|%(?!(?:25)?(?:2F|3F|23|26)))+`;

/** The same rules for the inline scripts that run before any module does. */
export const HIDE_URL_SECRETS_JS = `.replace(new RegExp(${JSON.stringify(SECRET_PARAM)},'gi'),'$1hidden').replace(new RegExp(${JSON.stringify(PRIVATE_SEGMENT)},'gi'),'$1:token')`;

/** An address that can still sign someone in. A class or room code is far shorter than a sign-in code, so its links do not count. */
export const SIGN_IN_ADDRESS = /[?&#](?:code=[^&#]{20,}|(?:token_hash|access_token|refresh_token)=(?!hidden))/i;

// `code` is left out here: as a field name it is an error code far more often than a sign-in one.
const SECRET_FIELD = /^(token_hash|access_token|refresh_token)$/;

/** For the address bar: the page still needs its own path. */
export function hideSignInParams(text: string): string {
  return text.replace(new RegExp(SIGN_IN_PARAM, 'gi'), '$1hidden');
}

/** For any address that leaves the page. */
export function hideUrlSecrets(text: string): string {
  return text.replace(new RegExp(SECRET_PARAM, 'gi'), '$1hidden').replace(new RegExp(PRIVATE_SEGMENT, 'gi'), '$1:token');
}

export function hideUrlSecretsDeep<T>(value: T, skip?: string): T {
  if (typeof value === 'string') return hideUrlSecrets(value) as T;
  if (Array.isArray(value)) return value.map((v) => hideUrlSecretsDeep(v, skip)) as T;
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [
      hideUrlSecrets(k),
      k === skip ? v : SECRET_FIELD.test(k) ? 'hidden' : hideUrlSecretsDeep(v, skip),
    ]),
  ) as T;
}

/** Fields that hold the code of a room or a class; `room_id` holds the same code. Error events prefix theirs, as in `socket.game_code`. */
const CODE_FIELD = /(?:^|\.)(?:(?:game|room|class|join|from|to)_?code|room_?id)$/i;

/** For Google and PostHog. Our own events keep these fields. */
export function dropCodeFields<T>(value: T, skip?: string): T {
  if (Array.isArray(value)) return value.map((v) => dropCodeFields(v, skip)) as T;
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([k]) => !CODE_FIELD.test(k))
      .map(([k, v]) => [k, k === skip ? v : dropCodeFields(v, skip)]),
  ) as T;
}

/** The codes an event carries, wherever `dropCodeFields` would drop them. */
export function codesIn(value: unknown): string[] {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => (typeof v === 'string' && CODE_FIELD.test(k) ? [v] : codesIn(v)));
}
