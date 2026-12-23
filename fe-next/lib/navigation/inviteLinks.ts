/** Links one person sends another: class join, challenge, brag card, custom puzzle. */
export const INVITE_LINK_RE =
  /^\/(?:en|he|sv|ja|es|ru)\/(?:join|challenge|brag|friend-challenge|custom)\/[^/]+\/?$/i;

const SIGN_IN_LINK_RE = /^\/(?:en|he|sv|ja|es|ru)\/auth\/callback\/?$/i;

/** The visitor came for one thing (an invitation, a sign-in link), so nothing may open over it. */
export function isInviteArrival(pathname: string | null | undefined): boolean {
  return !!pathname && (INVITE_LINK_RE.test(pathname) || SIGN_IN_LINK_RE.test(pathname));
}
