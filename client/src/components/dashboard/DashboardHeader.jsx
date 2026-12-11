
import { useEffect, useRef, useState } from "react";
import { Moon, Bell, LogOut, Menu } from "lucide-react";
import { toast } from "react-toastify";

import { useAuth } from "../../hooks/useAuth";
import { getApiError } from "../../utils/api-error";

export default function DashboardHeader({ onMenuClick }) {
  const { user, logout } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);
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

  const handleLogout = async () => {
    setSubmitting(true);

    try {
      await logout();
      toast.success("Logout successful");
    } catch (error) {
      toast.error(getApiError(error, "Logout failed"));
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
        className="rounded-md p-2 text-heading hover:bg-slate-100 lg:hidden"
      >
        <Menu size={22} />
      </button>

      <div className="ml-auto flex items-center gap-5">
        <button
          type="button"
          disabled
          title="Dark mode is not available yet"
          aria-label="Dark mode unavailable"
          className="text-[#4b5563] disabled:cursor-not-allowed"
        >
          <Moon size={18} fill="currentColor" />
        </button>

        <button
          type="button"
          disabled
          title="Notifications are not available yet"
          aria-label="Notifications unavailable"
          className="text-[#4b5563] disabled:cursor-not-allowed"
        >
          <Bell size={18} fill="currentColor" />
        </button>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() =>
              setProfileOpen((previous) => !previous)
            }
            aria-label="User profile"
            aria-expanded={profileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e4edf9] text-sm font-semibold text-[#31557c]"
          >
            {initial}
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-line bg-white p-4 shadow-lg">
              <p className="truncate text-sm font-semibold">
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
                className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-sm text-danger hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut size={17} />

                {submitting ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
