import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ShieldCheck,
  Smartphone,
  ShoppingBag,
  PackageSearch,
  Loader2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "../components/AuthShell";
import { useAuthStore } from "@/stores/auth.store";
import { normalizeDigits } from "@/lib/digits";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mobile, setMobile] = useState(() => {
    const initial = searchParams.get("mobile") ?? "";
    return normalizeDigits(initial).replace(/\D/g, "").slice(0, 11);
  });
  const [localError, setLocalError] = useState<string | null>(null);

  const requestOtp = useAuthStore((state) => state.requestOtp);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const cleanMobile = normalizeDigits(mobile).replace(/\D/g, "");
    if (!/^09\d{9}$/.test(cleanMobile)) {
      setLocalError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود؛ مثال: ۰۹۱۲۱۲۳۴۵۶۷");
      return;
    }
    setLocalError(null);

    try {
      const result = await requestOtp(cleanMobile);

      const returnTo = searchParams.get("returnTo");
      const params = new URLSearchParams();
      params.set("mobile", cleanMobile);
      if (returnTo) params.set("returnTo", returnTo);
      if (import.meta.env.DEV && result.developmentOtp) {
        params.set("developmentOtp", result.developmentOtp);
      }

      navigate(`/auth/verify?${params.toString()}`);
    } catch {
      // error داخل store قرار گرفته است.
    }
  }

  const displayError = localError ?? error;

  return (
    <AuthShell
      eyebrow="ورود امن به فروشگاه"
      visualTitle="خرید آنلاین، سریع و بدون دغدغه"
      visualDescription="با ورود به حساب کاربری، سبد خرید، آدرس‌ها و سفارش‌های خود را در یک نگاه مدیریت کنید."
      backTo="/"
      backLabel="بازگشت به فروشگاه"
      features={[
        {
          icon: ShoppingBag,
          title: "سبد خرید همیشه همراه شما",
          description: "کالاهای انتخابی‌تان را ذخیره کنید و در هر زمان خرید را کامل کنید.",
        },
        {
          icon: PackageSearch,
          title: "پیگیری آسان سفارش‌ها",
          description: "وضعیت پرداخت، آماده‌سازی و ارسال سفارش را لحظه‌ای ببینید.",
        },
        {
          icon: ShieldCheck,
          title: "ورود امن با کد یکبارمصرف",
          description: "بدون نیاز به رمز عبور؛ فقط با شماره موبایل تأییدشده وارد شوید.",
        },
      ]}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
          <Smartphone className="size-3.5" />
          ورود یا ثبت‌نام
        </span>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-[1.75rem]">
          به آدینامارکت خوش آمدید
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          شماره موبایل خود را وارد کنید تا کد تأیید برایتان ارسال شود. اگر حساب
          ندارید، در همین مرحله حساب شما ساخته می‌شود.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="mobile" className="text-xs font-bold text-foreground">
            شماره موبایل
          </Label>

          <div className="relative">
            <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <Input
              id="mobile"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              className="h-12 rounded-2xl border-border/80 bg-background pr-11 text-left text-sm font-semibold tracking-wide shadow-xs focus-visible:ring-4 focus-visible:ring-primary/10"
              placeholder="09121234567"
              autoComplete="tel"
              autoFocus
              maxLength={11}
              value={mobile}
              onChange={(event) => {
                setMobile(normalizeDigits(event.target.value).replace(/\D/g, "").slice(0, 11));
                setLocalError(null);
                clearError();
              }}
            />
          </div>
          <p className="text-[11px] leading-5 text-muted-foreground">
            کد تأیید به این شماره پیامک می‌شود.
          </p>
        </div>

        {displayError && (
          <p
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-6 text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {displayError}
          </p>
        )}

        <Button
          type="submit"
          className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
          disabled={isLoading || !mobile.trim()}
        >
          {isLoading ? (
            <>
              <Loader2 className="me-2 size-4 animate-spin" />
              در حال ارسال کد...
            </>
          ) : (
            <>
              دریافت کد تأیید
              <ArrowLeft className="ms-2 size-4" />
            </>
          )}
        </Button>

        <p className="flex items-center justify-center gap-2 text-[11px] leading-6 text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
          با ورود، قوانین و حریم خصوصی فروشگاه را می‌پذیرید.
        </p>
      </form>
    </AuthShell>
  );
}
