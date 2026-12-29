import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Truck, LockKeyhole, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Cart } from "@/services/cart.api";
import { formatPrice } from "@/lib/formatter";

interface CartSummaryProps {
  cart: Cart;
  isUpdating: boolean;
  hasStockIssue?: boolean;
}

export function CartSummary({ cart, isUpdating, hasStockIssue = false }: CartSummaryProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 lg:sticky lg:top-24">
      <div className="surface-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-4">
          <h2 className="text-base font-extrabold text-foreground">خلاصه سفارش</h2>
          <span className="rounded-full bg-primary/[0.07] px-2.5 py-1 text-[11px] font-bold text-primary">
            {cart.itemsCount.toLocaleString("fa-IR")} قلم کالا
          </span>
        </div>

        <div className="space-y-4 p-5">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">تعداد کالا</span>
              <span className="font-semibold text-foreground">
                {cart.totalQuantity.toLocaleString("fa-IR")}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">اقلام سبد</span>
              <span className="font-semibold text-foreground">
                {cart.itemsCount.toLocaleString("fa-IR")}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">هزینه ارسال</span>
              <span className="text-xs font-medium text-muted-foreground">
                در مرحله بعد محاسبه می‌شود
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-border pt-4">
            <span className="text-sm font-bold text-foreground">مبلغ قابل پرداخت</span>
            <span className="text-lg font-black text-primary tabular-nums">
              {formatPrice(cart.subtotal)}
            </span>
          </div>

          {hasStockIssue && (
            <p
              role="alert"
              className="flex gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs leading-6 text-rose-700"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              موجودی برخی کالاها در شعبه انتخاب‌شده کمتر از تعداد سبد خرید است. لطفاً
              تعداد آن‌ها را کاهش دهید یا شعبه را تغییر دهید.
            </p>
          )}

          <Button
            className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20"
            size="lg"
            disabled={isUpdating || cart.items.length === 0 || hasStockIssue}
            onClick={() => navigate("/checkout")}
          >
            ادامه و تسویه حساب
            <ArrowLeft className="ms-2 size-4" />
          </Button>

          <Button
            variant="outline"
            className="h-11 w-full rounded-2xl text-xs font-bold"
            disabled={isUpdating}
            onClick={() => navigate("/products")}
          >
            ادامه خرید
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
        <ul className="space-y-2.5 text-[11px] font-medium text-muted-foreground">
          <li className="flex items-center gap-2">
            <LockKeyhole className="size-3.5 text-emerald-600" />
            پرداخت امن از طریق درگاه‌ها و روش‌های معتبر
          </li>
          <li className="flex items-center gap-2">
            <Truck className="size-3.5 text-primary" />
            ارسال با هماهنگی شعبه انتخاب‌شده شما
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-3.5 text-primary" />
            ضمانت اصالت و سلامت کالا
          </li>
        </ul>
      </div>
    </div>
  );
}
