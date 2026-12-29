import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import type { CartItem as CartItemType } from "@/services/cart.api";
import { getApiAssetUrl } from "@/lib/api-url";
import { formatPrice } from "@/lib/formatter";
import { getMinimumQuantity, getQuantityStep } from "@/features/cart/utils/quantity";

interface CartItemProps {
  item: CartItemType;
  availableStock: number | null;
  isStockLoading: boolean;
  stockError: boolean;
  isUpdating: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartItem({
  item,
  availableStock,
  isStockLoading,
  stockError,
  isUpdating,
  onIncrease,
  onDecrease,
  onQuantityChange,
  onRemove,
}: CartItemProps) {
  const [quantityDraft, setQuantityDraft] = useState(String(item.quantity));
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const imageUrl = item.imageUrl ? getApiAssetUrl(item.imageUrl) : null;

  const minOrder = item.minOrder;
  const maxOrder = item.maxOrder;
  const quantityStep = getQuantityStep(item.unit?.weightOrAmount);
  const minimumQuantity = getMinimumQuantity(item.unit?.weightOrAmount, minOrder);
  const maximumQuantity =
    availableStock === null
      ? maxOrder
      : maxOrder === null
        ? availableStock
        : Math.min(availableStock, maxOrder);
  const nextQuantity =
    item.quantity < minimumQuantity ? minimumQuantity : item.quantity + quantityStep;

  const hasStockIssue = availableStock !== null && item.quantity > availableStock;
  const canIncrease =
    !isStockLoading &&
    !stockError &&
    !hasStockIssue &&
    (maximumQuantity === null || nextQuantity <= maximumQuantity);

  const canDecrease = item.quantity - quantityStep >= minimumQuantity;

  function handleQuantityBlur() {
    const normalized = quantityDraft
      .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
      .replace(/[٫،]/g, ".");
    const nextQuantityValue = Number(normalized);
    const isValidNumber = normalized.trim() !== "" && Number.isFinite(nextQuantityValue);
    const isValidUnit =
      item.unit?.weightOrAmount !== 2 || Number.isInteger(nextQuantityValue);

    if (
      !isValidNumber ||
      !isValidUnit ||
      nextQuantityValue < minimumQuantity ||
      (maximumQuantity !== null && nextQuantityValue > maximumQuantity) ||
      stockError ||
      isStockLoading
    ) {
      setQuantityDraft(String(item.quantity));
      setQuantityError(
        !isValidNumber
          ? "یک مقدار معتبر وارد کنید."
          : !isValidUnit
            ? "برای این کالا فقط تعداد صحیح وارد کنید."
            : stockError
              ? "دریافت موجودی کالا با خطا مواجه شد؛ لطفاً صفحه را تازه کنید."
              : isStockLoading
                ? "در حال بررسی موجودی کالا..."
                : nextQuantityValue < minimumQuantity
                  ? `حداقل مقدار سفارش ${minimumQuantity.toLocaleString("fa-IR")} است.`
                  : `حداکثر مقدار قابل سفارش ${maximumQuantity?.toLocaleString("fa-IR")} است.`,
      );
      return;
    }

    const roundedQuantity = Number(nextQuantityValue.toFixed(3));
    setQuantityDraft(String(roundedQuantity));
    setQuantityError(null);

    if (roundedQuantity !== item.quantity) {
      onQuantityChange(roundedQuantity);
    }
  }

  function handleIncreaseClick() {
    if (
      isStockLoading ||
      stockError ||
      (maximumQuantity !== null && nextQuantity > maximumQuantity)
    ) {
      return;
    }
    setQuantityDraft(String(Number(nextQuantity.toFixed(3))));
    setQuantityError(null);
    onIncrease();
  }

  function handleDecreaseClick() {
    setQuantityDraft(String(Number((item.quantity - quantityStep).toFixed(3))));
    setQuantityError(null);
    onDecrease();
  }

  return (
    <article className="group surface-card overflow-hidden rounded-3xl transition-all duration-300 hover:border-primary/15">
      <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
        {/* تصویر */}
        <Link
          to={`/products/${item.goodId}`}
          className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/70 sm:size-28"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={item.rowName}
              className="size-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <Package className="size-7 text-muted-foreground/40" />
          )}
        </Link>

