import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Smartphone,
  AlertCircle,
  Loader2,
  RotateCcw,
  ShoppingBag,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { AuthShell } from "../components/AuthShell";
import { OtpInput } from "../components/OtpInput";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import {
  clearPendingCartAction,
  getPendingCartAction,
} from "@/features/cart/utils/pending-cart";

function getSafeReturnTo(value: string | null): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

const RESEND_SECONDS = 90;

export function VerifyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const mobile = searchParams.get("mobile") ?? "";
  const returnTo = getSafeReturnTo(searchParams.get("returnTo"));
  const developmentOtp = import.meta.env.DEV
    ? searchParams.get("developmentOtp")
    : null;

  const [code, setCode] = useState("");
  const [cartActionError, setCartActionError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);

  const verifyOtp = useAuthStore((state) => state.verifyOtp);
  const requestOtp = useAuthStore((state) => state.requestOtp);
  const clearError = useAuthStore((state) => state.clearError);
  const addItem = useCartStore((state) => state.addItem);
  const resetCart = useCartStore((state) => state.reset);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setResendSeconds((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const loginHref = (() => {
    const params = new URLSearchParams();
    if (mobile) params.set("mobile", mobile);
    const returnToParam = searchParams.get("returnTo");
    if (returnToParam) params.set("returnTo", returnToParam);
    const query = params.toString();
    return `/auth/login${query ? `?${query}` : ""}`;
  })();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!mobile || code.length !== 6 || isLoading) return;

    setCartActionError(null);
    clearError();

    try {
      await verifyOtp(mobile, code);
      resetCart();

      const pendingCartAction = getPendingCartAction();
      if (pendingCartAction) {
        try {
          await addItem(pendingCartAction.goodId, pendingCartAction.quantity);
          clearPendingCartAction();
        } catch {
          setCartActionError(
            "ورود با موفقیت انجام شد، اما افزودن محصول به سبد خرید انجام نشد.",
          );
          navigate("/cart", { replace: true });
          return;
        }
      }

      toast.success("خوش آمدید! ورود شما با موفقیت انجام شد.");
      navigate(returnTo, { replace: true });
    } catch {
      // خطای احراز هویت داخل Auth Store قرار می‌گیرد.
    }
  }

  async function handleResend() {
    if (!mobile || resendSeconds > 0 || resending) return;
    setResending(true);
    clearError();
    try {
      await requestOtp(mobile);
      setResendSeconds(RESEND_SECONDS);
      setCode("");
      toast.success("کد تأیید جدید برای شما ارسال شد.");
    } catch {
      // error در store ثبت می‌شود.
    } finally {
      setResending(false);
    }
  }

  if (!mobile) {
    return (
      <AuthShell
        eyebrow="تأیید شماره موبایل"
        visualTitle="یک قدم تا ورود به حساب"
        visualDescription="کد تأیید پیامک‌شده را وارد کنید تا وارد حساب کاربری خود شوید."
        backTo="/auth/login"
        backLabel="ورود به حساب"
        features={[
          {
            icon: LockKeyhole,
            title: "ورود امن",
            description: "کد تأیید فقط برای ورود به حساب شماست.",
          },
        ]}
      >
        <div className="surface-card flex flex-col items-center gap-3 p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertCircle className="size-7" />
          </span>
          <p className="font-extrabold text-foreground">شماره موبایل موجود نیست.</p>
          <p className="text-xs leading-6 text-muted-foreground">
            لطفاً برای دریافت کد تأیید، شماره موبایل خود را دوباره وارد کنید.
          </p>
          <Link
            to="/auth/login"
            className="mt-2 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground"
          >
            بازگشت به ورود
          </Link>
        </div>
      </AuthShell>
    );
  }

  const displayError = error ?? cartActionError;

  return (
    <AuthShell
      eyebrow="تأیید شماره موبایل"
      visualTitle="فقط یک کد تا شروع خرید"
      visualDescription="کد شش‌رقمی ارسال‌شده را وارد کنید تا وارد حساب کاربری خود شوید و خرید را ادامه دهید."
      backTo={loginHref}
      backLabel="ویرایش شماره"
      features={[
        {
          icon: Smartphone,
          title: "کد یکبارمصرف",
          description: "برای امنیت بیشتر، کد تأیید به شماره موبایل شما ارسال می‌شود.",
        },
        {
          icon: ShoppingBag,
          title: "ادامه سریع خرید",
          description: "پس از ورود، کالاهایی که انتخاب کرده‌اید در سبد خرید شما باقی می‌مانند.",
        },
        {
          icon: ShieldCheck,
          title: "حفاظت از اطلاعات",
          description: "ورود شما رمزنگاری‌شده است و اطلاعاتتان محفوظ می‌ماند.",
        },
      ]}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
          <LockKeyhole className="size-3.5" />
          تأیید هویت
        </span>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground">
          کد تأیید را وارد کنید
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          کد ۶ رقمی ارسال‌شده به شماره{" "}
          <span className="font-black text-foreground" dir="ltr">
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
          invalid={Boolean(displayError)}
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
          disabled={isLoading || code.length !== 6}
        >
          {isLoading ? (
            <>
              <Loader2 className="me-2 size-4 animate-spin" />
              در حال بررسی...
            </>
          ) : (
            "تأیید و ورود به حساب"
          )}
        </Button>

        <div className="flex flex-col items-center gap-2 text-center">
          {resendSeconds > 0 ? (
            <p className="text-xs text-muted-foreground">
              ارسال مجدد کد تا{" "}
              <span className="font-bold text-foreground">
                {resendSeconds.toLocaleString("fa-IR")}
              </span>{" "}
              ثانیه دیگر
            </p>
          ) : (
            <button
              type="button"
              onClick={() => void handleResend()}
              disabled={resending}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition hover:text-primary/80 disabled:opacity-50"
            >
              {resending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <RotateCcw className="size-3.5" />
              )}
              ارسال مجدد کد تأیید
            </button>
          )}

          <Link
            to={loginHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
          >
            <ArrowRight className="size-3.5" />
            ویرایش شماره موبایل
          </Link>
        </div>

        <p className="flex items-center justify-center gap-2 text-[11px] leading-6 text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
          کد تأیید فقط برای ورود به حساب شماست.
        </p>
      </form>
    </AuthShell>
  );
}
