import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ClipboardList,
  Search,
  RefreshCw,
  Eye,
  PackageCheck,
  Package,
  MapPin,
  Wallet,
  UserRound,
  X,
  Truck,
  Calculator,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getAdminOrderById,
  getAdminOrders,
  updateAdminOrderStatus,
  setAdminShippingQuote,
  type AdminOrder,
  type AdminOrderDetail,
  type AdminOrdersResult,
} from "@/features/admin/services/admin-orders.api";

const numberFormat = new Intl.NumberFormat("fa-IR");
const money = (value: number | null) => (value == null ? "—" : numberFormat.format(value));

const selectClass =
  "h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10 disabled:opacity-50";

const emptyResult: AdminOrdersResult = {
  items: [],
  statuses: { delivery: [], send: [], payment: [] },
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export function AdminOrdersPage() {
  const [result, setResult] = useState(emptyResult);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminOrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deliveryDraft, setDeliveryDraft] = useState("");
  const [sendDraft, setSendDraft] = useState("");
  const [shippingDraft, setShippingDraft] = useState("");
  const [shippingNoteDraft, setShippingNoteDraft] = useState("");
  const [shippingBusy, setShippingBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminOrders({ page, limit: 20, search: search || undefined });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت سفارش‌ها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function openDetails(order: AdminOrder) {
    setSelected(null);
    setDetailLoading(true);
    setError(null);
    try {
      const detail = await getAdminOrderById(order.id);
      setSelected(detail);
      setDeliveryDraft(detail.deliveryStatusId == null ? "" : String(detail.deliveryStatusId));
      setSendDraft(detail.sendStatusId == null ? "1" : String(detail.sendStatusId));
      setShippingDraft(detail.shippingCost == null ? "" : String(detail.shippingCost));
      setShippingNoteDraft(detail.workflow?.adminNote ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت جزئیات سفارش ناموفق بود.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function saveStatuses() {
    if (!selected) return;
    setBusy(selected.id);
    setError(null);
    setNotice(null);
    try {
      await updateAdminOrderStatus(selected.id, {
        ...(deliveryDraft ? { deliveryStatusId: Number(deliveryDraft) } : {}),
        ...(sendDraft ? { sendStatusId: Number(sendDraft) } : {}),
      });
      setNotice(`وضعیت سفارش ${numberFormat.format(selected.docNo)} ذخیره شد.`);
      await openDetails(selected);
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره وضعیت ناموفق بود.");
    } finally {
      setBusy(null);
    }
  }

  const dialogOpen = detailLoading || Boolean(selected);

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <ClipboardList className="size-5" />
            <span>فروش و پیگیری</span>
          </div>
          <h1 className="admin-title">مدیریت سفارش‌ها</h1>
          <p className="admin-description">
            سفارش‌ها را بررسی کنید، هزینه ارسال را تعیین کنید و مرحله پیشرفت و وضعیت پرداخت
            آن‌ها را مدیریت کنید.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void loadOrders()}
          disabled={loading}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      <Card className="rounded-3xl border-border/70 shadow-card">
        <CardContent className="p-4">
          <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="جست‌وجو با شماره سفارش..."
                aria-label="جست‌وجوی سفارش"
                className="h-11 pr-10"
              />
            </div>
            <Button type="submit" className="h-11 rounded-xl px-5">
              <Search className="me-2 size-4" />
              جست‌وجو
            </Button>
            {search && (
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
              >
                پاک کردن
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm leading-6 text-destructive"
        >
          {error}
        </div>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          <PackageCheck className="size-4 shrink-0" />
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm shadow-xs">
        <span className="text-xs text-muted-foreground">تعداد کل سفارش‌ها</span>
        <div className="flex items-center gap-2">
          {!loading && result.pagination.totalPages > 1 && (
            <span className="text-[11px] text-muted-foreground">
              صفحه {numberFormat.format(page)} از {numberFormat.format(result.pagination.totalPages)}
            </span>
          )}
          <strong className="rounded-full bg-primary/[0.07] px-3 py-1 text-xs font-black text-primary">
            {numberFormat.format(result.pagination.total)} سفارش
          </strong>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-3xl" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center px-4 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <ClipboardList className="size-8" />
            </span>
            <p className="mt-4 font-extrabold text-foreground">سفارشی برای نمایش پیدا نشد.</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              {search ? "عبارت جست‌وجو را تغییر دهید." : "هنوز سفارشی ثبت نشده است."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {result.items.map((order: AdminOrder) => (
            <Card
              key={order.id}
              className="rounded-3xl border-border/70 shadow-xs transition-all duration-300 hover:border-primary/20 hover:shadow-card"
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="grid flex-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                        <ClipboardList className="size-[18px]" />
                      </span>
                      <div>
                        <p className="text-[10px] text-muted-foreground">شماره سفارش</p>
                        <p className="mt-0.5 text-sm font-black text-foreground">
                          #{numberFormat.format(order.docNo)}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">تاریخ ثبت</p>
                      <p className="mt-1 text-xs font-semibold text-foreground/85">{order.date}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">مشتری</p>
                      <p className="mt-1 text-xs font-semibold text-foreground/85" dir="ltr">
                        {order.customerMobile || (order.customerId ? `مشتری ${order.customerId}` : "نامشخص")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-muted-foreground">مبلغ قابل پرداخت</p>
                      <p className="mt-1 text-sm font-black text-primary tabular-nums">
                        {money(order.payablePrice)} تومان
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-800">
                      {order.sendStatusName || "ثبت اولیه"}
                    </span>
                    <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800">
                      {order.paymentStatusName}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-xl text-xs font-bold"
                      onClick={() => void openDetails(order)}
                    >
                      <Eye className="me-1.5 size-4" />
                      جزئیات
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
          >
            قبلی
          </Button>
          <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground ring-1 ring-border">
            صفحه {numberFormat.format(page)} از {numberFormat.format(result.pagination.totalPages)}
          </span>
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page >= result.pagination.totalPages}
            onClick={() => setPage((value) => value + 1)}
          >
            بعدی
          </Button>
        </div>
      )}

      {/* دیالوگ جزئیات سفارش */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setDetailLoading(false);
          }
        }}
      >
        <DialogContent showCloseButton={false} className="max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl p-0 sm:max-w-3xl">
          {detailLoading ? (
            <div className="space-y-4 p-6">
              <Skeleton className="h-7 w-48" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-16 rounded-2xl" />
                <Skeleton className="h-16 rounded-2xl" />
              </div>
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-40 rounded-2xl" />
            </div>
          ) : selected ? (
            <>
              <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border/70 glass-bar px-5 py-4 sm:px-6">
                <DialogHeader className="space-y-1.5">
                  <p className="text-[11px] font-bold text-primary">جزئیات سفارش</p>
                  <DialogTitle className="text-xl font-black">
                    سفارش #{numberFormat.format(selected.docNo)}
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    تاریخ ثبت: {selected.date} · روش پرداخت: {selected.paymentMethodName}
                  </DialogDescription>
                </DialogHeader>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="بستن"
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-muted/40 p-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs">
                      <UserRound className="size-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">مشتری</p>
                      <p className="mt-0.5 truncate text-xs font-bold text-foreground" dir="ltr">
                        {selected.customerMobile || selected.customerId || "نامشخص"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-muted/40 p-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs">
                      <Wallet className="size-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] text-muted-foreground">روش پرداخت</p>
                      <p className="mt-0.5 truncate text-xs font-bold text-foreground">
                        {selected.paymentMethodName}
                      </p>
                    </div>
                  </div>
                </div>

                {selected.address && (
                  <div className="rounded-2xl border border-border/70 p-4">
                    <p className="flex items-center gap-2 text-xs font-extrabold text-foreground">
                      <MapPin className="size-4 text-primary" />
                      آدرس تحویل
                    </p>
                    <p className="mt-2.5 text-xs font-bold text-foreground/85">
                      {selected.address.recipient} -{" "}
                      <span dir="ltr">{selected.address.mobile}</span>
                    </p>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                      {selected.address.address}
                    </p>
                    {selected.address.postalCode && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        کد پستی: <span dir="ltr">{selected.address.postalCode}</span>
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="mb-2.5 flex items-center gap-2 text-xs font-extrabold text-foreground">
                    <Package className="size-4 text-primary" />
                    اقلام سفارش
                  </h3>
                  <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/70">
                    {selected.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-foreground">
                            {item.name || `کالا ${item.goodId}`}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">{item.code}</p>
                        </div>
                        <div className="flex items-center gap-4 text-[11px]">
                          <span className="rounded-full bg-muted px-2 py-0.5 font-bold text-muted-foreground">
                            × {numberFormat.format(item.quantity)}
                          </span>
                          <span className="text-muted-foreground">{money(item.unitPrice)}</span>
                          <span className="min-w-20 text-left font-black text-foreground">
                            {money(item.totalPrice)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 rounded-2xl bg-muted/40 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground">مبلغ کل</p>
                    <p className="mt-1 text-sm font-bold">{money(selected.totalPrice)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">تخفیف</p>
                    <p className="mt-1 text-sm font-bold text-emerald-600">
                      {money(selected.discountPrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground">قابل پرداخت</p>
                    <p className="mt-1 text-lg font-black text-primary">
                      {money(selected.payablePrice)} تومان
                    </p>
                  </div>
                </div>

                {selected.workflow && [1, 2, 5].includes(selected.workflow.status) && (
                  <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <Calculator className="size-5" />
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-amber-900">
                          {selected.workflow.status === 1
                            ? "تعیین هزینه ارسال"
                            : "ویرایش / ارسال مجدد هزینه ارسال"}
                        </h3>
                        <p className="mt-1 text-[11px] leading-6 text-amber-800">
                          {selected.workflow.status === 2
                            ? "هزینه ارسال قبلی در انتظار تأیید مشتری است؛ با ثبت مقدار جدید، پیشنهاد تازه‌ای برای مشتری ارسال می‌شود."
                            : selected.workflow.status === 5
                              ? "پیشنهاد قبلی توسط مشتری رد شده است؛ می‌توانید پیشنهاد جدیدی برای تأیید مشتری ثبت کنید."
                              : "پس از ثبت هزینه، مبلغ نهایی برای تأیید مشتری ارسال می‌شود."}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1.5 text-xs font-bold text-amber-900">
                        هزینه ارسال (تومان)
                        <Input
                          type="number"
                          min="0"
                          value={shippingDraft}
                          onChange={(event) => setShippingDraft(event.target.value)}
                          placeholder="مثلاً ۱۵۰۰۰۰"
                          className="h-11 bg-card text-left"
                          dir="ltr"
                        />
                      </label>
                      <label className="space-y-1.5 text-xs font-bold text-amber-900">
                        توضیح برای مشتری
                        <Input
                          value={shippingNoteDraft}
                          onChange={(event) => setShippingNoteDraft(event.target.value)}
                          maxLength={500}
                          placeholder="اختیاری"
                          className="h-11 bg-card"
                        />
                      </label>
                    </div>
                    <Button
                      className="h-11 rounded-xl text-xs font-bold"
                      disabled={
                        shippingBusy ||
                        shippingDraft.trim() === "" ||
                        !Number.isFinite(Number(shippingDraft)) ||
                        Number(shippingDraft) < 0
                      }
                      onClick={async () => {
                        try {
                          setShippingBusy(true);
                          await setAdminShippingQuote(selected.id, {
                            shippingCost: Number(shippingDraft),
                            adminNote: shippingNoteDraft,
                          });
                          setNotice("هزینه ارسال ثبت و برای تأیید مشتری ارسال شد.");
                          await openDetails(selected);
                          await loadOrders();
                        } catch (error) {
                          setError(
                            error instanceof Error
                              ? error.message
                              : "ثبت هزینه ارسال ناموفق بود.",
                          );
                        } finally {
                          setShippingBusy(false);
                        }
                      }}
                    >
                      {shippingBusy ? "در حال ثبت..." : "ثبت هزینه ارسال"}
                    </Button>
                  </div>
                )}

                {selected.workflow && ![1, 2, 5].includes(selected.workflow.status) && (
                  <div className="rounded-2xl border border-border/70 bg-muted/30 p-4 text-xs">
                    <p className="font-extrabold text-foreground">
                      وضعیت گردش سفارش:{" "}
                      {selected.workflow.status === 3
                        ? "در انتظار پرداخت"
                        : selected.workflow.status === 4
                          ? "پرداخت تأیید شده"
                          : "لغو شده"}
                    </p>
                    {selected.workflow.shippingCost != null && (
                      <p className="mt-1.5 text-muted-foreground">
                        هزینه ارسال: {money(selected.workflow.shippingCost)} تومان
                      </p>
                    )}
                    {selected.workflow.adminNote && (
                      <p className="mt-1 text-muted-foreground">
                        توضیح: {selected.workflow.adminNote}
                      </p>
                    )}
                  </div>
                )}

                <div className="rounded-2xl border border-border/70 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-extrabold text-foreground">
                    <Truck className="size-4 text-primary" />
                    وضعیت ارسال و مرحله سفارش
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="space-y-1.5 text-xs font-bold text-foreground">
                      وضعیت ارسال
                      <select
                        value={deliveryDraft}
                        onChange={(event) => setDeliveryDraft(event.target.value)}
                        className={selectClass}
                      >
                        {result.statuses.delivery.map((status) => (
                          <option key={status.RowID} value={status.RowID}>
                            {status.RowName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1.5 text-xs font-bold text-foreground">
                      مرحله سفارش
                      <select
                        value={sendDraft}
                        onChange={(event) => setSendDraft(event.target.value)}
                        className={selectClass}
                      >
                        {result.statuses.send.map((status) => (
                          <option key={status.RowID} value={status.RowID}>
                            {status.RowName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="space-y-1.5 text-xs font-bold text-foreground">
                      وضعیت پرداخت
                      <div className="flex h-11 items-center rounded-xl border border-border bg-muted/40 px-3 text-xs font-semibold text-muted-foreground">
                        {selected.paymentStatusName}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[10px] leading-5 text-amber-700">
                    تغییر مرحله سفارش فقط مقدار ثبت‌شده را به‌روزرسانی می‌کند و به‌معنای
                    برگشت وجه یا اصلاح موجودی انبار نیست.
                  </p>
                  <div className="flex shrink-0 justify-end gap-2">
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => setSelected(null)}
                    >
                      انصراف
                    </Button>
                    <Button
                      className="rounded-xl text-xs font-bold shadow-md shadow-primary/20"
                      disabled={busy === selected.id || (!deliveryDraft && !sendDraft)}
                      onClick={() => void saveStatuses()}
                    >
                      <PackageCheck className="me-2 size-4" />
                      {busy === selected.id ? "در حال ذخیره..." : "ذخیره وضعیت‌ها"}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
