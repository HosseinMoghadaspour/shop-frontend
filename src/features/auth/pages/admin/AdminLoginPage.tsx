import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Smartphone,
  Store,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/stores/auth.store";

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
  const loginAdminWithPassword = useAuthStore(
    (state) => state.loginAdminWithPassword,
  );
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

      // The development OTP is only passed through in local development.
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
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7fc] px-4 py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-32 size-[420px] rounded-full bg-blue-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 size-[420px] rounded-full bg-indigo-200/30 blur-3xl"
      />

      <div className="relative w-full max-w-[440px]">
        <div className="mb-6 flex items-center justify-center gap-2 text-sm font-bold text-slate-500">
          <span className="flex size-8 items-center justify-center rounded-xl bg-white text-[#0033ff] shadow-sm ring-1 ring-slate-200/80">
            <Store className="size-4" />
          </span>
          آدینامارکت
        </div>

        <Card className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/95 shadow-[0_24px_80px_rgba(20,32,68,0.10)] backdrop-blur">
          <div className="h-1.5 bg-gradient-to-l from-[#0033ff] via-[#4268ff] to-[#8ba1ff]" />

          <CardHeader className="space-y-4 px-6 pb-5 pt-8 sm:px-8">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0033ff] ring-1 ring-blue-100">
              <ShieldCheck className="size-7" />
            </div>

            <div className="space-y-2 text-center">
              <CardTitle className="text-[22px] font-black tracking-tight text-[#142044]">
                ورود به پنل مدیریت
              </CardTitle>
              <p className="text-sm leading-6 text-slate-500">
                برای ادامه، با اطلاعات حساب مدیریتی خود وارد شوید.
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 px-6 pb-8 sm:px-8">
            <div
              className="grid grid-cols-2 gap-1 rounded-2xl bg-[#f1f4fa] p-1"
              role="group"
              aria-label="روش ورود"
            >
              <button
                type="button"
                aria-pressed={method === "password"}
                onClick={() => switchMethod("password")}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition ${
                  method === "password"
                    ? "bg-white text-[#0033ff] shadow-sm ring-1 ring-slate-200/70"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <KeyRound className="size-4" />
                نام کاربری و رمز
              </button>
              <button
                type="button"
                aria-pressed={method === "mobile"}
                onClick={() => switchMethod("mobile")}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition ${
                  method === "mobile"
                    ? "bg-white text-[#0033ff] shadow-sm ring-1 ring-slate-200/70"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Smartphone className="size-4" />
                ورود با موبایل
              </button>
            </div>

            {method === "password" ? (
              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="admin-login-name"
                    className="text-sm font-bold text-slate-700"
                  >
                    نام کاربری
                  </Label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
                    <Input
                      id="admin-login-name"
                      type="text"
                      dir="ltr"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={50}
                      placeholder="userLoginName"
                      className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-left placeholder:text-left focus-visible:bg-white"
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
                  <Label
                    htmlFor="admin-password"
                    className="text-sm font-bold text-slate-700"
                  >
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
                      className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-12 text-left placeholder:text-right focus-visible:bg-white"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearError();
                      }}
                      required
                      disabled={isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"}
                      className="absolute left-1 top-1/2 size-10 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      onClick={() => setShowPassword((value) => !value)}
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="size-[18px]" />
                      ) : (
                        <Eye className="size-[18px]" />
                      )}
                    </Button>
                  </div>
                </div>

                {error && (
                  <p role="alert" aria-live="polite" className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm leading-6 text-rose-700">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-[#0033ff] text-sm font-extrabold shadow-lg shadow-blue-700/15 hover:bg-[#002ce0]"
                  disabled={isLoading || !userLoginName.trim() || !password}
                >
                  {isLoading ? "در حال بررسی اطلاعات..." : "ورود به پنل مدیریت"}
                </Button>

                <p className="text-center text-xs leading-6 text-slate-400">
                  فقط حساب‌های فعال دارای دسترسی مدیریت می‌توانند وارد شوند.
                </p>
              </form>
            ) : (
              <form onSubmit={handleOtpSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="admin-mobile"
                    className="text-sm font-bold text-slate-700"
                  >
                    شماره موبایل مدیر
                  </Label>
                  <div className="relative">
                    <Smartphone className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-slate-400" />
                    <Input
                      id="admin-mobile"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      autoComplete="tel"
                      placeholder="09121234567"
                      className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-left focus-visible:bg-white"
                      value={mobile}
                      onChange={(event) => {
                        setMobile(event.target.value);
                        clearError();
                      }}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" aria-live="polite" className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm leading-6 text-rose-700">
                    {error}
                  </p>
                )}
                {redirecting && (
                  <p role="alert" className="text-sm leading-6 text-rose-700">
                    شما مدیر نیستید. در حال انتقال به صفحه اصلی...
                  </p>
                )}

                <Button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-[#0033ff] text-sm font-extrabold shadow-lg shadow-blue-700/15 hover:bg-[#002ce0]"
                  disabled={isLoading || !mobile.trim() || redirecting}
                >
                  {isLoading ? "در حال ارسال کد..." : "دریافت کد ورود"}
                </Button>

                <p className="text-center text-xs leading-6 text-slate-400">
                  کد تأیید برای شماره موبایل مدیر ارسال می‌شود.
                </p>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          دسترسی غیرمجاز به این بخش امکان‌پذیر نیست.
        </p>
      </div>
    </main>
  );
}
