export function callbackFailureReason(search: string, hash: string): string | null {
  const query = new URLSearchParams(search.replace(/^\?/, ''));
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return (
    query.get('error_code') || fragment.get('error_code') || query.get('error') || fragment.get('error') || null
  );
}
