// Also matches a bare query string, and inside an encoded address, such as ?next=%2Fen%3Fcode%3Dabc.
const SECRET_PARAM = String.raw`((?:^|[?&#]|%3F|%26|%23)(?:token_hash|code|access_token|refresh_token)(?:=|%3D))(?:(?!%26|%23)[^&#\s"'<>])+`;

/** The same rule for the inline scripts that run before any module does. */
export const HIDE_URL_SECRETS_JS = `.replace(new RegExp(${JSON.stringify(SECRET_PARAM)},'gi'),'$1hidden')`;

/** An address that can still sign someone in. A class or room code is far shorter than a sign-in code, so its links do not count. */
export const SIGN_IN_ADDRESS = /[?&#](?:code=[^&#]{20,}|(?:token_hash|access_token|refresh_token)=(?!hidden))/i;

// `code` is left out here: as a field name it is an error code far more often than a sign-in one.
const SECRET_FIELD = /^(token_hash|access_token|refresh_token)$/;

export function hideUrlSecrets(text: string): string {
  return text.replace(new RegExp(SECRET_PARAM, 'gi'), '$1hidden');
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
