import AuthNavbar from "../components/auth/AuthNavbar";
import AuthBackground from "../components/auth/AuthBackground";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-heading transition-colors duration-200">
      <AuthNavbar />

      <main className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-8">
        <AuthBackground />

        <section className="relative z-10 flex w-full max-w-[820px] flex-col items-center rounded-[36px] border border-white/80 bg-[#f5f7f8]/75 px-6 py-10 shadow-[0_3px_4px_rgba(0,0,0,0.18)] backdrop-blur-[1px] dark:border-line dark:bg-surface/90 dark:shadow-xl sm:px-12 sm:py-14 lg:w-[57vw]">
          <div className="max-w-[300px] text-center">
            <h1 className="text-xl font-semibold text-primary sm:text-2xl">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </section>
      </main>
    </div>
  );
}