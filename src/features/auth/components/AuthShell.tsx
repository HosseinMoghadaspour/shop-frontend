import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

interface AuthFeature {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
}

interface AuthShellProps {
  children: ReactNode;
  eyebrow?: string;
  visualTitle: string;
  visualDescription: string;
  features: AuthFeature[];
  variant?: "embedded" | "fullscreen";
  backTo?: string;
  backLabel?: string;
}

export function AuthShell({
  children,
  eyebrow = "آدینامارکت",
  visualTitle,
  visualDescription,
  features,
  variant = "embedded",
  backTo,
  backLabel = "بازگشت",
}: AuthShellProps) {
  const panel = (
    <div className="grid overflow-hidden rounded-[2rem] border border-border/70 bg-card shadow-float lg:grid-cols-[1.02fr_1fr]">
      {/* فرم */}
      <div className="relative flex flex-col justify-center p-6 sm:p-9 lg:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-primary/[0.05] blur-3xl" />

        <div className="relative">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5" aria-label="آدینامارکت">
              <span className="flex size-11 items-center justify-center overflow-hidden rounded-2xl border border-border bg-white shadow-xs">
                <img src="/adinaLogo.png" alt="آدینامارکت" className="size-full object-contain p-0.5" />
              </span>
              <span className="text-base font-black text-foreground">
                آدینا<span className="text-primary">مارکت</span>
              </span>
            </Link>

            {backTo && (
              <Link
                to={backTo}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground transition hover:text-primary"
              >
                {backLabel}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>

          {children}
        </div>
      </div>

      {/* پنل تصویری */}
      <div className="brand-gradient relative hidden overflow-hidden p-9 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full border-[36px] border-white/[0.08]" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 size-72 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="grid-pattern pointer-events-none absolute inset-0 opacity-[0.18]" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-blue-50 backdrop-blur">
            <ShieldCheck className="size-3.5" />
            {eyebrow}
          </span>
          <h2 className="mt-5 text-2xl font-black leading-[2.6rem] tracking-tight xl:text-[1.75rem]">
            {visualTitle}
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-8 text-blue-50/85">{visualDescription}</p>
        </div>

        <ul className="relative mt-8 space-y-4">
          {features.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-white ring-1 ring-white/20 backdrop-blur">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">{title}</p>
                <p className="mt-0.5 text-xs leading-6 text-blue-50/75">{description}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="relative mt-8 flex items-center gap-2 border-t border-white/15 pt-5 text-[11px] text-blue-100/80">
          <CheckCircle2 className="size-4 text-emerald-300" />
          اطلاعات شما نزد ما محفوظ است و فقط برای پردازش سفارش استفاده می‌شود.
        </div>
      </div>
    </div>
  );

  if (variant === "fullscreen") {
    return (
      <main
        dir="rtl"
        className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10"
      >
        <div className="pointer-events-none absolute -right-36 -top-32 size-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-32 size-[420px] rounded-full bg-sky-300/20 blur-3xl" />
        <div className="relative w-full max-w-[980px]">{panel}</div>
      </main>
    );
  }

  return (
    <section dir="rtl" className="relative -mt-2 py-3 sm:py-6">
      <div className="mx-auto w-full max-w-[1060px]">{panel}</div>
    </section>
  );
}
