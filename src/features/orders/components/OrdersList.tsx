import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, ClipboardList } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getOrders,
  type OrderDetail,
  type OrderHeader,
} from "@/services/orders.api";

function formatPrice(value: number | null) {
  if (value == null) return "۰";
  return new Intl.NumberFormat("fa-IR").format(value);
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
        {[0, 1].map((index) => (
          <div key={index} className="space-y-3 rounded-2xl border p-5">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (ordersQuery.isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
        {ordersQuery.error instanceof Error
          ? ordersQuery.error.message
          : "دریافت سفارش‌ها با خطا مواجه شد."}
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void ordersQuery.refetch()}
          >
            تلاش دوباره
          </Button>
        </div>
      </div>
    );
  }

  const orders = ordersQuery.data?.orderH ?? [];
  const orderDetails = ordersQuery.data?.orderD ?? [];

  if (orders.length === 0) {
    return (
      <div className="rounded-xl border p-8 text-center">
        <ClipboardList className="mx-auto mb-3 size-10 text-muted-foreground" />
        <p className="font-medium">هنوز سفارشی ثبت نکرده‌اید.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          پس از ثبت اولین سفارش، اطلاعات آن در این بخش نمایش داده می‌شود.
        </p>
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
          <div
            key={order.RowID}
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_12px_36px_rgba(20,32,68,0.04)]"
          >
            <div className="mb-4 grid gap-3 border-b pb-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">شماره سفارش</p>
                <p className="font-bold">
                  {order.DocNo.toLocaleString("fa-IR")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاریخ ثبت</p>
                <p>{order.FDate}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  مبلغ قابل پرداخت
                </p>
                <p className="font-bold">
                  {formatPrice(order.PayablePrice)} تومان
                </p>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800">
                ارسال: {order.DeliveryStatusName || "در حال بررسی"}
              </span>
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                پرداخت: {order.PaymentStatusName || "در انتظار بررسی"}
              </span>
            </div>

            <div className="mb-4">
              <p className="mb-2 text-sm font-medium">اقلام سفارش</p>

              <div className="space-y-2">
                {visibleItems.map((item) => (
                  <div
                    key={`${order.RowID}-${item.Good_ID}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span>
                      {item.Good?.RowName || `کالای ${item.Good_ID}`}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      × {item.OutputValue.toLocaleString("fa-IR")}
                    </span>
                  </div>
                ))}

                {!isExpanded && items.length > 3 && (
                  <p className="text-xs text-muted-foreground">
                    و {items.length - 3} قلم دیگر...
                  </p>
                )}
              </div>
            </div>

            {isExpanded && (
              <div className="mb-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">مبلغ کل</span>
                  <span>{formatPrice(order.TotalPrice)} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تخفیف</span>
                  <span>{formatPrice(order.DiscountPrice)} تومان</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">هزینه ارسال</span>
                  <span>{formatPrice(order.ShippingCost)} تومان</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-bold">
                  <span>مبلغ قابل پرداخت</span>
                  <span>{formatPrice(order.PayablePrice)} تومان</span>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setExpandedOrderId(isExpanded ? null : order.RowID)
                }
              >
                {isExpanded ? (
                  <>
                    بستن جزئیات
                    <ChevronUp className="mr-1 size-4" />
                  </>
                ) : (
                  <>
                    مشاهده جزئیات
                    <ChevronDown className="mr-1 size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