        {/* محتوا */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link to={`/products/${item.goodId}`}>
                <h3 className="line-clamp-2 text-[13px] font-bold leading-6 text-foreground transition-colors hover:text-primary sm:text-sm">
                  {item.rowName}
                </h3>
              </Link>
              <p className="mt-1 text-[11px] text-muted-foreground">
                قیمت واحد:{" "}
                <span className="font-semibold text-foreground/80">
                  {formatPrice(item.unitPrice)}
                </span>
              </p>
            </div>

            <button
              type="button"
              disabled={isUpdating}
              onClick={onRemove}
              aria-label={`حذف ${item.rowName} از سبد خرید`}
              className="flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground/70 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
            >
              <Trash2 className="size-4" />
            </button>
          </div>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            {/* تعداد */}
            <div>
              <div className="inline-flex items-center rounded-2xl border border-border/80 bg-background/70 p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="افزایش تعداد"
                  className="size-8 rounded-xl text-primary hover:bg-primary hover:text-white"
                  disabled={isUpdating || !canIncrease}
                  onClick={handleIncreaseClick}
                >
                  <Plus className="size-4" strokeWidth={2.5} />
                </Button>

                <div className="flex items-center gap-1 px-1">
                  <Input
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    aria-label={`تعداد ${item.rowName}`}
                    aria-invalid={quantityError !== null}
                    disabled={isUpdating || isStockLoading || stockError}
                    value={quantityDraft}
                    onChange={(event) => {
                      setQuantityDraft(event.target.value);
                      setQuantityError(null);
                    }}
                    onBlur={handleQuantityBlur}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                    className="h-8 w-14 rounded-lg border-transparent bg-transparent px-1 text-center text-sm font-extrabold shadow-none focus-visible:ring-0"
                  />
                  {item.unit?.name && (
                    <span className="whitespace-nowrap pb-0.5 text-[10px] font-medium text-muted-foreground">
                      {item.unit.name}
                    </span>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="کاهش تعداد"
                  className="size-8 rounded-xl text-rose-600 hover:bg-rose-500 hover:text-white"
                  disabled={isUpdating || !canDecrease}
                  onClick={handleDecreaseClick}
                >
                  <Minus className="size-4" strokeWidth={2.5} />
                </Button>
              </div>
            </div>

            {/* مبلغ */}
            <div className="text-left">
              <span className="block text-[10px] text-muted-foreground">مبلغ کل</span>
              <span className="mt-0.5 block text-sm font-black text-foreground tabular-nums sm:text-base">
                {formatPrice(item.totalPrice)}
              </span>
            </div>
          </div>

          {quantityError && (
            <p className="mt-2 text-[11px] font-medium text-destructive" role="alert">
              {quantityError}
            </p>
          )}

          {(isStockLoading || stockError || hasStockIssue || (availableStock != null && availableStock < 10)) && (
            <p
              className={`mt-2 text-[11px] ${
                hasStockIssue || stockError
                  ? "font-semibold text-destructive"
                  : "text-amber-600"
              }`}
            >
              {hasStockIssue
                ? `موجودی این شعبه ${availableStock?.toLocaleString("fa-IR", {
                    maximumFractionDigits: 3,
                  })} است؛ لطفاً تعداد را کاهش دهید.`
                : (
                    <>
                      موجودی:{" "}
                      {isStockLoading
                        ? "در حال بررسی..."
                        : stockError
                          ? "نامشخص"
                          : (availableStock?.toLocaleString("fa-IR", {
                              maximumFractionDigits: 3,
                            }) ?? "نامشخص")}
                    </>
                  )}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
