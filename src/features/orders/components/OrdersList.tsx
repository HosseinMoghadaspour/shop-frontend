import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Package,
  ReceiptText,
  ArrowLeft,
  Truck,
  Wallet,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrders, type OrderDetail, type OrderHeader } from "@/services/orders.api";

function formatPrice(value: number | null) {
  if (value == null) return "۰ تومان";
  return `${new Intl.NumberFormat("fa-IR").format(value)} تومان`;
}

function getOrderItems(order: OrderHeader, details: OrderDetail[]) {
  return details.filter((item) => item.OrderH_ID === order.RowID);
}

export function OrdersList() {
  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  if (ordersQuery.isLoading) {
    return (
      <div className="space-y-4" aria-label="در حال دریافت سفارش‌ها">
        {[0, 1, 2].map((index) => (
          <div key={index} className="surface-card space-y-4 rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="h-4 w-2/3" />
            <div className="flex gap-2">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-7 w-28 rounded-full" />
            </div>
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    );
  }

  if (ordersQuery.isError) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-white/70 text-rose-500">
          <ClipboardList className="size-7" />
        </span>
        <p className="mt-4 font-bold">
          {ordersQuery.error instanceof Error
            ? ordersQuery.error.message
            : "دریافت سفارش‌ها با خطا مواجه شد."}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4 rounded-xl bg-white"
          onClick={() => void ordersQuery.refetch()}
        >
          <RefreshCw className="me-1.5 size-4" />
          تلاش دوباره
        </Button>
      </div>
    );
  }

  const orders = ordersQuery.data?.orderH ?? [];
  const orderDetails = ordersQuery.data?.orderD ?? [];

  if (orders.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center rounded-[1.8rem] px-6 py-14 text-center">
        <span className="flex size-18 items-center justify-center rounded-3xl bg-primary/[0.07] p-4 text-primary">
          <ClipboardList className="size-9" />
        </span>
        <p className="mt-4 text-lg font-extrabold text-foreground">هنوز سفارشی ثبت نکرده‌اید.</p>
        <p className="mt-1.5 max-w-sm text-sm leading-7 text-muted-foreground">
          پس از ثبت اولین سفارش، اطلاعات آن در این بخش نمایش داده می‌شود.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90"
        >
          مشاهده محصولات
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const items = getOrderItems(order, orderDetails);
        const isExpanded = expandedOrderId === order.RowID;
        const visibleItems = isExpanded ? items : items.slice(0, 3);

        return (
          <article
            key={order.RowID}
            className="surface-card overflow-hidden rounded-3xl transition-all duration-300 hover:border-primary/15"
          >
            {/* هدر سفارش */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 bg-gradient-to-l from-primary/[0.035] to-transparent p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <ReceiptText className="size-5" />
                </span>
                <div>
                  <p className="text-[11px] text-muted-foreground">شماره سفارش</p>
                  <p className="mt-0.5 text-base font-black text-foreground">
                    #{order.DocNo.toLocaleString("fa-IR")}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    {order.FDate}
                  </p>
                </div>
              </div>

              <div className="text-left">
                <p className="text-[11px] text-muted-foreground">مبلغ قابل پرداخت</p>
                <p className="mt-1 text-base font-black text-primary tabular-nums sm:text-lg">
                  {formatPrice(order.PayablePrice)}
                </p>
                <div className="mt-2 flex flex-wrap justify-end gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-800">
                    <Truck className="size-3" />
                    {order.DeliveryStatusName || "در حال بررسی"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                    <Wallet className="size-3" />
                    {order.PaymentStatusName || "در انتظار بررسی"}
                  </span>
                </div>
              </div>
            </div>

            {/* اقلام */}
            <div className="p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Package className="size-3.5 text-primary" />
                  اقلام سفارش
                </p>
                <span className="text-[11px] text-muted-foreground">
                  {items.length.toLocaleString("fa-IR")} قلم
                </span>
              </div>

              <div className="space-y-1.5">
                {visibleItems.map((item) => (
                  <div
                    key={`${order.RowID}-${item.Good_ID}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-3 py-2 text-xs"
                  >
                    <span className="line-clamp-1 font-medium text-foreground/85">
                      {item.Good?.RowName || `کالای ${item.Good_ID}`}
                    </span>
                    <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-muted-foreground ring-1 ring-border/70">
                      × {item.OutputValue.toLocaleString("fa-IR")}
                    </span>
                  </div>
                ))}

                {!isExpanded && items.length > 3 && (
                  <p className="px-1 pt-1 text-[11px] text-muted-foreground">
                    و {items.length - 3} قلم دیگر...
                  </p>
                )}
              </div>

              {isExpanded && (
                <div className="mt-4 space-y-2.5 rounded-2xl border border-border/70 bg-background/60 p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">مبلغ کل</span>
                    <span className="font-semibold">{formatPrice(order.TotalPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">تخفیف</span>
                    <span className="font-semibold text-emerald-600">
                      {formatPrice(order.DiscountPrice)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">هزینه ارسال</span>
                    <span className="font-semibold">{formatPrice(order.ShippingCost)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-border pt-2.5 text-sm font-black">
                    <span>مبلغ قابل پرداخت</span>
                    <span className="text-primary">{formatPrice(order.PayablePrice)}</span>
                  </div>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedOrderId(isExpanded ? null : order.RowID)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {isExpanded ? (
                    <>
                      بستن خلاصه مالی
                      <ChevronUp className="size-4" />
                    </>
                  ) : (
                    <>
                      خلاصه مالی
                      <ChevronDown className="size-4" />
                    </>
                  )}
                </button>

                <Link
                  to={`/orders/${order.RowID}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm shadow-primary/20 transition hover:bg-primary/90"
                >
                  مشاهده جزئیات کامل
                  <ArrowLeft className="size-3.5" />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
