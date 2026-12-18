import { isChunkLoadError } from './staleDeployReload';

const optionalFailures = new Set<string>();

const absolute = (src: string): string => new URL(src, document.baseURI).href;

export function markOptionalChunkFailure(err: unknown): boolean {
  if (!(err instanceof Error) || !isChunkLoadError(err.name, err.message)) return false;
  const { request } = err as Error & { request?: string };
  if (request && typeof document !== 'undefined') optionalFailures.add(absolute(request));
  return true;
}

export function isOptionalChunkFailure(src: string): boolean {
  return optionalFailures.has(absolute(src));
}

/** For files the page works without (animation, session recorder): a failed download never settles. */
export function importOptional<T>(load: () => Promise<T>): Promise<T> {
  return load().catch((err: unknown) => {
    if (!markOptionalChunkFailure(err)) throw err;
    return new Promise<T>(() => {});
  });
}
