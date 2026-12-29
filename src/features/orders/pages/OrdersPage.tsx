import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList } from "lucide-react";

import { OrdersList } from "@/features/orders/components/OrdersList";

export function OrdersPage() {
  return (
    <section className="pb-4">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <ClipboardList className="size-6" />
          </span>
          <div>
            <span className="text-[11px] font-bold text-primary">حساب من</span>
            <h1 className="mt-0.5 text-2xl font-black tracking-tight sm:text-3xl">
              سفارش‌های من
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              وضعیت پرداخت و ارسال سفارش‌های خود را پیگیری کنید.
            </p>
          </div>
        </div>

        <Link
          to="/profile"
          className="inline-flex h-10 items-center gap-2 rounded-2xl border border-border bg-card px-4 text-xs font-bold text-muted-foreground shadow-xs transition hover:border-primary/30 hover:text-primary"
        >
          <ArrowRight className="size-4" />
          بازگشت به حساب کاربری
        </Link>
      </div>

      <OrdersList />
    </section>
  );
}
