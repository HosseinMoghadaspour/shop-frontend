import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ShieldCheck, Smartphone, AlertCircle, Loader2, LayoutDashboard, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { OtpInput } from "@/features/auth/components/OtpInput";
import { useAuthStore } from "@/stores/auth.store";

export function AdminVerifyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const mobile = searchParams.get("mobile")?.trim() ?? "";
  const developmentOtp = import.meta.env.DEV ? searchParams.get("developmentOtp") : null;

  const [code, setCode] = useState("");

  const verifyAdminOtp = useAuthStore((state) => state.verifyAdminOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mobile || code.length !== 6 || isLoading) return;

    clearError();
    try {
      await verifyAdminOtp(mobile, code);
      navigate("/admin/products", { replace: true });
    } catch {
      // پیام خطا از طریق auth.store نمایش داده می‌شود.
    }
  }

  if (!mobile) {
    return (
      <AuthShell
        variant="fullscreen"
        eyebrow="پنل مدیریت آدینامارکت"
        visualTitle="تأیید هویت مدیر"
        visualDescription="برای ورود به پنل مدیریت، کد تأیید پیامک‌شده را وارد کنید."
        backTo="/admin/login"
        backLabel="ورود مدیر"
        features={[
          {
            icon: ShieldCheck,
            title: "دسترسی امن",
            description: "ورود مدیران با کد یکبارمصرف تأیید می‌شود.",
          },
        ]}
      >
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertCircle className="size-8" />
          </span>
          <p className="text-lg font-extrabold text-foreground">شماره موبایل موجود نیست.</p>
          <p className="max-w-sm text-xs leading-6 text-muted-foreground">
            لطفاً برای ورود به پنل مدیریت، شماره موبایل خود را دوباره وارد کنید.
          </p>
          <Button
            className="mt-2 rounded-xl"
            onClick={() => navigate("/admin/login", { replace: true })}
          >
            بازگشت به ورود مدیر
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      variant="fullscreen"
      eyebrow="پنل مدیریت آدینامارکت"
      visualTitle="ورود امن به پنل مدیریت"
      visualDescription="کد ارسال‌شده را وارد کنید تا به بخش‌های مدیریتی فروشگاه دسترسی پیدا کنید."
      backTo="/admin/login"
      backLabel="تغییر شماره"
      features={[
        {
          icon: Smartphone,
          title: "کد یکبارمصرف",
          description: "کد ۶ رقمی به شماره موبایل مدیر ارسال شده است.",
        },
        {
          icon: LayoutDashboard,
          title: "دسترسی کامل مدیریتی",
          description: "مدیریت کالاها، سفارش‌ها، دسته‌بندی‌ها و تنظیمات فروشگاه.",
        },
        {
          icon: ShieldCheck,
          title: "امنیت بالا",
          description: "دسترسی غیرمجاز به این بخش امکان‌پذیر نیست.",
        },
      ]}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
          <LockKeyhole className="size-3.5" />
          تأیید ورود مدیر
        </span>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground">
          کد تأیید را وارد کنید
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          کد ارسال‌شده برای شماره{" "}
          <span dir="ltr" className="font-black text-foreground">
            {mobile}
          </span>{" "}
          را وارد کنید.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <OtpInput
          value={code}
          onChange={(value) => {
            setCode(value);
            clearError();
          }}
          disabled={isLoading}
          autoFocus
          invalid={Boolean(error)}
          ariaLabel="کد تأیید مدیر"
        />

        {developmentOtp && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-center text-xs text-amber-800">
            کد تأیید (فقط در محیط توسعه):{" "}
            <button
              type="button"
              className="font-black tracking-widest underline"
              onClick={() => setCode(developmentOtp)}
            >
              {developmentOtp}
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-6 text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
          disabled={isLoading || code.length !== 6}
        >
          {isLoading ? (
            <>
              <Loader2 className="me-2 size-4 animate-spin" />
              در حال بررسی...
            </>
          ) : (
            "تأیید و ورود به پنل"
          )}
        </Button>

        <Link
          to="/admin/login"
          className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground transition hover:text-primary"
        >
          <ArrowRight className="size-4" />
          تغییر شماره موبایل
        </Link>
      </form>
    </AuthShell>
  );
}
