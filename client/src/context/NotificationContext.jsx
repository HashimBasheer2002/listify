import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { NotificationContext } from "./notification-context";
import { notificationService } from "../services/notification.service";
import { getApiError } from "../utils/api-error";

const POLLING_INTERVAL = 60 * 1000;
const PAGE_SIZE = 20;

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  const activeRef = useRef(false);
  const busyRef = useRef(false);
  const generationRef = useRef(0);

  const refreshNotifications = useCallback(
    async ({ silent = false } = {}) => {
      if (!activeRef.current || busyRef.current) return;

      busyRef.current = true;

      const generation = generationRef.current;

      if (!silent) {
        setLoading(true);
      }

      try {
        const response =
          await notificationService.getNotifications({
            page: 1,
            limit: PAGE_SIZE,
          });

        if (
          !activeRef.current ||
          generation !== generationRef.current
        ) {
          return;
        }

        setNotifications(response.data);
        setUnreadCount(response.unreadCount);
        setPage(1);
        setHasNextPage(
          response.pagination.hasNextPage
        );
        setError(null);
      } catch (error) {
        if (
          activeRef.current &&
          generation === generationRef.current
        ) {
          setError(
            getApiError(
              error,
              "Unable to load notifications"
            )
          );
        }
      } finally {
        if (generation === generationRef.current) {
          busyRef.current = false;

          if (activeRef.current) {
            setLoading(false);
          }
        }
      }
    },
    []
  );

  const loadMore = useCallback(async () => {
    if (
      !activeRef.current ||
      busyRef.current ||
      !hasNextPage
    ) {
      return;
    }

    busyRef.current = true;
    setLoadingMore(true);

    const generation = generationRef.current;

    try {
      const nextPage = page + 1;

      const response =
        await notificationService.getNotifications({
          page: nextPage,
          limit: PAGE_SIZE,
        });

      if (
        !activeRef.current ||
        generation !== generationRef.current
      ) {
        return;
      }

      setNotifications((previous) => {
        const merged = new Map(
          previous.map((item) => [item._id, item])
        );

        response.data.forEach((item) => {
          merged.set(item._id, item);
        });

        return Array.from(merged.values());
      });

      setUnreadCount(response.unreadCount);
      setPage(nextPage);
      setHasNextPage(
        response.pagination.hasNextPage
      );
      setError(null);
    } catch (error) {
      if (
        activeRef.current &&
        generation === generationRef.current
      ) {
        setError(
          getApiError(
            error,
            "Unable to load more notifications"
          )
        );
      }
    } finally {
      if (generation === generationRef.current) {
        busyRef.current = false;

        if (activeRef.current) {
          setLoadingMore(false);
        }
      }
    }
  }, [page, hasNextPage]);

  const markAsRead = useCallback(async (id) => {
    if (!activeRef.current || busyRef.current) {
      return false;
    }

    busyRef.current = true;

    const generation = generationRef.current;

    try {
      const response =
        await notificationService.markAsRead(id);

      if (
        !activeRef.current ||
        generation !== generationRef.current
      ) {
        return false;
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? {
                ...notification,
                ...response.data,
              }
            : notification
        )
      );

      setUnreadCount(response.unreadCount);
      setError(null);

      return true;
    } catch (error) {
      if (
        activeRef.current &&
        generation === generationRef.current
      ) {
        setError(
          getApiError(
            error,
            "Unable to mark notification as read"
          )
        );
      }

      return false;
    } finally {
      if (generation === generationRef.current) {
        busyRef.current = false;
      }
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!activeRef.current || busyRef.current) {
      return false;
    }

    busyRef.current = true;
    setMarkingAll(true);

    const generation = generationRef.current;

    try {
      const response =
        await notificationService.markAllAsRead();

      if (
        !activeRef.current ||
        generation !== generationRef.current
      ) {
        return false;
      }

      const readAt = new Date().toISOString();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt || readAt,
        }))
      );

      setUnreadCount(response.unreadCount);
      setError(null);

      return true;
    } catch (error) {
      if (
        activeRef.current &&
        generation === generationRef.current
      ) {
        setError(
          getApiError(
            error,
            "Unable to mark all notifications as read"
          )
        );
      }

      return false;
    } finally {
      if (generation === generationRef.current) {
        busyRef.current = false;

        if (activeRef.current) {
          setMarkingAll(false);
        }
      }
    }
  }, []);

useEffect(() => {
  activeRef.current = true;
  generationRef.current += 1;
  busyRef.current = false;

  const initialTimeoutId = window.setTimeout(() => {
    refreshNotifications({ silent: true });
  }, 0);

  const refreshWhenVisible = () => {
    if (document.visibilityState === "visible") {
      refreshNotifications({ silent: true });
    }
  };

  const intervalId = window.setInterval(
    refreshWhenVisible,
    POLLING_INTERVAL
  );

  document.addEventListener(
    "visibilitychange",
    refreshWhenVisible
  );

  window.addEventListener(
    "focus",
    refreshWhenVisible
  );

  return () => {
    activeRef.current = false;
    generationRef.current += 1;
    busyRef.current = false;

    window.clearTimeout(initialTimeoutId);
    window.clearInterval(intervalId);

    document.removeEventListener(
      "visibilitychange",
      refreshWhenVisible
    );

    window.removeEventListener(
      "focus",
      refreshWhenVisible
    );
  };
}, [refreshNotifications]);

  return (
    <NotificationContext.Provider
      value={{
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
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}