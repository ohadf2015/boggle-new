const EMAIL_LINK_TYPES = ['magiclink', 'email', 'signup'] as const;
export type EmailLinkType = (typeof EMAIL_LINK_TYPES)[number];

/** A token_hash link verifies without the PKCE verifier, so it works when opened in another browser or device. */
export function emailLinkToken(search: URLSearchParams): { tokenHash: string; type: EmailLinkType } | null {
  const tokenHash = search.get('token_hash');
  const type = search.get('type');
  if (!tokenHash || !(EMAIL_LINK_TYPES as readonly string[]).includes(type ?? '')) return null;
  return { tokenHash, type: type as EmailLinkType };
}

export function callbackFailureReason(search: string, hash: string): string | null {
  const query = new URLSearchParams(search.replace(/^\?/, ''));
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return (
    query.get('error_code') || fragment.get('error_code') || query.get('error') || fragment.get('error') || null
  );
}
