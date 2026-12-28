/**
 * Notification Component Types
 */

export type NotificationType = 'gift' | 'system' | 'achievement' | 'social' | 'marketing';

export interface NotificationData {
  id: string;
  title: string;
  body: string;
  notification_type: NotificationType;
  image_url: string | null;
  action_url: string | null;
  related_entity_type: string | null;
  related_entity_id: string | null;
  read: boolean;
  read_at: string | null;
  created_at: string;
  sender?: {
    username: string;
    display_name: string | null;
    avatar_config: import('@/shared/types/customAvatar').CustomAvatarConfig | null;
  } | null;
}

export interface NotificationItemProps {
  notification: NotificationData;
  onClick: () => void;
  onMarkAsRead: () => void;
  onDismiss: () => void;
}

// Icon mapping for notification types
export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, string> = {
  gift: '🎁',
  system: '🔔',
  achievement: '🏆',
  social: '👥',
  marketing: '📢',
};

// Color mapping for notification types
export const NOTIFICATION_TYPE_COLORS: Record<NotificationType, string> = {
  gift: 'bg-neo-lime',
  system: 'bg-neo-cyan',
  achievement: 'bg-neo-purple',
  social: 'bg-neo-pink',
  marketing: 'bg-neo-lime',
};
