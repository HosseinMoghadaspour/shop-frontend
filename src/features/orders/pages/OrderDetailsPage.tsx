import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Copy,
  CreditCard,
  Headset,
  Info,
  Loader2,
  Package,
  ReceiptText,
  Send,
  ShieldCheck,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { getApiAssetUrl } from "@/lib/api-url";
import {
  getOrderById,
  getOrderRequests,
  createOrderRequest,
  confirmOrderTotal,
  type OrderRequest,
  type OrderDetail,
  type OrderHeader,
} from "@/services/orders.api";
import {
  getPublicBankAccounts,
  startOrderPayment,
  submitPaymentReceipt,
  type PublicBankAccount,
  type StartPaymentResponse,
} from "@/services/payment.api";
import { Input } from "@/components/ui/input";
import { normalizeDigits } from "@/lib/digits";
import { getApiErrorMessage } from "@/services/api/errors";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ReceiptFormState {
  bankAccountId: string;
  amount: string;
  trackingNumber: string;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  lastFourDigits: string;
}

function getCurrentJalaliDateTime(): Pick<
  ReceiptFormState,
  "year" | "month" | "day" | "hour" | "minute"
> {
  const parts = new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  let hour = normalizeDigits(get("hour")).padStart(2, "0");
  if (hour === "24") hour = "00";

  return {
    year: normalizeDigits(get("year")),
    month: normalizeDigits(get("month")).padStart(2, "0"),
    day: normalizeDigits(get("day")).padStart(2, "0"),
    hour,
    minute: normalizeDigits(get("minute")).padStart(2, "0"),
  };
}

function formatPrice(value: number | null) {
  if (value == null) return "۰";

  return new Intl.NumberFormat("fa-IR").format(value);
}

