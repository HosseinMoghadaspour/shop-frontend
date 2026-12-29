import { useCallback, useEffect, useState } from "react";
import { Building2, CreditCard, RefreshCw, ShieldCheck, Eye, EyeOff, Landmark } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminBankAccounts,
  updateAdminBankAccountVisibility,
  type AdminBankAccount,
} from "../services/admin-bank-accounts.api";

export function AdminBankAccountsPage() {
  const [accounts, setAccounts] = useState<AdminBankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminBankAccounts();
      setAccounts(data);
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      setError(message || "دریافت حساب‌های بانکی ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  async function handleToggle(account: AdminBankAccount) {
    const currentVisibility = account.OnlineShop_IsShow === true;
    const nextVisibility = !currentVisibility;

    if (nextVisibility && !account.IsActive) {
      setError("این حساب در حسابداری غیرفعال است و امکان نمایش آن وجود ندارد.");
      return;
    }

    setBusyId(account.RowID);
    setError("");

    try {
      const updated = await updateAdminBankAccountVisibility(account.RowID, nextVisibility);
      setAccounts((current) =>
        current.map((item) => (item.RowID === updated.RowID ? updated : item)),
      );
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      setError(message || "تغییر وضعیت حساب بانکی انجام نشد.");
    } finally {
      setBusyId(null);
    }
  }

  const visibleCount = accounts.filter(
    (item) => item.IsActive && item.OnlineShop_IsShow === true,
  ).length;

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <Building2 className="size-5" />
            <span>تنظیمات فروشگاه</span>
          </div>
          <h1 className="admin-title">مدیریت کارت‌ها و حساب‌های بانکی</h1>
          <p className="admin-description">
            حساب‌هایی را که مشتری هنگام پرداخت می‌بیند انتخاب کنید.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadAccounts()}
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
            label: "کل حساب‌ها",
            value: accounts.length,
            icon: Landmark,
            iconBg: "bg-sky-50 text-sky-600",
          },
          {
            label: "قابل نمایش در فروشگاه",
            value: visibleCount,
            icon: Eye,
            iconBg: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "مخفی از فروشگاه",
            value: accounts.length - visibleCount,
            icon: EyeOff,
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
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center p-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <Landmark className="size-8" />
            </span>
            <p className="mt-4 font-extrabold text-foreground">حساب بانکی ثبت نشده است.</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              حساب بانکی‌ای در دیتابیس پیدا نشد.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => {
            const isShown = account.OnlineShop_IsShow === true;
            const isBusy = busyId === account.RowID;
            const canEnable = account.IsActive;

            return (
              <Card
                key={account.RowID}
                className={`rounded-3xl shadow-card transition-all duration-300 ${
                  isShown && account.IsActive ? "border-emerald-200/80" : "border-border/70"
                }`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                          isShown && account.IsActive
                            ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <CreditCard className="size-5" />
                      </div>

                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-extrabold text-foreground">
                          {account.OnlineShop_BankName || account.RowName || "حساب بانکی"}
                        </h2>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          کد حساب: {account.RowCode || account.RowID}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        isShown && account.IsActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isShown && account.IsActive ? "نمایش در فروشگاه" : "مخفی"}
                    </span>
                  </div>

                  <div className="mt-4 rounded-2xl bg-gradient-to-bl from-[#0d2478] via-[#173fc4] to-[#2f6bff] p-4 text-white shadow-md">
                    <div className="flex items-center justify-between gap-2 text-[10px] text-blue-100/80">
                      <span>شماره کارت</span>
                      <CreditCard className="size-4" />
                    </div>
                    <p
                      dir="ltr"
                      className="mt-2 text-right text-base font-black tracking-[0.14em] tabular-nums sm:text-lg"
                    >
                      {account.OnlineShop_CardNumber
                        ? account.OnlineShop_CardNumber
                            .replace(/\D/g, "")
                            .replace(/(.{4})/g, "$1 ")
                            .trim()
                        : "ثبت نشده"}
                    </p>
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-white/15 pt-3 text-[11px]">
                      <div>
                        <p className="text-[10px] text-blue-100/70">صاحب حساب</p>
                        <p className="mt-0.5 font-bold">
                          {account.OnlineShop_AccountOwnerName || "ثبت نشده"}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-[10px] text-blue-100/70">شماره حساب</p>
                        <p dir="ltr" className="mt-0.5 font-bold tabular-nums">
                          {account.OnlineShop_AccountNumber || "ثبت نشده"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <div>
                      <p className="text-xs font-bold text-foreground">نمایش در فروشگاه</p>
                      <p className="mt-1 text-[10px] leading-5 text-muted-foreground">
                        {!account.IsActive
                          ? "این حساب در حسابداری غیرفعال است."
                          : isShown
                            ? "مشتری این حساب را می‌بیند."
                            : "این حساب برای مشتری مخفی است."}
                      </p>
                    </div>

                    <Switch
                      checked={isShown}
                      onCheckedChange={() => void handleToggle(account)}
                      disabled={isBusy || (!canEnable && !isShown)}
                      aria-label={`تغییر نمایش ${account.RowName || account.RowID}`}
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
          وضعیت حسابداری فقط خواندنی است. این صفحه صرفاً نمایش حساب را در فروشگاه کنترل
          می‌کند. برای نمایش حساب، نام بانک، نام صاحب حساب و حداقل یکی از شماره کارت یا
          شماره حساب باید ثبت شده باشد.
        </p>
      </div>
    </section>
  );
}
