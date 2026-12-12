import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Moon,
  Sun,
  Bell,
  LogOut,
  Menu,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { useNotification } from "../../hooks/useNotification";
import { getApiError } from "../../utils/api-error";

import NotificationDropdown from "../notifications/NotificationDropdown";

export default function DashboardHeader({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const {
    unreadCount,
    refreshNotifications,
  } = useNotification();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] =
    useState(false);
  const [submitting, setSubmitting] = useState(false);

  const profileRef = useRef(null);

  const initial =
    user?.name?.trim().charAt(0).toUpperCase() || "U";

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  const closeNotifications = useCallback(() => {
    setNotificationOpen(false);
  }, []);

  const handleNotificationToggle = () => {
    if (notificationOpen) {
      setNotificationOpen(false);
      return;
    }

    setProfileOpen(false);
    setNotificationOpen(true);

    refreshNotifications({ silent: true });
  };

  const handleProfileToggle = () => {
    setNotificationOpen(false);
    setProfileOpen((previous) => !previous);
  };

  const handleLogout = async () => {
    setSubmitting(true);

    try {
      await logout();
      toast.success("Logout successful");
    } catch (error) {
      toast.error(
        getApiError(error, "Logout failed")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <header className="relative flex h-20 items-center justify-between px-5 sm:px-7">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open sidebar"
        className="rounded-md p-2 text-heading hover:bg-hover"
      >
        <Menu size={22} className="lg:hidden" />
      </button>

      <div className="ml-auto flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={toggleTheme}
          title={
            isDark
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-label={
            isDark
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          className="rounded-full p-2 text-icon transition-colors hover:bg-hover hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          {isDark ? (
            <Sun size={18} />
          ) : (
            <Moon size={18} fill="currentColor" />
          )}
        </button>

        <div
          className={`relative ${
            notificationOpen ? "z-50" : ""
          }`}
        >
          <button
            type="button"
            onClick={handleNotificationToggle}
            title="Notifications"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-expanded={notificationOpen}
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
              notificationOpen
                ? "bg-primary/10 text-primary"
                : "text-icon hover:bg-hover hover:text-primary"
            }`}
          >
            <Bell
              size={19}
              fill="currentColor"
            />

            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-canvas">
                {unreadCount > 99
                  ? "99+"
                  : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <NotificationDropdown
              onClose={closeNotifications}
            />
          )}
        </div>

        <div
          ref={profileRef}
          className="relative"
        >
          <button
            type="button"
            onClick={handleProfileToggle}
            aria-label="User profile"
            aria-expanded={profileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-avatar text-sm font-semibold text-avatar-text"
          >
            {initial}
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-line bg-elevated p-4 shadow-lg">
              <p className="truncate text-sm font-semibold text-heading">
                {user?.name}
              </p>

              <p className="mt-1 truncate text-xs text-muted">
                {user?.email}
              </p>

              <div className="my-3 border-t border-line" />

              <button
                type="button"
                onClick={handleLogout}
                disabled={submitting}
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-danger hover:bg-danger-surface disabled:opacity-50"
              >
                <LogOut size={17} />

                {submitting
                  ? "Logging out..."
                  : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}