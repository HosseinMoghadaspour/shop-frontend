import { useCallback, useEffect, useState } from "react";
import {
  Headset,
  RefreshCw,
  ExternalLink,
  Save,
  MessageSquareText,
  AlertTriangle,
  CalendarDays,
  UserRound,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminOrderRequests,
  updateAdminOrderRequest,
  type AdminOrderRequest,
} from "@/features/admin/services/admin-order-requests.api";

const numberFormat = new Intl.NumberFormat("fa-IR");
const statusLabel: Record<number, string> = {
  1: "ثبت‌شده",
  2: "در حال بررسی",
  3: "بسته‌شده",
  4: "رد شده",
};

const statusTone: Record<number, string> = {
  1: "bg-amber-50 text-amber-700 border-amber-200",
  2: "bg-sky-50 text-sky-700 border-sky-200",
  3: "bg-emerald-50 text-emerald-700 border-emerald-200",
  4: "bg-rose-50 text-rose-700 border-rose-200",
};

const filterOptions = [
  ["all", "همه"],
  ["1", "ثبت‌شده"],
  ["2", "در حال بررسی"],
  ["3", "پاسخ داده‌شده"],
  ["4", "رد شده"],
] as const;

export function AdminOrderRequestsPage() {
  const [items, setItems] = useState<AdminOrderRequest[]>([]);
  const [filter, setFilter] = useState("all");
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [statuses, setStatuses] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminOrderRequests(
        filter === "all" ? undefined : Number(filter),
      );
      setItems(result.items);
      setResponses(
        Object.fromEntries(result.items.map((item) => [item.id, item.adminResponse || ""])),
      );
      setStatuses(Object.fromEntries(result.items.map((item) => [item.id, item.status])));
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت درخواست‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(item: AdminOrderRequest) {
    setBusy(item.id);
    setError(null);
    setNotice(null);
    try {
      await updateAdminOrderRequest(
        item.id,
        statuses[item.id] ?? item.status,
        responses[item.id] ?? "",
      );
      setNotice("پاسخ و وضعیت درخواست ذخیره شد.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره درخواست ناموفق بود.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <Headset className="size-5" />
            <span>خدمات مشتریان</span>
          </div>
          <h1 className="admin-title">درخواست‌ها و پشتیبانی</h1>
          <p className="admin-description">
            درخواست‌های لغو و پیام‌های پشتیبانی مشتریان را بررسی، پاسخ و پیگیری کنید.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void load()}
          disabled={loading}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-7 text-amber-900">
        <AlertTriangle className="mt-1 size-4 shrink-0" />
        <p>
          تغییر وضعیت این درخواست فقط نتیجه بررسی پشتیبانی را ثبت می‌کند. تأیید درخواست
          لغو در این صفحه به‌تنهایی سفارش را لغو نمی‌کند و سند برگشت انبار یا عملیات
          بازپرداخت ایجاد نمی‌شود.
        </p>
      </div>

      <div role="group" aria-label="فیلتر وضعیت درخواست" className="flex flex-wrap gap-2">
        {filterOptions.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`h-9 rounded-full border px-4 text-xs font-bold transition ${
              filter === value
                ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-3xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center px-4 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <Headset className="size-8" />
            </span>
            <p className="mt-4 font-extrabold text-foreground">درخواستی در این بخش وجود ندارد.</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              در حال حاضر درخواست پشتیبانی یا لغوی با این وضعیت ثبت نشده است.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="surface-card overflow-hidden rounded-3xl transition-all duration-300 hover:border-primary/15"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 bg-gradient-to-l from-primary/[0.03] to-transparent p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${
                      item.requestType === 1
                        ? "bg-rose-50 text-rose-600"
                        : "bg-primary/[0.08] text-primary"
                    }`}
                  >
                    <MessageSquareText className="size-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          item.requestType === 1
                            ? "bg-rose-50 text-rose-700"
                            : "bg-primary/[0.07] text-primary"
                        }`}
                      >
                        {item.requestType === 1 ? "درخواست لغو سفارش" : "پشتیبانی"}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                          statusTone[item.status] ?? "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {statusLabel[item.status]}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-black text-foreground">
                      سفارش #{numberFormat.format(item.orderDocNo)}
                    </h2>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5" />
                        {item.orderDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UserRound className="size-3.5" />
                        {item.customerName || "مشتری"} ·{" "}
                        <span dir="ltr">{item.customerMobile || "بدون شماره"}</span>
                      </span>
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/orders"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-bold text-muted-foreground shadow-xs transition hover:border-primary/30 hover:text-primary"
                >
                  مشاهده سفارش
                  <ExternalLink className="size-3.5" />
                </Link>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="rounded-2xl bg-muted/40 p-4">
                  <p className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground">
                    <MessageSquareText className="size-3.5" />
                    متن مشتری
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-7 text-foreground/85">
                    {item.message || "درخواست لغو بدون توضیح"}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-[190px_minmax(0,1fr)]">
                  <label className="space-y-1.5 text-xs font-bold text-foreground">
                    وضعیت درخواست
                    <select
                      value={statuses[item.id] ?? item.status}
                      onChange={(event) =>
                        setStatuses((current) => ({
                          ...current,
                          [item.id]: Number(event.target.value),
                        }))
                      }
                      className="h-11 w-full rounded-xl border border-input bg-card px-3 text-xs font-semibold shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10"
                    >
                      <option value={1}>ثبت‌شده</option>
                      <option value={2}>در حال بررسی</option>
                      <option value={3}>بسته‌شده</option>
                      <option value={4}>رد شده</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 text-xs font-bold text-foreground">
                    پاسخ برای مشتری
                    <Textarea
                      rows={2}
                      maxLength={1000}
                      value={responses[item.id] ?? ""}
                      onChange={(event) =>
                        setResponses((current) => ({
                          ...current,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="پاسخ یا توضیحی که مشتری در پیگیری سفارش می‌بیند..."
                      className="min-h-11 rounded-xl text-xs leading-6"
                    />
                  </label>
                </div>

                <div className="flex justify-end border-t border-border/70 pt-4">
                  <Button
                    onClick={() => void save(item)}
                    disabled={busy === item.id}
                    className="h-11 rounded-xl px-5 text-xs font-extrabold shadow-md shadow-primary/20"
                  >
                    {busy === item.id ? (
                      <Loader2 className="me-2 size-4 animate-spin" />
                    ) : (
                      <Save className="me-2 size-4" />
                    )}
                    {busy === item.id ? "در حال ذخیره..." : "ذخیره پاسخ و وضعیت"}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
