import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  Bell,
  BellOff,
  CheckCheck,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
  X,
} from "lucide-react";

import { useNotification } from "../../hooks/useNotification";
import { taskService } from "../../services/task.service";
import { getApiError } from "../../utils/api-error";
import NotificationItem from "./NotificationItem";

export default function NotificationDropdown({
  onClose,
}) {
  const navigate = useNavigate();
  const headingId = useId();
  const panelRef = useRef(null);
  const [processingId, setProcessingId] =
    useState(null);

  const {
    notifications,
    unreadCount,
    loading,
    loadingMore,
    markingAll,
    error,
    hasNextPage,
    refreshNotifications,
    loadMore,
    markAsRead,
    markAllAsRead,
  } = useNotification();

  const isProcessing =
    Boolean(processingId) ||
    markingAll ||
    loadingMore ||
    loading;

  useEffect(() => {
    const previousFocus = document.activeElement;

    panelRef.current?.focus();

    return () => {
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  const handleNotificationClick = async (
    notification
  ) => {
    if (isProcessing) return;

    setProcessingId(notification._id);

    try {
      if (!notification.isRead) {
        const success = await markAsRead(
          notification._id
        );

        if (!success) {
          toast.error(
            "Unable to mark notification as read. Please try again."
          );

          return;
        }
      }

      if (!notification.task) {
        onClose();
        return;
      }

      const taskId =
        typeof notification.task === "object"
          ? notification.task._id
          : notification.task;

      if (!taskId) {
        onClose();
        return;
      }

      await taskService.getTask(taskId);

      onClose();

      navigate(`/tasks/${taskId}/edit`);
    } catch (error) {
      if (error.response?.status === 404) {
        toast.info(
          "This task is no longer available."
        );

        onClose();
        return;
      }

      toast.error(
        getApiError(
          error,
          "Unable to open the associated task"
        )
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (isProcessing || unreadCount === 0) {
      return;
    }

    const success = await markAllAsRead();

    if (!success) {
      toast.error(
        "Unable to mark notifications as read. Please try again."
      );
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/15 sm:bg-transparent dark:bg-black/40 sm:dark:bg-transparent"
      />

      <section
        ref={panelRef}
        tabIndex={-1}
        aria-labelledby={headingId}
        className="fixed inset-x-3 top-20 z-50 flex max-h-[min(520px,calc(100dvh-96px))] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-elevated shadow-xl outline-none sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[380px] lg:w-[420px]"
      >
        <div className="shrink-0 border-b border-line px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Bell
                size={20}
                className="shrink-0 text-heading"
              />

              <h2
                id={headingId}
                className="text-base font-semibold text-heading"
              >
                Notifications
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-primary"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p
              aria-live="polite"
              className="text-xs text-muted"
            >
              {unreadCount === 0
                ? "You're all caught up"
                : `${unreadCount} unread ${
                    unreadCount === 1
                      ? "notification"
                      : "notifications"
                  }`}
            </p>

            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={
                isProcessing || unreadCount === 0
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              {markingAll ? (
                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <CheckCheck size={16} />
              )}

              Mark all as read
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {loading && notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-4 py-14">
              <LoaderCircle
                size={26}
                className="animate-spin text-primary"
              />

              <p className="text-xs text-muted">
                Loading notifications...
              </p>
            </div>
          ) : error &&
            notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-5 py-12 text-center">
              <AlertCircle
                size={28}
                className="text-danger"
              />

              <p className="text-sm text-muted">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  refreshNotifications()
                }
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-primary hover:bg-hover"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface text-muted">
                <BellOff size={28} />
              </div>

              <h3 className="text-sm font-semibold text-heading">
                No notifications yet
              </h3>

              <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-muted">
                Task reminders and recurring task
                updates will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {error && (
                <div
                  role="alert"
                  className="mb-2 flex items-start gap-2 rounded-lg bg-danger-surface p-3 text-xs text-danger"
                >
                  <AlertCircle
                    size={15}
                    className="shrink-0"
                  />

                  <span className="min-w-0 flex-1 break-words">
                    {error}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      refreshNotifications()
                    }
                    aria-label="Retry notifications"
                    className="shrink-0"
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>
              )}

              {notifications.map((notification) => (
                <NotificationItem
                  key={notification._id}
                  notification={notification}
                  onClick={
                    handleNotificationClick
                  }
                  processing={
                    processingId ===
                    notification._id
                  }
                  disabled={isProcessing}
                />
              ))}
            </div>
          )}
        </div>

        {hasNextPage && (
          <div className="shrink-0 border-t border-line p-3">
            <button
              type="button"
              onClick={loadMore}
              disabled={isProcessing}
              className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-surface text-xs font-medium text-primary transition-colors hover:bg-hover disabled:opacity-50"
            >
              {loadingMore ? (
                <>
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                  Loading...
                </>
              ) : (
                "Load more notifications"
              )}
            </button>
          </div>
        )}
      </section>
    </>
  );
}