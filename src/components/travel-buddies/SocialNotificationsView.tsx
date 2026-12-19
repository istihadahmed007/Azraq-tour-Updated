import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Heart,
  MessageSquare,
  UserPlus,
  Compass,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  apiGetNotifications,
  apiMarkNotificationRead,
  apiMarkAllNotificationsRead,
  type ApiNotification,
} from '../../lib/communityApi';

interface SocialNotificationsViewProps {
  onSelectNotificationLink?: (url: string) => void;
  onNavigateTab?: (tab: string) => void;
  onUnreadChange?: (unreadCount: number) => void;
}

export const SocialNotificationsView: React.FC<SocialNotificationsViewProps> = ({
  onSelectNotificationLink,
  onNavigateTab,
  onUnreadChange,
}) => {
  const { user, isGuest, openAuthModal, showToast } = useAuth();
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadNotifications = useCallback(async () => {
    if (!user || isGuest) {
      setNotifications([]);
      setUnreadCount(0);
      onUnreadChange?.(0);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiGetNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
      onUnreadChange?.(res.unreadCount);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, isGuest, onUnreadChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAsRead = async (notification: ApiNotification) => {
    if (!user || notification.isRead) return;

    const nextUnread = Math.max(0, unreadCount - 1);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
    );
    setUnreadCount(nextUnread);
    onUnreadChange?.(nextUnread);

    try {
      await apiMarkNotificationRead(notification.id);
    } catch {}
  };

  const handleMarkAllAsRead = async () => {
    if (!user || unreadCount === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    onUnreadChange?.(0);

    try {
      await apiMarkAllNotificationsRead();
      showToast('All notifications marked as read.', 'info');
    } catch {}
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'follow':
      case 'buddy_request':
        return <UserPlus className="w-4 h-4 text-sea" />;
      case 'trip_accepted':
      case 'buddy_accepted':
        return <Check className="w-4 h-4 text-emerald-700" />;
      case 'trip_declined':
        return <XCircle className="w-4 h-4 text-rose-700" />;
      case 'like':
        return <Heart className="w-4 h-4 text-rose-700 fill-rose-400" />;
      case 'comment':
      case 'message':
        return <MessageSquare className="w-4 h-4 text-indigo-700" />;
      case 'trip_request':
      case 'trip_join':
        return <Compass className="w-4 h-4 text-amber-700" />;
      default:
        return <Bell className="w-4 h-4 text-sea" />;
    }
  };

  const formatTime = (isoString: string) => {
    const parsed = new Date(isoString).getTime();
    if (!isoString || Number.isNaN(parsed)) return '';
    const diffMs = Math.max(0, Date.now() - parsed);
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  if (isGuest || !user) {
    return (
      <div className="text-center py-16 px-4 rounded-3xl bg-white border border-dashed border-line">
        <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sea flex items-center justify-center mx-auto mb-3">
          <Bell className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-ink mb-1">
          Sign In to View Notifications
        </h3>
        <p className="text-xs text-muted max-w-sm mx-auto mb-5">
          Get updates when fellow travelers follow you, comment on your stories, message you, or respond to your trip requests.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-5 py-2.5 min-h-[44px] rounded-xl bg-sea hover:bg-teal-800 text-white font-bold text-xs transition-colors cursor-pointer"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white backdrop-blur-md p-4 rounded-2xl border border-line">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-sea" />
          <h2 className="text-base font-bold text-ink">Social Notifications</h2>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-sea text-white text-xs font-bold">
              {unreadCount} new
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="text-xs font-semibold text-sea hover:underline flex items-center gap-1 transition-colors cursor-pointer min-h-[44px] px-2"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-16 rounded-2xl bg-white border border-line animate-pulse"
            />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl bg-white border border-dashed border-line">
          <div className="w-14 h-14 rounded-2xl bg-mist border border-line text-muted flex items-center justify-center mx-auto mb-3">
            <CheckCheck className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-ink mb-1">
            You're all caught up!
          </h3>
          <p className="text-xs text-muted">
            No notifications at the moment.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <button
              type="button"
              key={notif.id}
              onClick={() => {
                handleMarkAsRead(notif);
                if (notif.linkUrl) {
                  if (onSelectNotificationLink) {
                    onSelectNotificationLink(notif.linkUrl);
                  } else if (onNavigateTab) {
                    onNavigateTab(notif.linkUrl);
                  }
                }
              }}
              className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                notif.isRead
                  ? 'bg-white border-line hover:bg-mist/40'
                  : 'bg-sky-50/40 border-sky-500/30 hover:border-sky-500/60 shadow-sm'
              }`}
            >
              {/* Icon Badge */}
              <div className="w-10 h-10 rounded-full bg-mist border border-line flex items-center justify-center shrink-0">
                {getIconForType(notif.type)}
              </div>

              {/* Message */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-ink truncate">
                    {notif.title}
                  </h4>
                  <span className="text-xs text-muted whitespace-nowrap">
                    {formatTime(notif.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-muted mt-0.5 line-clamp-2">
                  {notif.message}
                </p>
              </div>

              {/* Unread Dot */}
              {!notif.isRead && (
                <div className="w-2.5 h-2.5 rounded-full bg-sea shrink-0 mt-1.5" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
