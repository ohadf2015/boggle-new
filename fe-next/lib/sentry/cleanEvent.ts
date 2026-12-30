import { dropCodeFields, hideUrlSecrets, hideUrlSecretsDeep } from '../analytics/hideUrlSecrets';

const SKIP = 'sdkProcessingMetadata';

interface EventParts {
  request?: { data?: unknown };
  contexts?: { request?: { query?: unknown } };
}

function cleanBody(body: unknown): unknown {
  if (typeof body !== 'string') return body;
  try {
    return JSON.stringify(dropCodeFields(JSON.parse(body)));
  } catch {
    return body;
  }
}

/** A parsed query has lost its `?room=`, so each pair is masked as the address it came from. */
function cleanQuery(query: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(query).map(([k, v]) => [k, hideUrlSecrets(`${k}=${v}`).slice(k.length + 1)]),
  );
}

/** Last step before an error leaves for Sentry: no room or class code, no private address. */
export function cleanSentryEvent<T extends object>(event: T): T {
  const clean = hideUrlSecretsDeep(dropCodeFields(event, SKIP), SKIP);
  const { request, contexts } = clean as EventParts;
  if (request?.data) request.data = cleanBody(request.data);
  if (contexts?.request?.query && typeof contexts.request.query === 'object') {
    contexts.request.query = cleanQuery(contexts.request.query);
  }
  return clean;
}

const SAFE_HEADERS = ['user-agent', 'accept-language', 'content-type', 'content-length'];
const HEADER_FIELD = /^http\.(?:request|response)\.header\.([^.]+)/;
const QUERY_FIELD = /^(?:http|url)\.(?:query|fragment)$/;

const withoutQuery = (url: string) => hideUrlSecrets(url.split(/[?#]/)[0]);

interface IncomingRequest {
  method?: string;
  url?: string;
  headers?: Record<string, unknown>;
}

/** All Sentry may know about a request. Cookies, sign-in headers, query values and the body stay out. */
export function safeRequest({ method, url, headers = {} }: IncomingRequest) {
  return {
    method,
    url: url && withoutQuery(url),
    headers: Object.fromEntries(
      Object.entries(headers)
        .filter(([k, v]) => SAFE_HEADERS.includes(k.toLowerCase()) && v != null)
        .map(([k, v]) => [k, String(v)]),
    ),
  };
}

/** Error text is free text, so any word that looks like an address or a bare query is cut at its `?` or `#`. */
const cutQueries = (text: string) =>
  text.replace(/[^\s"'`<>\\]+/g, (word) => (word.includes('/') || /^[?#][^=]+=/.test(word) ? word.replace(/[?#].*/, '') : word));

const isUnsafeField = (field: string) => {
  const header = HEADER_FIELD.exec(field)?.[1].replace(/_/g, '-');
  return QUERY_FIELD.test(field) || (header !== undefined && !SAFE_HEADERS.includes(header));
};

function withoutQueries<T>(value: T): T {
  if (typeof value === 'string') return cutQueries(value) as T;
  if (Array.isArray(value)) return value.map(withoutQueries) as T;
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([k]) => !isUnsafeField(k))
      .map(([k, v]) => [k, k === SKIP || k === 'stacktrace' ? v : withoutQueries(v)]),
  ) as T;
}

/** The server SDK adds the whole incoming request, and the address of every outgoing one, by itself. */
export function cleanServerSentryEvent<T extends { request?: object }>(event: T): T {
  const clean = withoutQueries(cleanSentryEvent(event));
  return clean.request ? { ...clean, request: safeRequest(clean.request) } : clean;
}
