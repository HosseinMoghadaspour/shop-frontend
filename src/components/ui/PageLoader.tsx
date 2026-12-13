interface PageLoaderProps {
  label?: string;
}

export function PageLoader({
  label = "در حال بارگذاری صفحه...",
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      dir="rtl"
      className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-background/90 px-5 backdrop-blur-md"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex size-32 items-center justify-center">
          <span className="absolute inset-1 rounded-full border-2 border-border" />
          <span className="adina-loader__orbit absolute inset-1 rounded-full border-[3px] border-transparent border-t-primary border-l-primary/40" />
          <span className="adina-loader__glow absolute inset-5 rounded-[2rem] bg-primary/10 blur-xl" />
          <span className="adina-loader__logo-wrap relative flex size-[5.25rem] items-center justify-center rounded-[1.65rem] border border-border bg-card p-3 shadow-[var(--shadow-card)]">
            <img
              src="/adinaLogo.png"
              alt="لوگوی آدینامارکت"
              className="adina-loader__logo h-full w-full object-contain"
              fetchPriority="high"
            />
          </span>
        </div>

        <p className="mt-4 text-base font-black tracking-tight text-foreground">
          آدینامارکت
        </p>
        <p className="mt-1.5 text-xs font-medium text-muted-foreground">
          {label}
        </p>

        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          <span className="adina-loader__dot size-1.5 rounded-full bg-primary" />
          <span className="adina-loader__dot adina-loader__dot--delay-1 size-1.5 rounded-full bg-primary/70" />
          <span className="adina-loader__dot adina-loader__dot--delay-2 size-1.5 rounded-full bg-primary/50" />
        </div>
      </div>
    </div>
  );
}
