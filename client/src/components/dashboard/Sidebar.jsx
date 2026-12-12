import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import Calendar from "./Calendar";

export default function Sidebar({ taskCount = 0 }) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-line bg-canvas px-5 py-4 text-heading transition-colors duration-200">
      <Link to="/dashboard" className="self-start">
        <Logo />
      </Link>

      <div className="mt-10">
        <Calendar />
      </div>

      <section className="mt-10">
        <h2 className="mb-3 text-xs font-semibold text-heading">
          Tasks
        </h2>

        <Link
          to="/dashboard"
          className="flex items-center justify-between rounded-sm bg-[#f5f6f7] px-4 py-3 text-sm text-heading transition-colors hover:bg-hover dark:bg-surface dark:hover:bg-hover"
        >
          <span>Today</span>
          <span>{taskCount}</span>
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xs font-semibold text-heading">
          Lists
        </h2>

        <div className="space-y-1">
          <div
            title="Custom lists are not available yet"
            className="flex items-center justify-between px-4 py-3 text-sm text-muted"
          >
            <span>Daily Routine</span>
            <span>—</span>
          </div>

          <div
            title="Custom lists are not available yet"
            className="flex items-center justify-between px-4 py-3 text-sm text-muted"
          >
            <span>Study</span>
            <span>—</span>
          </div>
        </div>
      </section>
    </aside>
  );
}