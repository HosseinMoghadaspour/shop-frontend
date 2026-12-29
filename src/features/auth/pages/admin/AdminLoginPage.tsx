import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Smartphone,
  UserRound,
  Loader2,
  AlertCircle,
  PackageSearch,
  ClipboardList,
  LayoutDashboard,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { useAuthStore } from "@/stores/auth.store";
import { normalizeDigits } from "@/lib/digits";

type LoginMethod = "password" | "mobile";

export function AdminLoginPage() {
  const navigate = useNavigate();

  const [method, setMethod] = useState<LoginMethod>("password");
  const [mobile, setMobile] = useState("");
  const [userLoginName, setUserLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const requestAdminOtp = useAuthStore((state) => state.requestAdminOtp);
  const loginAdminWithPassword = useAuthStore((state) => state.loginAdminWithPassword);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  function switchMethod(nextMethod: LoginMethod) {
    setMethod(nextMethod);
    setRedirecting(false);
    clearError();
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userLoginName.trim() || !password || isLoading) return;

    clearError();
    try {
      await loginAdminWithPassword(userLoginName.trim(), password);
      navigate("/admin/products", { replace: true });
    } catch {
      // The authentication store exposes the API error in the form.
    }
  }

  async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mobile.trim() || isLoading || redirecting) return;

    clearError();
    try {
      const result = await requestAdminOtp(mobile.trim());
      const params = new URLSearchParams({ mobile: mobile.trim() });
      if (import.meta.env.DEV && result.developmentOtp) {
        params.set("developmentOtp", result.developmentOtp);
      }
      navigate(`/admin/verify?${params.toString()}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (
        message.includes("شما مدیر نیستید") ||
        message.includes("اجازه ورود به پنل مدیریت")
      ) {
        setRedirecting(true);
        window.setTimeout(() => {
          navigate("/", { replace: true });
        }, 2500);
      }
    }
  }

  return (
    <AuthShell
      variant="fullscreen"
      eyebrow="پنل مدیریت آدینامارکت"
      visualTitle="مدیریت هوشمند فروشگاه، در یک نگاه"
      visualDescription="کالاها، سفارش‌ها، تصاویر و تنظیمات فروشگاه را از پنل اختصاصی مدیریت کنید."
      features={[
        {
          icon: PackageSearch,
          title: "مدیریت کالاها و تصاویر",
          description: "بارگذاری، برش و تعیین تصویر اصلی کالاها به‌سادگی.",
        },
        {
          icon: ClipboardList,
          title: "پیگیری سفارش‌ها",
          description: "بررسی سفارش‌ها، تعیین هزینه ارسال و مدیریت وضعیت پرداخت.",
        },
        {
          icon: LayoutDashboard,
          title: "کنترل کامل فروشگاه",
          description: "دسته‌بندی‌ها، اسلایدرها، شعب و روش‌های پرداخت در یک پنل.",
        },
      ]}
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
          <ShieldCheck className="size-3.5" />
          ورود مدیران
        </span>
        <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground">
          ورود به پنل مدیریت
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          برای ادامه، با اطلاعات حساب مدیریتی خود وارد شوید.
        </p>
      </div>

      <div className="mt-6 space-y-5">
        <div
          className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1"
          role="group"
          aria-label="روش ورود"
        >
          <button
            type="button"
            aria-pressed={method === "password"}
            onClick={() => switchMethod("password")}
            className={`flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold transition sm:text-sm ${
              method === "password"
                ? "bg-card text-primary shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <KeyRound className="size-4" />
            نام کاربری و رمز
          </button>
          <button
            type="button"
            aria-pressed={method === "mobile"}
            onClick={() => switchMethod("mobile")}
            className={`flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold transition sm:text-sm ${
              method === "mobile"
                ? "bg-card text-primary shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Smartphone className="size-4" />
            ورود با موبایل
          </button>
        </div>

        {method === "password" ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-login-name" className="text-xs font-bold text-foreground">
                نام کاربری
              </Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="admin-login-name"
                  type="text"
                  dir="ltr"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={50}
                  placeholder="نام کاربری"
                  className="h-12 rounded-2xl border-border/80 bg-background pl-10 text-left text-sm focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={userLoginName}
                  onChange={(event) => {
                    setUserLoginName(event.target.value);
                    clearError();
                  }}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-xs font-bold text-foreground">
                رمز عبور
              </Label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  autoComplete="current-password"
                  maxLength={256}
                  placeholder="رمز عبور خود را وارد کنید"
                  className="h-12 rounded-2xl border-border/80 bg-background pl-12 text-left text-sm focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError();
                  }}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                  className="absolute left-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  onClick={() => setShowPassword((value) => !value)}
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-xs leading-6 text-rose-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
              disabled={isLoading || !userLoginName.trim() || !password}
            >
              {isLoading ? (
                <>
                  <Loader2 className="me-2 size-4 animate-spin" />
                  در حال بررسی اطلاعات...
                </>
              ) : (
                "ورود به پنل مدیریت"
              )}
            </Button>

            <p className="text-center text-[11px] leading-6 text-muted-foreground">
              فقط حساب‌های فعال دارای دسترسی مدیریت می‌توانند وارد شوند.
            </p>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-mobile" className="text-xs font-bold text-foreground">
                شماره موبایل مدیر
              </Label>
              <div className="relative">
                <Smartphone className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="admin-mobile"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="09121234567"
                  className="h-12 rounded-2xl border-border/80 bg-background pl-10 text-left text-sm focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={mobile}
                  onChange={(event) => {
                    setMobile(normalizeDigits(event.target.value).slice(0, 11));
                    clearError();
                  }}
                  required
                  pattern="09[0-9]{9}"
                  maxLength={11}
                  disabled={isLoading}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                aria-live="polite"
                className="flex items-start gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-xs leading-6 text-rose-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}
            {redirecting && (
              <p role="alert" className="text-xs leading-6 text-rose-700">
                شما مدیر نیستید. در حال انتقال به صفحه اصلی...
              </p>
            )}

            <Button
              type="submit"
              className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
              disabled={isLoading || !mobile.trim() || redirecting}
            >
              {isLoading ? (
                <>
                  <Loader2 className="me-2 size-4 animate-spin" />
                  در حال ارسال کد...
                </>
              ) : (
                "دریافت کد ورود"
              )}
            </Button>

            <p className="text-center text-[11px] leading-6 text-muted-foreground">
              کد تأیید برای شماره موبایل مدیر ارسال می‌شود.
            </p>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
