import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Receipt,
  CheckCircle2,
  XCircle,
  CreditCard,
  UserRound,
  CalendarDays,
  AlertTriangle,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  approvePaymentReceipt,
  getPendingPaymentReceipts,
  rejectPaymentReceipt,
  type AdminPaymentReceipt,
} from "@/features/admin/services/admin-payment-receipts.api";

const money = new Intl.NumberFormat("fa-IR");

function formatMoney(value: number | null) {
  if (value == null) return "—";
  return money.format(value);
}

function formatDepositDate(receipt: AdminPaymentReceipt) {
  const { year, month, day } = receipt.depositDate;
  if (!year || !month || !day) return "ثبت نشده";
  return `${year}/${month.padStart(2, "0")}/${day.padStart(2, "0")}`;
}

function formatDepositTime(receipt: AdminPaymentReceipt) {
  const { hour, minute } = receipt.depositTime;
  if (!hour || !minute) return "ثبت نشده";
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

function ReceiptSkeleton() {
  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-10 w-full rounded-xl" />
      </CardContent>
    </Card>
  );
}

type ConfirmAction = { type: "approve" | "reject"; receipt: AdminPaymentReceipt };

export function AdminPaymentReceiptsPage() {
  const [receipts, setReceipts] = useState<AdminPaymentReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const loadReceipts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getPendingPaymentReceipts();
      setReceipts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت رسیدهای پرداخت ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReceipts();
  }, [loadReceipts]);

  async function handleApprove(receipt: AdminPaymentReceipt) {
    setConfirmAction(null);
    setBusyAction(`approve-${receipt.id}`);
    setError(null);
    setNotice(null);

    try {
      await approvePaymentReceipt(receipt.id);
      setNotice(`پرداخت سفارش ${receipt.docNo} با موفقیت تأیید شد.`);
      await loadReceipts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تأیید پرداخت ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleReject(receipt: AdminPaymentReceipt) {
    setConfirmAction(null);
    setBusyAction(`reject-${receipt.id}`);
    setError(null);
    setNotice(null);

    try {
      await rejectPaymentReceipt(receipt.id);
      setNotice(`رسید پرداخت سفارش ${receipt.docNo} رد شد.`);
      await loadReceipts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "رد رسید پرداخت ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <Receipt className="size-5" />
            <span>مدیریت پرداخت‌ها</span>
          </div>
          <h1 className="admin-title">رسیدهای کارت‌به‌کارت</h1>
          <p className="admin-description">
            رسیدهای ثبت‌شده توسط مشتریان را بررسی و تأیید یا رد کنید.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void loadReceipts()}
          disabled={loading || busyAction !== null}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-7 text-amber-900">
        <AlertTriangle className="mt-1 size-4 shrink-0" />
        <p>
          اطلاعات رسید به‌تنهایی اثبات‌کننده واریز نیست. پیش از تأیید، مبلغ، شماره پیگیری
          و گردش حساب بانکی را بررسی کنید.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" role="alert" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {notice && (
        <Alert className="rounded-2xl border-emerald-200 bg-emerald-50 text-emerald-900" role="status">
          <AlertDescription className="flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            {notice}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-xs">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="size-4 text-amber-500" />
          رسیدهای در انتظار بررسی
        </span>
        <Badge className="rounded-full bg-amber-100 text-[11px] font-black text-amber-800 hover:bg-amber-100">
          {money.format(receipts.length)} رسید
        </Badge>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <ReceiptSkeleton key={index} />
          ))}
        </div>
      ) : receipts.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center px-4 py-16 text-center">
            <span className="flex size-18 items-center justify-center rounded-3xl bg-emerald-50 p-4 text-emerald-600">
              <CheckCircle2 className="size-9" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold text-foreground">
              رسید در انتظاری وجود ندارد
            </h2>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">
              در حال حاضر تمام رسیدهای ثبت‌شده بررسی شده‌اند.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {receipts.map((receipt) => {
            const amountMatches =
              receipt.payableAmount != null &&
              receipt.depositAmount != null &&
              receipt.payableAmount === receipt.depositAmount;
            const isBusy = busyAction !== null;

            return (
              <Card
                key={receipt.id}
                className="overflow-hidden rounded-3xl border-border/70 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-gradient-to-l from-primary/[0.045] to-transparent p-4 sm:px-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                      <Receipt className="size-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-black text-foreground">
                          سفارش شماره {receipt.docNo}
                        </h2>
                        <Badge className="rounded-full bg-amber-100 text-[10px] font-bold text-amber-800 hover:bg-amber-100">
                          در انتظار بررسی
                        </Badge>
                      </div>
                      {receipt.orderDate && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <CalendarDays className="size-3.5" />
                          تاریخ سفارش: {receipt.orderDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-left">
                    <p className="text-[10px] text-muted-foreground">مبلغ قابل پرداخت</p>
                    <p className="mt-0.5 text-lg font-black tabular-nums text-primary">
                      {formatMoney(receipt.payableAmount)}{" "}
                      <span className="text-xs font-semibold">تومان</span>
                    </p>
                  </div>
                </div>

                <CardContent className="space-y-4 p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-2xl border border-border/70 bg-background/50 p-3.5">
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
                        <UserRound className="size-3.5 text-primary" />
                        مشتری
                      </div>
                      <p className="text-xs font-extrabold text-foreground">
                        {receipt.customer?.name || "نامشخص"}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">
                        {receipt.customer?.mobile || "شماره همراه ثبت نشده"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-background/50 p-3.5">
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
                        <CreditCard className="size-3.5 text-primary" />
                        حساب مقصد
                      </div>
                      <p className="text-xs font-extrabold text-foreground">
                        {receipt.bankAccount?.bankName || "نامشخص"}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">
                        {receipt.bankAccount?.cardNumber || "—"}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        صاحب حساب: {receipt.bankAccount?.ownerName || "—"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-background/50 p-3.5">
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
                        <CalendarDays className="size-3.5 text-primary" />
                        زمان واریز
                      </div>
                      <p className="text-xs font-extrabold tabular-nums text-foreground">
                        {formatDepositDate(receipt)}
                      </p>
                      <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                        ساعت {formatDepositTime(receipt)}
                      </p>
                    </div>

                    <div
                      className={`rounded-2xl border p-3.5 ${
                        amountMatches
                          ? "border-emerald-200/80 bg-emerald-50/60"
                          : "border-rose-200 bg-rose-50/60"
                      }`}
                    >
                      <p className="mb-1.5 text-[10px] font-semibold text-muted-foreground">
                        مبلغ واریزی
                      </p>
                      <p className="text-base font-black tabular-nums text-foreground">
                        {formatMoney(receipt.depositAmount)}{" "}
                        <span className="text-[10px] font-semibold">تومان</span>
                      </p>
                      {amountMatches ? (
                        <p className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="size-3.5" />
                          مبلغ واریزی با مبلغ سفارش مطابقت دارد.
                        </p>
                      ) : (
                        <p className="mt-1.5 flex items-center gap-1 text-[10px] font-bold text-rose-600">
                          <XCircle className="size-3.5" />
                          مبلغ واریزی با مبلغ سفارش مطابقت ندارد.
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-background/50 p-3.5">
                      <p className="mb-1.5 text-[10px] font-semibold text-muted-foreground">
                        شماره پیگیری
                      </p>
                      <p className="break-all text-xs font-black tabular-nums text-foreground" dir="ltr">
                        {receipt.trackingNumber || "ثبت نشده"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-background/50 p-3.5">
                      <p className="mb-1.5 text-[10px] font-semibold text-muted-foreground">
                        چهار رقم آخر کارت مبدأ
                      </p>
                      <p className="text-sm font-black tracking-[0.2em] tabular-nums text-foreground" dir="ltr">
                        {receipt.lastFourDigits ? `**** ${receipt.lastFourDigits}` : "ثبت نشده"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 rounded-xl border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      disabled={isBusy}
                      onClick={() => setConfirmAction({ type: "reject", receipt })}
                    >
                      <XCircle className="me-1.5 size-4" />
                      {busyAction === `reject-${receipt.id}` ? "در حال رد..." : "رد رسید"}
                    </Button>

                    <Button
                      type="button"
                      className="h-10 rounded-xl bg-emerald-600 text-xs font-extrabold shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
                      disabled={isBusy || !amountMatches}
                      onClick={() => setConfirmAction({ type: "approve", receipt })}
                    >
                      <CheckCircle2 className="me-1.5 size-4" />
                      {busyAction === `approve-${receipt.id}` ? "در حال تأیید..." : "تأیید پرداخت"}
                    </Button>
                  </div>
                  {!amountMatches && (
                    <p className="flex items-center justify-end gap-1.5 text-[10px] text-rose-600">
                      <AlertTriangle className="size-3.5" />
                      تا زمانی که مبلغ واریزی با مبلغ سفارش مطابقت نداشته باشد، امکان تأیید
                      وجود ندارد.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
      >
        <DialogContent showCloseButton={false} className="max-w-sm rounded-3xl p-5">
          {confirmAction && (
            <>
              <DialogHeader className="items-center text-center">
                <span
                  className={`mb-1 flex size-14 items-center justify-center rounded-2xl ${
                    confirmAction.type === "approve"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-rose-50 text-rose-500"
                  }`}
                >
                  {confirmAction.type === "approve" ? (
                    <CheckCircle2 className="size-7" />
                  ) : (
                    <XCircle className="size-7" />
                  )}
                </span>
                <DialogTitle className="text-base font-extrabold">
                  {confirmAction.type === "approve" ? "تأیید پرداخت سفارش" : "رد رسید پرداخت"}
                </DialogTitle>
                <DialogDescription className="text-center text-xs leading-7">
                  {confirmAction.type === "approve"
                    ? `آیا از تأیید پرداخت سفارش ${confirmAction.receipt.docNo} مطمئن هستید؟ این عملیات وضعیت پرداخت سفارش را نهایی می‌کند.`
                    : `آیا از رد رسید پرداخت سفارش ${confirmAction.receipt.docNo} مطمئن هستید؟ مشتری باید رسید جدیدی ثبت کند.`}
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => setConfirmAction(null)}
                >
                  انصراف
                </Button>
                <Button
                  className={`flex-1 rounded-xl text-xs font-extrabold ${
                    confirmAction.type === "approve"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-rose-600 text-white hover:bg-rose-700"
                  }`}
                  onClick={() =>
                    confirmAction.type === "approve"
                      ? void handleApprove(confirmAction.receipt)
                      : void handleReject(confirmAction.receipt)
                  }
                >
                  {confirmAction.type === "approve" ? "بله، تأیید کن" : "بله، رد کن"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
