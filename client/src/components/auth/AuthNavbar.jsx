import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";

import Logo from "../common/Logo";
import { useTheme } from "../../hooks/useTheme";

export default function AuthNavbar() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="relative z-20 flex h-[70px] w-full items-center justify-between border-b border-black/10 bg-canvas px-5 transition-colors dark:border-line sm:px-10 lg:px-16">
      <Link to="/" aria-label="Listify home">
        <Logo />
      </Link>

      <nav className="flex items-center gap-3 text-xs font-medium text-heading sm:gap-10 sm:text-sm">
        <span>About us</span>
        <span>Contacts</span>

        <button
          type="button"
          onClick={toggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-full p-2 text-icon transition-colors hover:bg-hover hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          {isDark ? (
            <Sun size={18} />
          ) : (
            <Moon size={18} fill="currentColor" />
          )}
        </button>
      </nav>
    </header>
  );
}