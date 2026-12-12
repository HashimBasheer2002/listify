import { useState } from "react";
import { X } from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";

export default function DashboardLayout({
  children,
  taskCount = 0,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-canvas text-heading transition-colors duration-200">
      <div className="sticky top-0 hidden h-dvh w-[25%] min-w-[240px] max-w-[320px] shrink-0 lg:block">
        <Sidebar taskCount={taskCount} />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/25 dark:bg-black/60"
          />

          <div className="relative h-full w-[280px] max-w-[85vw] overflow-y-auto bg-canvas shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-6 z-10 rounded p-1 text-muted hover:bg-hover"
            >
              <X size={18} />
            </button>

            <Sidebar taskCount={taskCount} />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="px-5 pb-24 sm:px-7">
          {children}
        </main>
      </div>
    </div>
  );
}