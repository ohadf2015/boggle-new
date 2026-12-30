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
