import { useEffect, useState } from "react";
import { AlertCircle, ShoppingBag, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutSteps } from "@/components/layout/CheckoutSteps";

import { CartItem } from "../components/CartItem";
import { CartSummary } from "../components/CartSummary";
import { EmptyCart } from "../components/EmptyCart";

import { useCartStore } from "@/stores/cart.store";
import { getMinimumQuantity, getQuantityStep } from "@/features/cart/utils/quantity";

export function CartPage() {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const isUpdating = useCartStore((state) => state.isUpdating);
  const error = useCartStore((state) => state.error);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clear);

  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const hasStockIssue = (cart?.items ?? []).some(
    (item) => item.availableStock != null && item.quantity > item.availableStock,
  );

  useEffect(() => {
    void fetchCart();
  }, [fetchCart]);

  if (isLoading && !cart) {
    return (
      <div>
        <div className="mb-6 space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-52" />
        </div>
        <Skeleton className="mb-6 h-[68px] w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="surface-card mx-auto flex min-h-[45vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
          <AlertCircle className="size-8" />
        </span>
        <p className="mt-4 font-extrabold text-foreground">دریافت سبد خرید با خطا مواجه شد.</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button className="mt-5" onClick={() => void fetchCart()}>
          تلاش مجدد
        </Button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-black sm:text-3xl">سبد خرید</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            کالاهای انتخابی شما در این بخش نگهداری می‌شوند.
          </p>
        </div>
        <CheckoutSteps current={1} />
        <EmptyCart />
      </div>
    );
  }

  const handleIncrease = async (
    goodId: number,
    quantity: number,
    weightOrAmount: number | null,
    minOrder: number | null,
    maxOrder: number | null,
    availableStock: number,
  ) => {
    const minimum = getMinimumQuantity(weightOrAmount, minOrder);
    const step = getQuantityStep(weightOrAmount);
    const nextQuantity = Number((quantity < minimum ? minimum : quantity + step).toFixed(3));

    if ((maxOrder !== null && nextQuantity > maxOrder) || nextQuantity > availableStock) {
      return;
    }

    try {
      await updateItem(goodId, nextQuantity);
    } catch {
      // Error is already stored in Zustand.
    }
  };

  const handleDecrease = async (
    goodId: number,
    quantity: number,
    weightOrAmount: number | null,
    minOrder: number | null,
  ) => {
    const step = getQuantityStep(weightOrAmount);
    const minimum = getMinimumQuantity(weightOrAmount, minOrder);
    const nextQuantity = Number((quantity - step).toFixed(3));

    if (nextQuantity < minimum) return;

    try {
      await updateItem(goodId, nextQuantity);
    } catch {
      // Error is already stored in Zustand.
    }
  };

  const handleQuantityChange = async (
    goodId: number,
    quantity: number,
    weightOrAmount: number | null,
    minOrder: number | null,
    maxOrder: number | null,
    availableStock: number,
  ) => {
    const minimum = getMinimumQuantity(weightOrAmount, minOrder);

    if (
      quantity < minimum ||
      (maxOrder !== null && quantity > maxOrder) ||
      quantity > availableStock ||
      (weightOrAmount === 2 && !Number.isInteger(quantity))
    ) {
      return;
    }

    try {
      await updateItem(goodId, quantity);
    } catch {
      // Error is already stored in Zustand.
    }
  };

  const handleRemove = async (goodId: number) => {
    try {
      await removeItem(goodId);
    } catch {
      // Error is already stored in Zustand.
    }
  };

  const handleClear = async () => {
    try {
      await clearCart();
      setClearDialogOpen(false);
    } catch {
      // Error is already stored in Zustand.
    }
  };

  return (
    <div>
      {/* هدر */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black sm:text-3xl">
            <ShoppingBag className="size-7 text-primary" />
            سبد خرید
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {cart.itemsCount.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} کالا در
            سبد خرید شما
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={isUpdating}
          onClick={() => setClearDialogOpen(true)}
          className="rounded-xl text-xs font-bold text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <Trash2 className="me-1.5 size-4" />
          خالی کردن سبد
        </Button>
      </div>

      <CheckoutSteps current={1} />

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* اقلام */}
        <div className="space-y-3.5">
          {cart.items.map((item) => {
            const availableStock = item.availableStock ?? 0;

            return (
              <CartItem
                key={item.goodId}
                item={item}
                availableStock={item.availableStock}
                isStockLoading={false}
                stockError={false}
                isUpdating={isUpdating}
                onIncrease={() =>
                  void handleIncrease(
                    item.goodId,
                    item.quantity,
                    item.unit?.weightOrAmount ?? null,
                    item.minOrder,
                    item.maxOrder,
                    availableStock ?? 0,
                  )
                }
                onDecrease={() =>
                  void handleDecrease(
                    item.goodId,
                    item.quantity,
                    item.unit?.weightOrAmount ?? null,
                    item.minOrder,
                  )
                }
                onQuantityChange={(quantity) =>
                  void handleQuantityChange(
                    item.goodId,
                    quantity,
                    item.unit?.weightOrAmount ?? null,
                    item.minOrder,
                    item.maxOrder,
                    availableStock ?? 0,
                  )
                }
                onRemove={() => void handleRemove(item.goodId)}
              />
            );
          })}
        </div>

        <CartSummary cart={cart} isUpdating={isUpdating} hasStockIssue={hasStockIssue} />
      </div>

      {/* دیالوگ تأیید خالی کردن سبد */}
      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent className="max-w-sm rounded-3xl p-5">
          <DialogHeader className="items-center text-center">
            <span className="mb-1 flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <Trash2 className="size-6" />
            </span>
            <DialogTitle className="text-base font-extrabold">خالی کردن سبد خرید</DialogTitle>
            <DialogDescription className="text-center text-sm leading-7">
              آیا مطمئن هستید؟ تمام {cart.itemsCount.toLocaleString("fa-IR")} کالای موجود در
              سبد خرید حذف خواهند شد.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setClearDialogOpen(false)}
              disabled={isUpdating}
            >
              انصراف
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              onClick={() => void handleClear()}
              disabled={isUpdating}
            >
              بله، خالی کن
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