export function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [order, setOrder] = useState<OrderHeader | null>(null);

  const [items, setItems] = useState<OrderDetail[]>([]);
  const [sendStatuses, setSendStatuses] = useState<Array<{ RowID: number; RowName: string | null }>>([]);
  const [requests, setRequests] = useState<OrderRequest[]>([]);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestBusy, setRequestBusy] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [paymentInfo, setPaymentInfo] = useState<StartPaymentResponse | null>(
    null,
  );

  const [bankAccounts, setBankAccounts] = useState<PublicBankAccount[]>([]);

  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [receiptForm, setReceiptForm] = useState<ReceiptFormState>(() => ({
    bankAccountId: "",
    amount: "",
    trackingNumber: "",
    ...getCurrentJalaliDateTime(),
    lastFourDigits: "",
  }));
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [receiptNotice, setReceiptNotice] = useState<string | null>(null);

  async function loadPaymentInfo(orderId: number) {
    try {
      setIsPaymentLoading(true);
      setPaymentError(null);
      const payment = await startOrderPayment(orderId);
      setPaymentInfo(payment);

      if (payment.paymentMethodType === "CARD_TO_CARD") {
        const accounts = await getPublicBankAccounts();
        setBankAccounts(accounts);
        setReceiptForm((current) => ({
          ...current,
          bankAccountId:
            current.bankAccountId ||
            (accounts[0] ? String(accounts[0].id) : ""),
          amount:
            current.amount ||
            (payment.payableAmount != null
              ? String(payment.payableAmount)
              : ""),
        }));
      }

      return payment;
    } catch (error) {
      console.error("خطا در دریافت اطلاعات پرداخت : ", error);
      setPaymentError(
        getApiErrorMessage(error, "دریافت اطلاعات پرداخت ناموفق بود."),
      );
      return null;
    } finally {
      setIsPaymentLoading(false);
    }
  }

  function updateReceiptField(
    field: keyof ReceiptFormState,
    value: string,
  ) {
    setReceiptForm((current) => ({ ...current, [field]: value }));
    setReceiptError(null);
  }

  async function handleSubmitReceipt(event: React.FormEvent) {
    event.preventDefault();
    if (!order || receiptBusy) return;

    setReceiptError(null);
    setReceiptNotice(null);

    const bankAccountId = Number(receiptForm.bankAccountId);
    const amount = Number(
      normalizeDigits(receiptForm.amount).replace(/[,٬\s]/g, ""),
    );
    const trackingNumber = receiptForm.trackingNumber.trim();
    const year = normalizeDigits(receiptForm.year).trim();
    const month = normalizeDigits(receiptForm.month).trim();
    const day = normalizeDigits(receiptForm.day).trim();
    const hour = normalizeDigits(receiptForm.hour).trim();
    const minute = normalizeDigits(receiptForm.minute).trim();
    const lastFourDigits = normalizeDigits(receiptForm.lastFourDigits).trim();

    if (!Number.isSafeInteger(bankAccountId) || bankAccountId <= 0) {
      setReceiptError("حساب بانکی مقصد را انتخاب کنید.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setReceiptError("مبلغ واریزی معتبر نیست.");
      return;
    }
    if (!trackingNumber || trackingNumber.length > 50) {
      setReceiptError("شماره پیگیری معتبر نیست.");
      return;
    }
    if (!/^\d{4}$/.test(year)) {
      setReceiptError("سال واریز باید ۴ رقم باشد.");
      return;
    }
    if (!/^(0[1-9]|1[0-2])$/.test(month)) {
      setReceiptError("ماه واریز معتبر نیست.");
      return;
    }
    if (!/^(0[1-9]|[12]\d|3[01])$/.test(day)) {
      setReceiptError("روز واریز معتبر نیست.");
      return;
    }
    if (!/^([01]\d|2[0-3])$/.test(hour)) {
      setReceiptError("ساعت واریز معتبر نیست.");
      return;
    }
    if (!/^[0-5]\d$/.test(minute)) {
      setReceiptError("دقیقه واریز معتبر نیست.");
      return;
    }
    if (!/^\d{4}$/.test(lastFourDigits)) {
      setReceiptError("چهار رقم آخر کارت باید ۴ رقم باشد.");
      return;
    }

    try {
      setReceiptBusy(true);
      const result = await submitPaymentReceipt(order.RowID, {
        bankAccountId,
        amount,
        trackingNumber,
        year,
        month,
        day,
        hour,
        minute,
        lastFourDigits,
      });
      setReceiptNotice(
        result.message ||
          "اطلاعات رسید پرداخت ثبت شد و در انتظار بررسی مدیر است.",
      );
      const refreshed = await getOrderById(order.RowID);
      if (refreshed.orderH) {
        setOrder(refreshed.orderH);
        setItems(refreshed.orderD);
      }
    } catch (error) {
      setReceiptError(
        getApiErrorMessage(error, "ثبت رسید پرداخت ناموفق بود."),
      );
    } finally {
      setReceiptBusy(false);
    }
  }

  async function copyPaymentValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("کپی شد!");
    } catch (error) {
      console.error("کپی اطلاعات با خطا مواجه شد:", error);
      toast.error("کپی اطلاعات با خطا مواجه شد");
    }
  }

  useEffect(() => {
    if (!id) {
      setError("شناسه سفارش نامعتبر است.");
      setIsLoading(false);
      return;
    }

    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      setError("شناسه سفارش نامعتبر است.");
      setIsLoading(false);
      return;
    }

    let mounted = true;

    async function loadOrder() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getOrderById(orderId);

        if (!mounted) return;

        if (!result.orderH) {
          setError("سفارش مورد نظر پیدا نشد.");
          return;
        }

        setOrder(result.orderH);
        setItems(result.orderD);
        setSendStatuses(result.sendStatuses ?? []);
        const orderRequests = await getOrderRequests(orderId);
        if (mounted) setRequests(orderRequests);
        if (result.orderH.WorkflowStatusId === 3) {
          const payment = await loadPaymentInfo(orderId);
          if (
            mounted &&
            payment?.paymentMethodType === "PAY_IN_PLACE"
          ) {
            const refreshed = await getOrderById(orderId);
            if (mounted && refreshed.orderH) {
              setOrder(refreshed.orderH);
              setItems(refreshed.orderD);
            }
          }
        }
      } catch (error) {
        if (!mounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "دریافت سفارش با خطا مواجه شد.";

        setError(message);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      mounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <section className="pb-4">
        <div className="surface-card mb-5 space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <div className="shimmer h-4 w-24 rounded-lg" />
              <div className="shimmer h-8 w-40 rounded-xl" />
            </div>
            <div className="shimmer h-10 w-28 rounded-2xl" />
          </div>
        </div>
        <div className="surface-card mb-5 space-y-4 p-5 sm:p-6">
          <div className="shimmer h-5 w-36 rounded-lg" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="shimmer h-24 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="shimmer h-72 rounded-3xl" />
          <div className="shimmer h-80 rounded-3xl" />
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="mx-auto max-w-xl py-8">
        <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <AlertTriangle className="size-8" />
          </span>
          <p className="mt-4 text-lg font-extrabold text-foreground">
            {error || "سفارش پیدا نشد."}
          </p>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            ممکن است این سفارش حذف شده باشد یا دسترسی به آن وجود نداشته باشد.
          </p>
          <Link
            to="/orders"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
          >
            <ArrowRight className="size-4" />
            بازگشت به سفارش‌ها
          </Link>
        </div>
      </section>
    );
  }

  const currentSendId = order.SendStatusId ?? 1;
  const currentSendIndex = sendStatuses.findIndex((item) => item.RowID === currentSendId);
  const discountValue = order.DiscountPrice ?? 0;
  const taxValue = order.TaxPrice ?? 0;

  function formatCardNumber(value: string) {
    return value
      .replace(/\D/g, "")
      .replace(/(.{4})/g, "$1 ")
      .trim();
  }

  return (
    <section className="mx-auto w-full max-w-6xl pb-4">
      {/* هدر سفارش */}
      <div className="surface-card relative mb-5 overflow-hidden rounded-[1.8rem] p-5 sm:p-6">
        <div className="pointer-events-none absolute -left-16 -top-20 size-56 rounded-full bg-primary/[0.07] blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
              <ReceiptText className="size-6" />
            </span>
            <div>
              <nav aria-label="مسیر صفحه" className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Link to="/profile" className="transition hover:text-primary">
                  حساب من
                </Link>
                <ChevronLeft className="size-3.5 opacity-50" />
                <Link to="/orders" className="transition hover:text-primary">
                  سفارش‌های من
                </Link>
              </nav>
              <h1 className="mt-1.5 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                سفارش #{order.DocNo.toLocaleString("fa-IR")}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  تاریخ ثبت: {order.FDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Package className="size-3.5" />
                  {items.length.toLocaleString("fa-IR")} قلم کالا
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2.5">
            <Link
              to="/orders"
              className="inline-flex h-10 items-center gap-2 rounded-2xl border border-border bg-card px-4 text-xs font-bold text-muted-foreground shadow-xs transition hover:border-primary/30 hover:text-primary"
            >
              <ArrowRight className="size-4" />
              همه سفارش‌ها
            </Link>
            <div className="text-left">
              <span className="block text-[10px] text-muted-foreground">مبلغ قابل پرداخت</span>
              <span className="mt-0.5 block text-lg font-black text-primary tabular-nums">
                {formatPrice(order.PayablePrice)} تومان
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* مسیر سفارش */}
      <section className="surface-card mb-5 rounded-[1.8rem] p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
            <Truck className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-foreground">مسیر سفارش شما</h2>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              وضعیت آماده‌سازی و ارسال کالا را از این قسمت پیگیری کنید.
            </p>
          </div>
        </div>

        {sendStatuses.length > 0 ? (
          <ol className="grid gap-4 sm:grid-cols-4 sm:gap-2">
            {sendStatuses.map((status, index) => {
              const isCompleted = currentSendIndex >= 0 && index < currentSendIndex;
              const isCurrent = status.RowID === currentSendId;

              return (
                <li key={status.RowID} className="relative flex items-center gap-3 sm:flex-col sm:gap-2.5 sm:text-center">
                  {index < sendStatuses.length - 1 && (
                    <span
                      className={`absolute right-[1.25rem] top-10 hidden h-[calc(100%-1rem)] w-0.5 sm:block ${
                        isCompleted ? "bg-emerald-300" : "bg-border"
                      }`}
                      style={{ right: "auto", left: "calc(-50% + 1.25rem)", top: "1.25rem", width: "calc(100% - 2.5rem)", height: "2px" }}
                    />
                  )}
                  <span
                    className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black transition-colors ${
                      isCompleted
                        ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                        : isCurrent
                          ? "border-primary bg-card text-primary shadow-md shadow-primary/20 ring-4 ring-primary/10"
                          : "border-border bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? <Check className="size-5" strokeWidth={3} /> : (index + 1).toLocaleString("fa-IR")}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold sm:text-sm ${
                        isCompleted || isCurrent ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {status.RowName || "مرحله سفارش"}
                    </p>
                    <p
                      className={`mt-0.5 text-[10px] font-medium sm:text-[11px] ${
                        isCompleted
                          ? "text-emerald-600"
                          : isCurrent
                            ? "text-primary"
                            : "text-muted-foreground"
                      }`}
                    >
                      {isCompleted ? "تکمیل شده" : isCurrent ? "مرحله فعلی" : "در انتظار"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
            اطلاعات مراحل سفارش در دسترس نیست.
          </p>
        )}
      </section>

      {/* وضعیت ارسال و پرداخت */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="surface-card flex items-center gap-3 rounded-2xl p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Truck className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground">وضعیت ارسال</p>
            <p className="mt-0.5 truncate text-sm font-extrabold text-foreground">
              {order.DeliveryStatusName || "در حال بررسی"}
            </p>
          </div>
          <span className="mr-auto size-2 rounded-full bg-sky-500 ring-4 ring-sky-100" />
        </div>

        <div className="surface-card flex items-center gap-3 rounded-2xl p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Wallet className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground">وضعیت پرداخت</p>
            <p className="mt-0.5 truncate text-sm font-extrabold text-foreground">
              {order.PaymentStatusName || "در انتظار بررسی"}
            </p>
          </div>
          <span className="mr-auto size-2 rounded-full bg-amber-500 ring-4 ring-amber-100" />
        </div>
      </div>

      {/* پیام‌های گردش سفارش */}
      {order.WorkflowStatusId === 1 && (
        <section className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-gradient-to-l from-amber-50 to-card p-4 sm:p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Clock className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-amber-900">در انتظار تعیین هزینه ارسال</h2>
            <p className="mt-1.5 text-xs leading-7 text-amber-800/90">
              سفارش ثبت شده است. پس از بررسی مدیر و تعیین هزینه ارسال، مبلغ نهایی برای
              تأیید شما نمایش داده می‌شود.
            </p>
          </div>
        </section>
      )}

      {order.WorkflowStatusId === 2 && (
        <section className="mb-5 space-y-4 rounded-[1.8rem] border border-primary/20 bg-card p-4 shadow-card sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
              <ReceiptText className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-foreground">تأیید مبلغ نهایی سفارش</h2>
              <p className="mt-1.5 text-xs leading-7 text-muted-foreground">
                هزینه ارسال توسط فروشگاه مشخص شده است. لطفاً مبلغ نهایی را بررسی و تأیید کنید.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/10 bg-primary/[0.04] p-4">
            <p className="text-[11px] font-semibold text-primary">هزینه ارسال</p>
            <p className="mt-1 text-2xl font-black text-foreground tabular-nums">
              {formatPrice(order.ShippingQuote?.shippingCost ?? order.ShippingCost)} تومان
            </p>
            {order.ShippingQuote?.adminNote && (
              <p className="mt-2 rounded-xl bg-card px-3 py-2 text-xs leading-6 text-foreground/80">
                {order.ShippingQuote.adminNote}
              </p>
            )}
            {order.ShippingQuote?.expiresAt && (
              <p className="mt-2 text-[11px] font-medium text-primary">
                مهلت تأیید: {new Date(order.ShippingQuote.expiresAt).toLocaleString("fa-IR")}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              className="h-11 rounded-2xl text-xs font-extrabold shadow-md shadow-primary/20"
              onClick={async () => {
                try {
                  await confirmOrderTotal(order.RowID, true);
                  toast.success("مبلغ نهایی تأیید شد.");
                  const refreshed = await getOrderById(order.RowID);
                  if (refreshed.orderH) {
                    setOrder(refreshed.orderH);
                    setItems(refreshed.orderD);
                    const payment = await loadPaymentInfo(order.RowID);
                    if (payment?.paymentMethodType === "PAY_IN_PLACE") {
                      const finalOrder = await getOrderById(order.RowID);
                      if (finalOrder.orderH) {
                        setOrder(finalOrder.orderH);
                        setItems(finalOrder.orderD);
                      }
                    }
                  }
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "تأیید مبلغ ناموفق بود.");
                }
              }}
            >
              <CheckCircle2 className="me-2 size-4" />
              تأیید مبلغ و ادامه پرداخت
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-2xl text-xs font-bold text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              onClick={async () => {
                try {
                  await confirmOrderTotal(order.RowID, false);
                  setOrder((current) => (current ? { ...current, WorkflowStatusId: 5 } : current));
                  toast.success("مبلغ نهایی رد شد.");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "ثبت پاسخ ناموفق بود.");
                }
              }}
            >
              رد مبلغ نهایی
            </Button>
          </div>
        </section>
      )}

      {order.WorkflowStatusId === 5 && (
        <section className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-7 text-rose-800 sm:p-5">
          <XCircle className="mt-1 size-5 shrink-0 text-rose-500" />
          <p>مبلغ نهایی این سفارش توسط شما رد شده است. برای پیگیری با پشتیبانی تماس بگیرید.</p>
        </section>
      )}
      {order.WorkflowStatusId === 4 && (
        <section className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-7 text-emerald-800 sm:p-5">
          <CheckCircle2 className="mt-1 size-5 shrink-0 text-emerald-600" />
          <p>پرداخت سفارش تأیید و سند انبار آن صادر شده است.</p>
        </section>
      )}
      {order.WorkflowStatusId === 6 && (
        <section className="mb-5 flex items-start gap-3 rounded-2xl border border-border bg-muted/60 p-4 text-xs leading-7 text-muted-foreground sm:p-5">
          <XCircle className="mt-1 size-5 shrink-0" />
          <p>این سفارش لغو شده است.</p>
        </section>
      )}

      {/* اطلاعات پرداخت */}
      {(isPaymentLoading || paymentError || paymentInfo) && (
        <section className="surface-card mb-5 overflow-hidden rounded-[1.8rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-gradient-to-l from-primary/[0.045] to-transparent px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                <CreditCard className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-foreground">اطلاعات پرداخت</h2>
                {paymentInfo && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    روش پرداخت: {paymentInfo.paymentMethodName}
                  </p>
                )}
              </div>
            </div>

            {paymentInfo && (
              <span className="rounded-full bg-primary/[0.07] px-3 py-1 text-[11px] font-bold text-primary">
                {paymentInfo.paymentStatusName}
              </span>
            )}
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {isPaymentLoading && (
              <div className="flex items-center gap-2 rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                در حال دریافت اطلاعات پرداخت...
              </div>
            )}

            {paymentError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-7 text-rose-700"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                {paymentError}
              </div>
            )}

            {paymentInfo && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/10 bg-gradient-to-l from-primary/[0.07] to-primary/[0.02] p-4">
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground">مبلغ قابل پرداخت</p>
                    <p className="mt-1 text-2xl font-black text-primary tabular-nums">
                      {formatPrice(paymentInfo.payableAmount)} تومان
                    </p>
                  </div>
                  {paymentInfo.payableAmount != null && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl bg-card text-[11px] font-bold"
                      onClick={() => void copyPaymentValue(String(paymentInfo.payableAmount))}
                    >
                      <Copy className="me-1.5 size-3.5" />
                      کپی مبلغ
                    </Button>
                  )}
                </div>

                {paymentInfo.paymentMethodType === "CARD_TO_CARD" && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-sm font-extrabold text-foreground">
                        واریز به یکی از حساب‌های زیر
                      </h3>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">
                        پس از واریز وجه، اطلاعات رسید پرداخت را ثبت کنید.
                      </p>
                    </div>

                    {bankAccounts.length === 0 ? (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-7 text-amber-800">
                        در حال حاضر حساب بانکی فعالی برای پرداخت معرفی نشده است. لطفاً با
                        پشتیبانی فروشگاه تماس بگیرید.
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {bankAccounts.map((account) => (
                          <div
                            key={account.id}
                            className="relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-bl from-[#0d2478] via-[#173fc4] to-[#2f6bff] p-4 text-white shadow-md"
                          >
                            <div className="pointer-events-none absolute -left-8 -top-10 size-28 rounded-full border-[18px] border-white/10" />
                            <div className="relative flex items-start justify-between gap-2">
                              <div>
                                <p className="text-[10px] text-blue-100/75">بانک</p>
                                <h4 className="mt-0.5 text-sm font-extrabold">{account.bankName}</h4>
                              </div>
                              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-blue-50 backdrop-blur">
                                {account.accountOwnerName}
                              </span>
                            </div>

                            {account.cardNumber && (
                              <div className="relative mt-5">
                                <p className="text-[10px] text-blue-100/75">شماره کارت</p>
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                  <p dir="ltr" className="text-base font-black tracking-[0.12em] tabular-nums sm:text-lg">
                                    {formatCardNumber(account.cardNumber)}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => void copyPaymentValue(account.cardNumber!)}
                                    aria-label="کپی شماره کارت"
                                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur transition hover:bg-white hover:text-primary"
                                  >
                                    <Copy className="size-4" />
                                  </button>
                                </div>
                              </div>
                            )}

                            {account.accountNumber && (
                              <div className="relative mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2">
                                <div className="min-w-0">
                                  <p className="text-[10px] text-blue-100/75">شماره حساب</p>
                                  <p dir="ltr" className="mt-0.5 truncate text-xs font-bold tabular-nums">
                                    {account.accountNumber}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void copyPaymentValue(account.accountNumber!)}
                                  aria-label="کپی شماره حساب"
                                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white hover:text-primary"
                                >
                                  <Copy className="size-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {bankAccounts.length > 0 && (
                      <form
                        onSubmit={(event) => void handleSubmitReceipt(event)}
                        className="space-y-4 rounded-2xl border border-border/70 bg-background/50 p-4 sm:p-5"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                            <ReceiptText className="size-5" />
                          </span>
                          <div>
                            <h3 className="text-sm font-extrabold text-foreground">
                              ثبت اطلاعات رسید واریز
                            </h3>
                            <p className="mt-1 text-[11px] leading-6 text-muted-foreground">
                              پس از واریز وجه به حساب انتخاب‌شده، مشخصات رسید را وارد کنید تا
                              مدیر پرداخت را بررسی و تأیید کند.
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <label className="space-y-1.5 text-xs font-bold text-foreground">
                            حساب مقصد
                            <select
                              value={receiptForm.bankAccountId}
                              onChange={(event) =>
                                updateReceiptField("bankAccountId", event.target.value)
                              }
                              disabled={receiptBusy}
                              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-xs font-medium outline-none transition focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10"
                            >
                              {bankAccounts.map((account) => (
                                <option key={account.id} value={account.id}>
                                  {account.bankName || "حساب بانکی"}
                                  {account.cardNumber
                                    ? ` - کارت ${account.cardNumber}`
                                    : account.accountNumber
                                      ? ` - حساب ${account.accountNumber}`
                                      : ""}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="space-y-1.5 text-xs font-bold text-foreground">
                            مبلغ واریزی (تومان)
                            <Input
                              value={receiptForm.amount}
                              onChange={(event) =>
                                updateReceiptField(
                                  "amount",
                                  normalizeDigits(event.target.value).replace(/[^\d.,]/g, ""),
                                )
                              }
                              disabled={receiptBusy}
                              inputMode="decimal"
                              dir="ltr"
                              placeholder="مبلغ واریز شده"
                              className="h-11 text-left"
                            />
                          </label>

                          <label className="space-y-1.5 text-xs font-bold text-foreground">
                            شماره پیگیری
                            <Input
                              value={receiptForm.trackingNumber}
                              onChange={(event) =>
                                updateReceiptField("trackingNumber", event.target.value)
                              }
                              disabled={receiptBusy}
                              maxLength={50}
                              dir="ltr"
                              placeholder="شماره پیگیری تراکنش"
                              className="h-11 text-left"
                            />
                          </label>

                          <label className="space-y-1.5 text-xs font-bold text-foreground">
                            چهار رقم آخر کارت مبدأ
                            <Input
                              value={receiptForm.lastFourDigits}
                              onChange={(event) =>
                                updateReceiptField(
                                  "lastFourDigits",
                                  normalizeDigits(event.target.value).replace(/\D/g, "").slice(0, 4),
                                )
                              }
                              disabled={receiptBusy}
                              inputMode="numeric"
                              maxLength={4}
                              dir="ltr"
                              placeholder="1234"
                              className="h-11 text-left"
                            />
                          </label>
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-bold text-foreground">
                            تاریخ و ساعت واریز (شمسی)
                          </p>
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                            {(
                              [
                                ["year", "سال", 4],
                                ["month", "ماه", 2],
                                ["day", "روز", 2],
                                ["hour", "ساعت", 2],
                                ["minute", "دقیقه", 2],
                              ] as const
                            ).map(([field, label, maxLength]) => (
                              <label
                                key={field}
                                className="space-y-1 text-[10px] font-semibold text-muted-foreground"
                              >
                                {label}
                                <Input
                                  value={receiptForm[field]}
                                  onChange={(event) =>
                                    updateReceiptField(
                                      field,
                                      normalizeDigits(event.target.value)
                                        .replace(/\D/g, "")
                                        .slice(0, maxLength),
                                    )
                                  }
                                  disabled={receiptBusy}
                                  inputMode="numeric"
                                  maxLength={maxLength}
                                  dir="ltr"
                                  className="h-11 text-center font-bold"
                                />
                              </label>
                            ))}
                          </div>
                        </div>

                        {receiptError && (
                          <p
                            role="alert"
                            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-6 text-rose-700"
                          >
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                            {receiptError}
                          </p>
                        )}
                        {receiptNotice && (
                          <p
                            role="status"
                            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs leading-6 text-emerald-800"
                          >
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                            {receiptNotice}
                          </p>
                        )}

                        <div className="flex justify-end">
                          <Button
                            type="submit"
                            disabled={receiptBusy}
                            className="h-11 rounded-2xl px-6 text-xs font-extrabold shadow-md shadow-primary/20"
                          >
                            {receiptBusy ? (
                              <>
                                <Loader2 className="me-2 size-4 animate-spin" />
                                در حال ثبت رسید...
                              </>
                            ) : (
                              "ثبت اطلاعات رسید"
                            )}
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {paymentInfo.paymentMethodType === "PAY_IN_PLACE" && (
                  <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-7 text-emerald-800">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                    پرداخت سفارش شما هنگام تحویل کالا انجام خواهد شد.
                  </div>
                )}

                {paymentInfo.paymentMethodType === "GATEWAY" && (
                  <div className="flex items-start gap-2 rounded-2xl border border-primary/20 bg-primary/[0.05] p-4 text-xs leading-7 text-primary">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    اتصال به درگاه بانکی در حال آماده‌سازی است. در حال حاضر امکان پرداخت
                    آنلاین از این روش فراهم نشده است.
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          {/* اقلام سفارش */}
          <section className="surface-card overflow-hidden rounded-[1.8rem]">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <Package className="size-5" />
                </span>
                <h2 className="text-base font-extrabold text-foreground">اقلام سفارش</h2>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                {items.length.toLocaleString("fa-IR")} قلم
              </span>
            </div>

            <div className="divide-y divide-border/60">
              {items.map((item) => (
                <div
                  key={`${item.OrderH_ID}-${item.Good_ID}`}
                  className="flex items-center gap-3 p-4 sm:gap-4 sm:px-5"
                >
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/70 sm:size-18">
                    {item.Good?.IMG_1 ? (
                      <img
                        src={getApiAssetUrl(item.Good.IMG_1)}
                        alt={item.Good.RowName || "تصویر کالا"}
                        className="size-full object-contain p-1.5"
                      />
                    ) : (
                      <Package className="size-6 text-muted-foreground/40" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-extrabold leading-6 text-foreground sm:text-sm">
                      {item.Good?.RowName || `کالای ${item.Good_ID}`}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      {item.Good?.RowCode && (
                        <span className="rounded-full bg-muted px-2 py-0.5">
                          کد: <span dir="ltr">{item.Good.RowCode}</span>
                        </span>
                      )}
                      <span>تعداد: {item.OutputValue.toLocaleString("fa-IR")}</span>
                      <span>قیمت واحد: {formatPrice(item.UnitPrice)} تومان</span>
                    </div>
                  </div>

                  <div className="shrink-0 text-left">
                    <span className="block text-[10px] text-muted-foreground">جمع</span>
                    <span className="mt-0.5 block text-xs font-black text-foreground tabular-nums sm:text-sm">
                      {formatPrice(item.TotalPrice)} تومان
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* پشتیبانی و درخواست لغو */}
          <section className="surface-card rounded-[1.8rem] p-4 sm:p-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                <Headset className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-foreground">
                  پشتیبانی و درخواست لغو
                </h2>
                <p className="mt-1 text-[11px] leading-6 text-muted-foreground">
                  درخواست شما برای بررسی به مدیریت ارسال می‌شود. ثبت درخواست به‌تنهایی
                  سفارش را لغو نمی‌کند.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="h-11 shrink-0 rounded-2xl text-xs font-bold text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                disabled={
                  requestBusy ||
                  requests.some(
                    (item) =>
                      item.requestType === 1 && (item.status === 1 || item.status === 2),
                  )
                }
                onClick={async () => {
                  try {
                    setRequestBusy(true);
                    const created = await createOrderRequest(order.RowID, 1);
                    setRequests((current) => [created, ...current]);
                    toast.success("درخواست لغو برای بررسی ثبت شد.");
                  } catch (error) {
                    toast.error(
                      error instanceof Error ? error.message : "ثبت درخواست لغو ناموفق بود.",
                    );
                  } finally {
                    setRequestBusy(false);
                  }
                }}
              >
                درخواست لغو سفارش
              </Button>

              <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
                <textarea
                  value={requestMessage}
                  onChange={(event) => setRequestMessage(event.target.value)}
                  maxLength={1000}
                  rows={2}
                  placeholder="شرح درخواست یا مشکل خود را بنویسید..."
                  className="min-h-11 flex-1 resize-y rounded-2xl border border-input bg-background px-3.5 py-2.5 text-xs leading-6 outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10"
                />
                <Button
                  type="button"
                  className="h-11 shrink-0 rounded-2xl px-5 text-xs font-extrabold"
                  disabled={requestBusy || !requestMessage.trim()}
                  onClick={async () => {
                    try {
                      setRequestBusy(true);
                      const created = await createOrderRequest(
                        order.RowID,
                        2,
                        requestMessage.trim(),
                      );
                      setRequests((current) => [created, ...current]);
                      setRequestMessage("");
                      toast.success("درخواست پشتیبانی ثبت شد.");
                    } catch (error) {
                      toast.error(
                        error instanceof Error ? error.message : "ثبت درخواست پشتیبانی ناموفق بود.",
                      );
                    } finally {
                      setRequestBusy(false);
                    }
                  }}
                >
                  <Send className="me-1.5 size-3.5" />
                  ارسال
                </Button>
              </div>
            </div>

            {requests.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-border/70 pt-4">
                <h3 className="text-xs font-extrabold text-foreground">پیگیری درخواست‌ها</h3>
                {requests.map((request) => {
                  const statusTone =
                    request.status === 3
                      ? "bg-emerald-50 text-emerald-700"
                      : request.status === 4
                        ? "bg-rose-50 text-rose-700"
                        : request.status === 2
                          ? "bg-sky-50 text-sky-700"
                          : "bg-amber-50 text-amber-700";
                  const statusText =
                    request.status === 1
                      ? "ثبت‌شده"
                      : request.status === 2
                        ? "در حال بررسی"
                        : request.status === 3
                          ? "بسته‌شده"
                          : "رد شده";

                  return (
                    <div
                      key={request.id}
                      className="rounded-2xl border border-border/70 bg-background/50 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-foreground">
                          {request.requestType === 1
                            ? "درخواست لغو سفارش"
                            : "درخواست پشتیبانی"}
                        </span>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusTone}`}>
                          {statusText}
                        </span>
                      </div>
                      {request.message && (
                        <p className="mt-2 whitespace-pre-wrap text-xs leading-7 text-muted-foreground">
                          {request.message}
                        </p>
                      )}
                      {request.adminResponse && (
                        <div className="mt-3 rounded-xl border border-primary/15 bg-primary/[0.05] p-3">
                          <p className="text-[10px] font-extrabold text-primary">پاسخ پشتیبانی</p>
                          <p className="mt-1 whitespace-pre-wrap text-xs leading-7 text-foreground/80">
                            {request.adminResponse}
                          </p>
                        </div>
                      )}
                      <p className="mt-2 text-[10px] text-muted-foreground">
                        {new Date(request.createdAt).toLocaleString("fa-IR")}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* خلاصه مالی */}
        <aside className="lg:sticky lg:top-24">
          <section className="surface-card overflow-hidden rounded-[1.8rem]">
            <div className="flex items-center justify-between border-b border-border/70 bg-gradient-to-l from-primary/[0.05] to-transparent px-5 py-4">
              <h2 className="text-base font-extrabold text-foreground">خلاصه مالی</h2>
              <span className="rounded-full bg-card px-2.5 py-1 text-[10px] font-bold text-primary ring-1 ring-primary/10">
                {order.FDate}
              </span>
            </div>

            <div className="space-y-3.5 p-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">مبلغ کل</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatPrice(order.TotalPrice)} تومان
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  تخفیف
                  {order.DiscountPercent != null && ` (${formatPrice(order.DiscountPercent)}٪)`}
                </span>
                <span className="font-semibold text-emerald-600 tabular-nums">
                  {discountValue > 0 ? `− ${formatPrice(Math.abs(discountValue))} تومان` : formatPrice(0) + " تومان"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  مالیات
                  {order.TaxPercent != null && ` (${formatPrice(order.TaxPercent)}٪)`}
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatPrice(taxValue)} تومان
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">هزینه ارسال</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatPrice(order.ShippingCost)} تومان
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between rounded-2xl border border-primary/10 bg-primary/[0.05] px-4 py-3.5">
                <span className="text-sm font-extrabold text-foreground">مبلغ قابل پرداخت</span>
                <span className="text-base font-black text-primary tabular-nums">
                  {formatPrice(order.PayablePrice)} تومان
                </span>
              </div>
            </div>

            <div className="border-t border-border/70 p-4">
              <div className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-[11px] leading-6 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                پرداخت و ثبت سفارش شما در بستر امن فروشگاه انجام شده است.
              </div>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}
