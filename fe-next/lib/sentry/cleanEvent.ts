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
const ADDRESS_FIELD = /^(?:http\.(?:url|target)|url\.full)$/;
const QUERY_FIELD = /^(?:http|url)\.query$/;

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

function safeSpanData(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data)
      .filter(([k]) => !QUERY_FIELD.test(k) && SAFE_HEADERS.includes(HEADER_FIELD.exec(k)?.[1].replace(/_/g, '-') ?? SAFE_HEADERS[0]))
      .map(([k, v]) => [k, ADDRESS_FIELD.test(k) && typeof v === 'string' ? withoutQuery(v) : v]),
  );
}

interface ServerEventParts {
  request?: IncomingRequest;
  contexts?: { trace?: { data?: Record<string, unknown> } };
  spans?: { data?: Record<string, unknown> }[];
}

/** The server SDK adds the whole incoming request to every error and trace by itself. */
export function cleanServerSentryEvent<T extends object>(event: T): T {
  const clean = cleanSentryEvent(event);
  const parts = clean as ServerEventParts;
  if (parts.request) parts.request = safeRequest(parts.request);
  for (const span of [parts.contexts?.trace, ...(parts.spans ?? [])]) {
    if (span?.data) span.data = safeSpanData(span.data);
  }
  return clean;
}
