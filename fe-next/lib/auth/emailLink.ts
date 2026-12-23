const EMAIL_LINK_TYPES = ['magiclink', 'email', 'signup'] as const;
export type EmailLink = { tokenHash: string; type: (typeof EMAIL_LINK_TYPES)[number] };

/** Left in the address in place of the token, so a reload can say what happened. */
export const EMAIL_LINK_MARK = 'email_link';

type LinkWindow = Window & { __lcEmailLink?: { tokenHash: string; type: string } };

/** First in <head>: the token works until it is used, so no beacon, page view or recording may see the address holding it. */
export const EMAIL_LINK_SCRIPT = `(function(){try{
if(!/\\/auth\\/callback\\/?$/.test(location.pathname))return;
var q=new URLSearchParams(location.search),h=q.get('token_hash');if(!h)return;
window.__lcEmailLink={tokenHash:h,type:q.get('type')||''};
q.delete('token_hash');q.delete('type');q.set('${EMAIL_LINK_MARK}','1');
history.replaceState(history.state,'',location.pathname+'?'+q+location.hash);
}catch(e){}})();`;

/** The same for a link the app opens by in-app navigation, where no head script runs. */
export function stashEmailLink(route: string): string {
  const [path, query = ''] = route.split('?');
  const params = new URLSearchParams(query);
  const tokenHash = params.get('token_hash');
  if (!tokenHash) return route;
  (window as LinkWindow).__lcEmailLink = { tokenHash, type: params.get('type') ?? '' };
  params.delete('token_hash');
  params.delete('type');
  params.set(EMAIL_LINK_MARK, '1');
  return `${path}?${params}`;
}

/** For the site's own one-time reload after a deploy, which must not cost the visitor their link. */
export function restoreEmailLink(url: URL): void {
  const held = (window as LinkWindow).__lcEmailLink;
  if (!held) return;
  url.searchParams.set('token_hash', held.tokenHash);
  url.searchParams.set('type', held.type);
}

/** The server renders from the address; the browser has it in memory by then. */
export function readEmailLink(search: URLSearchParams): EmailLink | null {
  const held = typeof window !== 'undefined' && search.has(EMAIL_LINK_MARK) ? (window as LinkWindow).__lcEmailLink : undefined;
  const tokenHash = held?.tokenHash ?? search.get('token_hash');
  const type = held?.type ?? search.get('type');
  if (!tokenHash || !(EMAIL_LINK_TYPES as readonly string[]).includes(type ?? '')) return null;
  return { tokenHash, type: type as EmailLink['type'] };
}

export function forgetEmailLink(): void {
  delete (window as LinkWindow).__lcEmailLink;
}
