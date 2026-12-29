import { CheckCircle2, ShoppingBag, ClipboardList, ArrowLeft, ReceiptText } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

import { CheckoutSteps } from "@/components/layout/CheckoutSteps";

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams();

  const orderId = searchParams.get("orderId");
  const docNo = searchParams.get("docNo");

  return (
    <section className="mx-auto max-w-2xl">
      <CheckoutSteps current={3} />

      <div className="surface-card relative overflow-hidden rounded-[1.8rem] px-5 py-10 text-center sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative mx-auto flex size-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-100/80" />
          <span className="absolute inset-1 rounded-full bg-emerald-50 ring-1 ring-emerald-200" />
          <span className="animate-pop relative flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
            <CheckCircle2 className="size-9" strokeWidth={2.2} />
          </span>
        </div>

        <h1 className="relative mt-6 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          سفارش شما با موفقیت ثبت شد
        </h1>
        <p className="relative mx-auto mt-3 max-w-md text-sm leading-8 text-muted-foreground">
          از خرید شما سپاسگزاریم! جزئیات سفارش را می‌توانید از بخش سفارش‌های من
          پیگیری کنید و وضعیت پرداخت و ارسال آن را ببینید.
        </p>

        {(docNo || orderId) && (
          <div className="relative mx-auto mt-6 max-w-md divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-background/60 text-sm">
            {docNo && (
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <ReceiptText className="size-4 text-primary" />
                  شماره سفارش
                </span>
                <span className="font-black text-foreground">{docNo}</span>
              </div>
            )}
            {orderId && (
              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <span className="text-muted-foreground">شناسه سفارش</span>
                <span className="font-bold text-foreground" dir="ltr">
                  {orderId}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="relative mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row">
          {orderId ? (
            <Link
              to={`/orders/${orderId}`}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90"
            >
              <ClipboardList className="size-4" />
              مشاهده جزئیات سفارش
            </Link>
          ) : (
            <Link
              to="/orders"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90"
            >
              <ClipboardList className="size-4" />
              مشاهده سفارش‌ها
            </Link>
          )}
          <Link
            to="/products"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:border-primary/30 hover:text-primary"
          >
            <ShoppingBag className="size-4" />
            ادامه خرید
          </Link>
        </div>

        <Link
          to="/orders"
          className="relative mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
        >
          پیگیری همه سفارش‌ها
          <ArrowLeft className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
