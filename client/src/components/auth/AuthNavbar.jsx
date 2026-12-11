import { Link } from "react-router-dom";
import Logo from "../common/Logo";

export default function AuthNavbar() {
  return (
    <header className="relative z-20 flex h-[70px] w-full items-center justify-between border-b border-black/10 bg-white px-5 sm:px-10 lg:px-16">
      <Link to="/" aria-label="Listify home">
        <Logo />
      </Link>

      <nav className="flex items-center gap-5 text-xs font-medium text-heading sm:gap-10 sm:text-sm">
        <span>About us</span>
        <span>Contacts</span>
      </nav>
    </header>
  );
}