import { useCallback, useEffect, useState } from "react";
import { CreditCard, RefreshCw, ShieldCheck, Wallet, CheckCircle2, XCircle, Layers } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminPaymentMethods,
  updateAdminPaymentMethod,
  type AdminPaymentMethod,
} from "../services/admin-payment-methods.api";

export function AdminPaymentMethodsPage() {
  const [methods, setMethods] = useState<AdminPaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadMethods = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminPaymentMethods();
      setMethods(data);
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      setError(message || "دریافت روش‌های پرداخت ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMethods();
  }, [loadMethods]);

  async function handleToggle(method: AdminPaymentMethod) {
    setBusyId(method.id);
    setError("");

    try {
      const updated = await updateAdminPaymentMethod(method.id, !method.isActive);
      setMethods((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      setError(message || "تغییر وضعیت روش پرداخت انجام نشد.");
    } finally {
      setBusyId(null);
    }
  }

  const activeCount = methods.filter((item) => item.isActive).length;

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <CreditCard className="size-5" />
            <span>تنظیمات فروشگاه</span>
          </div>
          <h1 className="admin-title">مدیریت روش‌های پرداخت</h1>
          <p className="admin-description">
            روش‌های پرداخت قابل استفاده مشتریان را مدیریت کنید و روش فعال را انتخاب نمایید.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadMethods()}
          disabled={loading}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "کل روش‌ها",
            value: methods.length,
            icon: Layers,
            iconTone: "from-slate-600 to-slate-800",
            iconBg: "bg-slate-100 text-slate-600",
          },
          {
            label: "روش‌های فعال",
            value: activeCount,
            icon: CheckCircle2,
            iconTone: "from-emerald-500 to-teal-600",
            iconBg: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "روش‌های غیرفعال",
            value: methods.length - activeCount,
            icon: XCircle,
            iconTone: "from-amber-500 to-orange-600",
            iconBg: "bg-amber-50 text-amber-600",
          },
        ].map(({ label, value, icon: Icon, iconBg }) => (
          <Card key={label} className="rounded-3xl border-border/70 shadow-card">
            <CardContent className="flex items-center justify-between gap-3 p-5">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-black tabular-nums text-foreground">
                  {value.toLocaleString("fa-IR")}
                </p>
              </div>
              <span className={`flex size-12 items-center justify-center rounded-2xl ${iconBg}`}>
                <Icon className="size-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-56 rounded-3xl" />
          ))}
        </div>
      ) : methods.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center p-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <CreditCard className="size-8" />
            </span>
            <p className="mt-4 font-extrabold text-foreground">روش پرداختی ثبت نشده است.</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              هیچ روش پرداختی در دیتابیس پیدا نشد.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {methods.map((method) => {
            const isBusy = busyId === method.id;
            const isSupportedPaymentMethod =
              method.enName === "CardToCard" || method.enName === "payInPlace";
            const canToggle = !isBusy && (isSupportedPaymentMethod || method.isActive);

            return (
              <Card
                key={method.id}
                className={`rounded-3xl shadow-card transition-all duration-300 ${
                  method.isActive
                    ? "border-emerald-200/80"
                    : "border-border/70 opacity-90"
                }`}
              >
                <CardContent className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                          method.isActive
                            ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {method.onlinePayType ? (
                          <Wallet className="size-5" />
                        ) : (
                          <CreditCard className="size-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-sm font-extrabold text-foreground">{method.name}</h2>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          شناسه: {method.id.toLocaleString("fa-IR")}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        method.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {method.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </div>

                  {method.description && (
                    <p className="mt-4 flex-1 text-xs leading-7 text-muted-foreground">
                      {method.description}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <div>
                      <p className="text-xs font-bold text-foreground">نمایش در فروشگاه</p>
                      <p className="mt-1 text-[10px] leading-5 text-muted-foreground">
                        {!isSupportedPaymentMethod
                          ? method.isActive
                            ? "این روش هنوز پشتیبانی نمی‌شود؛ لطفاً آن را غیرفعال کنید."
                            : "درگاه آنلاین این روش هنوز فعال نشده است."
                          : method.isActive
                            ? "مشتری می‌تواند این روش را انتخاب کند."
                            : "این روش برای سفارش‌های جدید در دسترس نیست."}
                      </p>
                    </div>

                    <Switch
                      checked={method.isActive}
                      onCheckedChange={() => void handleToggle(method)}
                      disabled={!canToggle}
                      aria-label={`تغییر وضعیت ${method.name}`}
                    />
                  </div>

                  {isBusy && (
                    <p className="mt-3 text-[11px] font-medium text-primary">
                      در حال ذخیره تغییرات...
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-7 text-amber-800">
        <ShieldCheck className="mt-1 size-4 shrink-0" />
        <p>
          غیرفعال‌کردن یک روش پرداخت، سفارش‌های قبلی را تغییر نمی‌دهد؛ فقط انتخاب آن برای
          سفارش‌های جدید محدود می‌شود.
        </p>
      </div>
    </section>
  );
}
