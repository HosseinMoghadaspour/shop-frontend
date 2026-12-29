import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle, Minus, Plus, ShoppingCart, Flame, Zap } from "lucide-react";

import { formatPrice } from "@/lib/formatter";
import { getApiAssetUrl } from "@/lib/api-url";
import type { Product } from "@/services/products.api";
import { useCartStore } from "@/stores/cart.store";
import { isUnauthorizedError } from "@/services/api/client";
import { setPendingCartAction } from "@/features/cart/utils/pending-cart";
import { useAuthStore } from "@/stores/auth.store";
import { toast } from "sonner";
import {
  getInitialQuantity,
  getMinimumQuantity,
  getQuantityStep,
  formatQuantityWithUnit,
} from "@/features/cart/utils/quantity";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const cart = useCartStore((state) => state.cart);
  const isCartLoading = useCartStore((state) => state.isLoading);
  const addItem = useCartStore((state) => state.addItem);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const isCartUpdating = useCartStore((state) => state.isUpdating);

  const [isBusy, setIsBusy] = useState(false);

  const { name, pricing, isSpecialSale, amazingSale } = product;

  const stockInfo = Array.isArray(product.stockInfo) ? product.stockInfo : [];
  const availableStock = stockInfo[0]?.quantity ?? 0;

  const isAvailable =
    availableStock > 0 && product.isActive && product.isShowInOnlineShop;

  const defaultImage =
    product.images?.find((image) => image.isDefault) ?? product.images?.[0];

  const cartItem = cart?.items.find((item) => item.goodId === product.id);
  const quantity = cartItem?.quantity ?? 0;
  const step = getQuantityStep(product.unit?.weightOrAmount);
  const minimum = getMinimumQuantity(product.unit?.weightOrAmount, product.minOrder);
  const initialQuantity = getInitialQuantity(product.minOrder);

  const maximum =
    product.maxOrder && product.maxOrder > 0
      ? Math.min(product.maxOrder, availableStock)
      : availableStock;

  const canAdd = initialQuantity <= maximum;
  const canIncrease = quantity + step <= maximum;
  const discountPercent = pricing.hasDiscount ? pricing.discountPercent : null;

  function requestLoginForCart(requestedQuantity: number) {
    setPendingCartAction({ goodId: product.id, quantity: requestedQuantity });
    toast.warning("برای افزودن کالا به سبد خرید، ابتدا وارد حساب کاربری شوید.");
    navigate(
      "/auth/login?returnTo=" + encodeURIComponent(location.pathname + location.search),
    );
  }

  async function redirectIfUnauthorized(error: unknown, requestedQuantity: number) {
    if (isUnauthorizedError(error)) {
      requestLoginForCart(requestedQuantity);
    }
  }

  async function handleAdd() {
    if (!isAvailable || !canAdd || isBusy || isCartUpdating || isCartLoading) return;

    if (!isAuthenticated) {
      requestLoginForCart(initialQuantity);
      return;
    }

    setIsBusy(true);
    try {
      await addItem(product.id, initialQuantity);
    } catch (error) {
      await redirectIfUnauthorized(error, initialQuantity);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleIncrease() {
    if (isBusy || isCartUpdating || isCartLoading || !canIncrease) return;

    if (!isAuthenticated) {
      requestLoginForCart(initialQuantity);
      return;
    }

    setIsBusy(true);
    try {
      if (cartItem) {
        await updateItem(product.id, Number((quantity + step).toFixed(3)));
      } else {
        await addItem(product.id, initialQuantity);
      }
    } catch (error) {
      await redirectIfUnauthorized(error, initialQuantity);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDecrease() {
    if (!cartItem || isBusy || isCartUpdating || isCartLoading) return;

    setIsBusy(true);
    try {
      const next = Number((quantity - step).toFixed(3));
      if (next < minimum) {
        await removeItem(product.id);
      } else {
        await updateItem(product.id, next);
      }
    } catch {
      // خطا در رابط فعلی سبد خرید مدیریت می‌شود.
    } finally {
      setIsBusy(false);
    }
  }

  const busy = isBusy || isCartUpdating || isCartLoading;

  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-[1.4rem] border border-border/70 bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-soft">
      {/* تصویر محصول */}
      <Link
        to={`/products/${product.id}`}
        className="relative block shrink-0 overflow-hidden"
        aria-label={name}
      >
        <div className="relative aspect-[5/4] w-full overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/80">
          {defaultImage ? (
            <img
              src={getApiAssetUrl(defaultImage.url)}
              alt={defaultImage.alt || name || "تصویر محصول"}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 size-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-[1.07] sm:p-5"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
              <ShoppingCart className="size-8" />
              <span className="text-[10px]">تصویر محصول</span>
            </div>
          )}

          {/* برچسب فروش ویژه */}
          {(isSpecialSale || amazingSale) && (
            <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-rose-600 to-orange-500 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-md shadow-rose-500/25">
              {amazingSale ? <Zap className="size-3 fill-current" /> : <Flame className="size-3" />}
              {amazingSale ? "شگفت‌انگیز" : "فروش ویژه"}
            </span>
          )}

          {/* درصد تخفیف */}
          {discountPercent !== null && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-rose-500 px-2 py-1 text-[10px] font-black text-white shadow-md shadow-rose-500/25">
              {discountPercent.toLocaleString("fa-IR")}٪
            </span>
          )}

          {!isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
              <span className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-bold text-muted-foreground shadow-sm">
                ناموجود
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* اطلاعات محصول */}
      <div className="flex min-h-0 flex-1 flex-col px-3 pb-3 pt-3 sm:px-3.5">
        <Link to={`/products/${product.id}`} className="min-w-0">
          <h2 className="line-clamp-2 min-h-[2.65rem] text-[13px] font-bold leading-[1.35rem] text-foreground transition-colors group-hover:text-primary sm:text-sm sm:leading-[1.45rem]">
            {name}
          </h2>
        </Link>

        <div className="mt-auto pt-2.5">
          {pricing.hasDiscount && (
            <div className="mb-0.5 flex items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground line-through decoration-muted-foreground/60">
                {formatPrice(pricing.salePrice)}
              </span>
            </div>
          )}

          <p className="flex flex-wrap items-baseline gap-1 text-[15px] font-black leading-6 text-foreground tabular-nums sm:text-base">
            <span className={cn(discountPercent !== null && "text-rose-600")}>
              {formatPrice(pricing.finalPrice)}
            </span>
          </p>

          <div className="mt-1 min-h-[18px]">
            {isAvailable && availableStock <= 10 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600">
                <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                تنها {availableStock.toLocaleString("fa-IR")} عدد باقی مانده
              </span>
            ) : isAvailable ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                موجود در انبار
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* دکمه خرید و تعداد */}
      <div className="shrink-0 px-3 pb-3 sm:px-3.5">
        {!isAvailable ? (
          <button
            type="button"
            disabled
            className="flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/50 text-xs font-bold text-muted-foreground"
          >
            ناموجود
          </button>
        ) : quantity > 0 ? (
          <div className="flex h-10 w-full items-center justify-between overflow-hidden rounded-2xl border border-primary/20 bg-primary/[0.06] p-1">
            <button
              type="button"
              aria-label={`افزایش تعداد ${name}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs transition hover:bg-primary hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-40"
              disabled={busy || !canIncrease}
              onClick={() => void handleIncrease()}
            >
              {isBusy ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" strokeWidth={2.5} />}
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-center px-1">
              <span className="truncate text-xs font-extrabold text-primary tabular-nums">
                {formatQuantityWithUnit(quantity, stockInfo[0]?.smallestUnit)}
              </span>
            </div>

            <button
              type="button"
              aria-label={`کاهش تعداد ${name}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card text-rose-600 shadow-xs transition hover:bg-rose-500 hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-40"
              disabled={busy}
              onClick={() => void handleDecrease()}
            >
              <Minus className="size-4" strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="group/btn flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-primary/[0.07] text-xs font-extrabold text-primary transition-all duration-200 hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            disabled={busy || !canAdd}
            onClick={() => void handleAdd()}
          >
            {isBusy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <ShoppingCart className="size-4 transition-transform duration-200 group-hover/btn:-translate-x-0.5" />
            )}
            <span>{isBusy ? "در حال افزودن..." : "افزودن به سبد"}</span>
          </button>
        )}
      </div>
    </article>
  );
}
