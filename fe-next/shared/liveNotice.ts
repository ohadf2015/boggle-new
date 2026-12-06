/** Shared wire types for the live in-app notice channel (`notify:inApp`). */
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

export const LIVE_NOTICE_EVENT = 'notify:inApp';

export interface LiveNotice {
  id: string;
  type: string;
  title: string;
  body: string;
  deepLink?: string;
  senderId?: string;
  requestId?: string;
  /** Sender's built avatar when known. Missing or null means the client falls back from senderId. */
  avatar?: CustomAvatarConfig | null;
}
