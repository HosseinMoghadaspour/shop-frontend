import { useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";

import { useAuthStore } from "@/stores/auth.store";
import { normalizeDigits } from "@/lib/digits";

export function LoginPage() {
  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const [mobile, setMobile] =
    useState("");

  const requestOtp =
    useAuthStore(
      (state) => state.requestOtp,
    );

  const isLoading =
    useAuthStore(
      (state) => state.isLoading,
    );

  const error =
    useAuthStore(
      (state) => state.error,
    );

  async function handleSubmit(
    event: React.FormEvent,
  ) {
    event.preventDefault();

    if (!mobile.trim()) {
      return;
    }

    try {
      const result =
        await requestOtp(
          mobile.trim(),
        );

      const returnTo =
        searchParams.get(
          "returnTo",
        );

      const params =
        new URLSearchParams();

      params.set(
        "mobile",
        mobile.trim(),
      );

      if (returnTo) {
        params.set(
          "returnTo",
          returnTo,
        );
      }

      if (import.meta.env.DEV && result.developmentOtp) {
        params.set(
          "developmentOtp",
          result.developmentOtp,
        );
      }

      navigate(
        `/auth/verify?${params.toString()}`,
      );
    } catch {
      // error داخل store قرار گرفته است.
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-14">
      <Card className="w-full border border-border shadow-[0_24px_70px_rgba(20,32,68,0.10)]">
        <CardHeader className="px-6 pt-7 text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-accent p-2 text-primary">
           <img src="/adinaLogo.png" alt="آدینامارکت" className="h-full w-full object-contain" />
          </span>
          <CardTitle className="text-xl font-extrabold">به آدینامارکت خوش آمدید</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            برای ادامه خرید، شماره موبایلتان را وارد کنید.
          </p>
        </CardHeader>

        <CardContent className="px-6 pb-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div className="space-y-2">
              <Label htmlFor="mobile">
                شماره موبایل
              </Label>

              <Input
                id="mobile"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                className="h-12 rounded-xl border-input bg-muted/50"
                placeholder="09121234567"
                autoComplete="tel"
                maxLength={11}
                pattern="09[0-9]{9}"
                required
                value={mobile}
                onChange={(event) =>
                  setMobile(normalizeDigits(event.target.value).slice(0, 11))
                }
              />
            </div>

            {error && (
              <p
                role="alert"
                aria-live="polite"
                className="text-sm leading-6 text-destructive"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={
                isLoading ||
                !mobile.trim()
              }
            >
              {isLoading
                ? "در حال ارسال..."
                : "دریافت کد تأیید"}
            </Button>
            <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              اطلاعات شما نزد ما محفوظ است.
            </p>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
