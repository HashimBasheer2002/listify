import {
  Bell,
  CalendarClock,
  ClockAlert,
  Repeat,
  LoaderCircle,
} from "lucide-react";

import {
  NOTIFICATION_TYPES,
} from "../../constants/notification.constants";

import {
  formatNotificationTime,
} from "../../utils/notification";

const notificationStyles = {
  [NOTIFICATION_TYPES.TASK_DUE]: {
    icon: CalendarClock,
    className:
      "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  },

  [NOTIFICATION_TYPES.TASK_OVERDUE]: {
    icon: ClockAlert,
    className:
      "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  },

  [NOTIFICATION_TYPES.RECURRING_TASK_CREATED]: {
    icon: Repeat,
    className:
      "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400",
  },
};

const defaultStyle = {
  icon: Bell,
  className: "bg-avatar text-avatar-text",
};

export default function NotificationItem({
  notification,
  onClick,
  processing = false,
  disabled = false,
}) {
  const style =
    notificationStyles[notification.type] ||
    defaultStyle;

  const NotificationIcon = style.icon;

  return (
    <button
      type="button"
      onClick={() => onClick(notification)}
      disabled={disabled || processing}
      aria-label={`${notification.title}. ${
        notification.message
      }${notification.isRead ? "" : " Unread."}`}
      className={`group flex w-full min-w-0 items-start gap-3 rounded-xl p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-wait ${
        notification.isRead
          ? "bg-transparent hover:bg-hover"
          : "bg-primary/5 hover:bg-primary/10"
      }`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.className}`}
      >
        <NotificationIcon size={19} />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block break-words text-sm text-heading ${
            notification.isRead
              ? "font-medium"
              : "font-semibold"
          }`}
        >
          {notification.title}
        </span>

        <span className="mt-1 block break-words text-xs leading-relaxed text-muted">
          {notification.message}
        </span>

        <span className="mt-2 block text-[11px] text-muted">
          {formatNotificationTime(
            notification.createdAt
          )}
        </span>
      </span>

      <span className="flex w-4 shrink-0 justify-center pt-1.5">
        {processing ? (
          <LoaderCircle
            size={14}
            className="animate-spin text-primary"
          />
        ) : !notification.isRead ? (
          <span className="h-2 w-2 rounded-full bg-primary" />
        ) : null}
      </span>
    </button>
  );
}