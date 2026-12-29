import { useState, useEffect } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ShoppingCart,
  Minus,
  Plus,
  LoaderCircle,
  PackageCheck,
  Truck,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Home,
  Flame,
  BadgeCheck,
  Store,
  Info,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { setPendingCartAction } from "@/features/cart/utils/pending-cart";
import { formatPrice } from "@/lib/formatter";
import { getApiAssetUrl } from "@/lib/api-url";
import { useCartStore } from "@/stores/cart.store";
import { useSelectedBranchId } from "@/hooks/useSelectedBranchId";
import { isUnauthorizedError } from "@/services/api/client";
import { useAuthStore } from "@/stores/auth.store";
import { toast } from "sonner";

import {
  getInitialQuantity,
  getMinimumQuantity,
  getQuantityStep,
  formatQuantityWithUnit,
} from "@/features/cart/utils/quantity";

import { useProduct } from "../hooks/useProduct";
import { ProductSection } from "../components/ProductSection";
import { useQuery } from "@tanstack/react-query";
import { getSimilarProducts } from "@/services/products.api";

export function ProductDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { id } = useParams();

  const productId = Number(id);
  const { data: product, isLoading, isError } = useProduct(productId);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const branchId = useSelectedBranchId();
  const cart = useCartStore((state) => state.cart);
  const addItem = useCartStore((state) => state.addItem);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const isCartLoading = useCartStore((state) => state.isLoading);
  const isCartUpdating = useCartStore((state) => state.isUpdating);

  // Set default product image
  useEffect(() => {
    if (!product) return;
    const defaultIndex = product.images.findIndex((image) => image.isDefault);
    setActiveImageIndex(defaultIndex >= 0 ? defaultIndex : 0);
  }, [product?.id, product?.images]);

  const similarQuery = useQuery({
    queryKey: ["products", "similar", branchId, productId],
    queryFn: () => getSimilarProducts(productId, 10),
    enabled: Number.isSafeInteger(productId) && productId > 0 && !isLoading && !!product,
  });

  if (isLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (isError || !product) {
    return (
      <section className="mx-auto w-full max-w-2xl py-10">
        <div className="surface-card flex flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="flex size-18 items-center justify-center rounded-3xl bg-primary/[0.07] p-4 text-primary">
            <PackageCheck className="size-9" />
          </span>
          <h1 className="text-xl font-black text-foreground">محصول پیدا نشد</h1>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            اطلاعات این محصول قابل دریافت نیست یا ممکن است از فروشگاه حذف شده باشد.
          </p>
          <Button onClick={() => navigate("/products")} className="mt-2">
            <ArrowRight className="me-2 size-4" />
            بازگشت به محصولات
          </Button>
        </div>
      </section>
    );
  }

  const currentProduct = product;
  const images = currentProduct.images;
  const availableStock = currentProduct.stockInfo[0]?.quantity ?? 0;
  const cartItem = cart?.items.find((item) => Number(item.goodId) === Number(currentProduct.id));
  const cartQuantity = cartItem?.quantity ?? 0;

  async function handleAddToCart() {
    if (!canPurchase || isCartUpdating || isCartLoading || cartQuantity > 0) return;

    if (!isAuthenticated) {
      setPendingCartAction({ goodId: currentProduct.id, quantity: initialQuantity });
      toast.warning("برای افزودن کالا به سبد خرید، ابتدا وارد حساب کاربری شوید.");
      navigate(
        "/auth/login?returnTo=" + encodeURIComponent(location.pathname + location.search),
      );
      return;
    }

    try {
      await addItem(currentProduct.id, initialQuantity);
    } catch (error) {
      if (isUnauthorizedError(error)) {
        setPendingCartAction({ goodId: currentProduct.id, quantity: initialQuantity });
        toast.warning("نشست شما منقضی شده است؛ برای ادامه خرید دوباره وارد شوید.");
        navigate(
          "/auth/login?returnTo=" + encodeURIComponent(location.pathname + location.search),
        );
      }
    }
  }

  async function handleIncreaseCartQuantity() {
    const step = getQuantityStep(currentProduct.unit?.weightOrAmount);
    const maximum =
      currentProduct.maxOrder && currentProduct.maxOrder > 0
        ? Math.min(currentProduct.maxOrder, availableStock)
        : availableStock;
    const nextQuantity = Number((cartQuantity + step).toFixed(3));

    if (!cartItem || isCartUpdating || isCartLoading || nextQuantity > maximum) return;

    try {
      await updateItem(currentProduct.id, nextQuantity);
    } catch {
      // The shared cart store keeps the error state.
    }
  }

  async function handleDecreaseCartQuantity() {
    if (!cartItem || isCartUpdating || isCartLoading) return;

    const step = getQuantityStep(currentProduct.unit?.weightOrAmount);
    const nextQuantity = Number((cartQuantity - step).toFixed(3));

    try {
      if (nextQuantity < minimumQuantity) {
        await removeItem(currentProduct.id);
      } else {
        await updateItem(currentProduct.id, nextQuantity);
      }
    } catch {
      // The shared cart store keeps the error state.
    }
  }

  const activeImage = images[activeImageIndex] ?? images[0];
  const hasMultipleImages = images.length > 1;
  const isAvailable = availableStock > 0;

  const canPurchase = product.isActive && product.isShowInOnlineShop && isAvailable;

  const minimumQuantity = getMinimumQuantity(product.unit?.weightOrAmount, product.minOrder);
  const initialQuantity = getInitialQuantity(product.minOrder);

  const maximumOrder =
    product.maxOrder && product.maxOrder > 0
      ? Math.min(product.maxOrder, availableStock)
      : availableStock;

  const canIncrease =
    cartQuantity + getQuantityStep(product.unit?.weightOrAmount) <= maximumOrder;

  const savings =
    product.pricing.hasDiscount && product.pricing.salePrice > product.pricing.finalPrice
      ? product.pricing.salePrice - product.pricing.finalPrice
      : 0;

  const specificationRows = [
    { label: "کد کالا", value: product.code || "—", ltr: true },
    { label: "نام لاتین", value: product.nameEn || "—", ltr: true },
    { label: "واحد فروش", value: product.unit?.name || product.stockInfo[0]?.smallestUnit || "عدد" },
    { label: "حداقل سفارش", value: minimumQuantity.toLocaleString("fa-IR") },
    ...(product.maxOrder && product.maxOrder > 0
      ? [{ label: "حداکثر سفارش", value: product.maxOrder.toLocaleString("fa-IR") }]
      : []),
  ];

  function showPreviousImage() {
    setActiveImageIndex((current) => (current === 0 ? images.length - 1 : current - 1));
  }

  function showNextImage() {
    setActiveImageIndex((current) => (current === images.length - 1 ? 0 : current + 1));
  }

  const addButtonLabel = isCartUpdating
    ? "در حال افزودن..."
    : isCartLoading
      ? "در حال بررسی سبد..."
      : !isAvailable
        ? "ناموجود"
        : !product.isActive || !product.isShowInOnlineShop
          ? "غیرفعال"
          : "افزودن به سبد خرید";

  return (
    <section dir="rtl" className="pb-24 sm:pb-6">
      {/* مسیر صفحه */}
      <nav
        aria-label="مسیر محصول"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:mb-5 sm:text-xs"
      >
        <Link to="/" className="inline-flex items-center gap-1 transition hover:text-primary">
          <Home className="size-3.5" />
          خانه
        </Link>
        <ChevronLeft className="size-3.5 text-muted-foreground/40" />
        <Link to="/products" className="transition hover:text-primary">
          محصولات
        </Link>
        <ChevronLeft className="size-3.5 text-muted-foreground/40" />
        <span className="line-clamp-1 max-w-[200px] font-bold text-foreground sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* کارت اصلی محصول */}
      <div className="surface-card overflow-hidden rounded-[1.8rem]">
        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:gap-9 lg:p-8">
          {/* گالری تصاویر */}
          <div className="min-w-0 lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-slate-50 via-white to-blue-50/70">
              <div className="relative aspect-square overflow-hidden">
                {activeImage ? (
                  <div
                    className="flex h-full w-full transition-transform duration-500 ease-out"
                    style={{
                      direction: "ltr",
                      transform: `translateX(-${activeImageIndex * 100}%)`,
                    }}
                  >
                    {images.map((image) => (
                      <div
                        key={image.url}
                        className="flex h-full min-w-full shrink-0 items-center justify-center p-5 sm:p-8"
                      >
                        <img
                          src={getApiAssetUrl(image.url)}
                          alt={image.alt || product.name}
                          className="size-full select-none object-contain mix-blend-multiply"
                          draggable={false}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                    <ShoppingCart className="size-10 opacity-30" />
                    <span className="text-sm">تصویر محصول موجود نیست</span>
                  </div>
                )}

                {/* برچسب‌ها */}
                <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-2 sm:right-4 sm:top-4">
                  {product.amazingSale && (
                    <Badge className="gap-1 rounded-full bg-gradient-to-l from-rose-600 to-orange-500 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-md shadow-rose-500/25 hover:bg-rose-600">
                      <Flame className="size-3.5" />
                      فروش شگفت‌انگیز
                    </Badge>
                  )}
                  {product.isSpecialSale && !product.amazingSale && (
                    <Badge className="rounded-full px-3 py-1.5 text-[11px] font-bold">
                      فروش ویژه
                    </Badge>
                  )}
                  {!product.isActive && (
                    <Badge variant="destructive" className="rounded-full px-3 py-1.5 text-[11px]">
                      غیرفعال
                    </Badge>
                  )}
                </div>

                {product.pricing.hasDiscount && product.pricing.discountPercent !== null && (
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-rose-500 px-2.5 py-1.5 text-xs font-black text-white shadow-md shadow-rose-500/30 sm:left-4 sm:top-4">
                    {product.pricing.discountPercent.toLocaleString("fa-IR")}٪ تخفیف
                  </span>
                )}

                {/* ناوبری تصویر */}
                {hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      onClick={showPreviousImage}
                      aria-label="تصویر قبلی"
                      className="absolute right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:scale-110 hover:bg-white hover:text-primary"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextImage}
                      aria-label="تصویر بعدی"
                      className="absolute left-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-700 shadow-md backdrop-blur transition hover:scale-110 hover:bg-white hover:text-primary"
                    >
                      <ChevronLeft className="size-5" />
                    </button>

                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/55 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur sm:bottom-4">
                      {(activeImageIndex + 1).toLocaleString("fa-IR")} /{" "}
                      {images.length.toLocaleString("fa-IR")}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* تصاویر بندانگشتی */}
            {hasMultipleImages && (
              <div className="scrollbar-none mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((image, index) => {
                  const isSelected = activeImageIndex === index;
                  return (
                    <button
                      key={image.url}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`نمایش تصویر ${index + 1}`}
                      aria-pressed={isSelected}
                      className={`relative size-[68px] shrink-0 overflow-hidden rounded-2xl border-2 bg-card p-1.5 transition-all duration-200 sm:size-20 ${
                        isSelected
                          ? "border-primary shadow-md shadow-primary/15"
                          : "border-border opacity-70 hover:border-primary/40 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={getApiAssetUrl(image.url)}
                        alt={image.alt || `${product.name} - تصویر ${index + 1}`}
                        className="size-full rounded-xl object-contain"
                        loading="lazy"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* اطلاعات محصول */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {isAvailable ? (
                <Badge
                  variant="secondary"
                  className="gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-700 hover:bg-emerald-50"
                >
                  <PackageCheck className="size-3.5" />
                  موجود در انبار
                </Badge>
              ) : (
                <Badge variant="destructive" className="rounded-full px-2.5 py-1 text-[11px]">
                  ناموجود
                </Badge>
              )}
              {isAvailable && availableStock <= 10 && (
                <Badge
                  variant="secondary"
                  className="gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] text-amber-700 hover:bg-amber-50"
                >
                  <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                  تنها {availableStock.toLocaleString("fa-IR")} عدد باقی مانده
                </Badge>
              )}
              {product.code && (
                <span className="text-[11px] font-medium text-muted-foreground">
                  کد: <span dir="ltr">{product.code}</span>
                </span>
              )}
            </div>

            <h1 className="text-xl font-black leading-9 tracking-tight text-foreground sm:text-2xl sm:leading-[2.8rem] lg:text-[1.75rem]">
              {product.name}
            </h1>

            {product.nameEn && (
              <p dir="ltr" className="mt-1 text-right text-xs font-medium text-muted-foreground/80">
                {product.nameEn}
              </p>
            )}

            {product.briefDescription && (
              <p className="mt-3 text-sm leading-8 text-muted-foreground">
                {product.briefDescription}
              </p>
            )}

            {/* جعبه قیمت */}
            <div className="mt-5 rounded-3xl border border-primary/10 bg-gradient-to-l from-primary/[0.06] via-primary/[0.03] to-transparent p-4 sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="mb-2 block text-[11px] font-semibold text-muted-foreground">
                    قیمت نهایی برای شما
                  </span>

                  {product.pricing.hasDiscount && (
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-sm text-muted-foreground line-through">
                        {formatPrice(product.pricing.salePrice)}
                      </span>
                      {product.pricing.discountPercent !== null && (
                        <Badge
                          variant="destructive"
                          className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-black text-white"
                        >
                          {product.pricing.discountPercent.toLocaleString("fa-IR")}٪
                        </Badge>
                      )}
                    </div>
                  )}

                  <p className="text-2xl font-black tracking-tight text-primary sm:text-3xl">
                    {formatPrice(product.pricing.finalPrice)}
                  </p>
                </div>

                {savings > 0 && (
                  <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50 px-3.5 py-2 text-left">
                    <span className="block text-[10px] font-medium text-emerald-700">
                      سود شما از این خرید
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-emerald-700">
                      {formatPrice(savings)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-primary/10 pt-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Store className="size-3.5 text-primary" />
                  فروش و ارسال توسط آدینامارکت
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-600" />
                  ضمانت اصالت و سلامت کالا
                </span>
              </div>
            </div>

            {/* کنترل‌های خرید دسکتاپ */}
            <div className="mt-5 hidden sm:block">
              {cartQuantity > 0 ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-12 min-w-[190px] items-center justify-between rounded-2xl border border-primary/20 bg-primary/[0.06] px-1.5">
                    <button
                      type="button"
                      aria-label="افزایش تعداد"
                      disabled={isCartUpdating || isCartLoading || !canIncrease}
                      onClick={() => void handleIncreaseCartQuantity()}
                      className="flex size-9 items-center justify-center rounded-xl bg-card text-primary shadow-xs transition hover:bg-primary hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                    >
                      {isCartUpdating ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Plus className="size-5" />
                      )}
                    </button>
                    <span className="px-2 text-sm font-extrabold text-primary tabular-nums">
                      {formatQuantityWithUnit(
                        cartQuantity,
                        product.stockInfo[0]?.smallestUnit ?? product.unit?.name,
                      )}
                    </span>
                    <button
                      type="button"
                      aria-label="کاهش تعداد"
                      disabled={isCartUpdating || isCartLoading}
                      onClick={() => void handleDecreaseCartQuantity()}
                      className="flex size-9 items-center justify-center rounded-xl bg-card text-rose-600 shadow-xs transition hover:bg-rose-500 hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                    >
                      <Minus className="size-5" />
                    </button>
                  </div>

                  <Button
                    variant="outline"
                    className="h-12 rounded-2xl"
                    onClick={() => navigate("/cart")}
                  >
                    <ShoppingCart className="me-2 size-4" />
                    مشاهده سبد خرید
                  </Button>
                </div>
              ) : (
                <Button
                  className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20 transition-all hover:shadow-xl sm:w-auto sm:min-w-[240px] sm:text-base"
                  disabled={!canPurchase || isCartUpdating || isCartLoading}
                  onClick={() => void handleAddToCart()}
                >
                  {isCartUpdating || isCartLoading ? (
                    <LoaderCircle className="me-2 size-5 animate-spin" />
                  ) : (
                    <ShoppingCart className="me-2 size-5" />
                  )}
                  {addButtonLabel}
                </Button>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-muted-foreground">
                {isAvailable && (
                  <span>
                    موجودی انبار:{" "}
                    <strong className="font-bold text-foreground">
                      {availableStock.toLocaleString("fa-IR")}
                    </strong>
                  </span>
                )}
                {product.maxOrder !== null && product.maxOrder > 0 && (
                  <span>
                    حداکثر سفارش:{" "}
                    <strong className="font-bold text-foreground">
                      {product.maxOrder.toLocaleString("fa-IR")}
                    </strong>
                  </span>
                )}
                {minimumQuantity > 1 && (
                  <span>
                    حداقل سفارش:{" "}
                    <strong className="font-bold text-foreground">
                      {minimumQuantity.toLocaleString("fa-IR")}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            {/* مزایا */}
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-border/70 pt-5 sm:gap-3">
              {[
                { icon: Truck, title: "ارسال سریع", sub: "به سراسر کشور" },
                { icon: ShieldCheck, title: "خرید مطمئن", sub: "پرداخت امن" },
                { icon: BadgeCheck, title: "کیفیت تضمینی", sub: "کالای اصل" },
              ].map(({ icon: Icon, title, sub }) => (
                <div
                  key={title}
                  className="flex flex-col items-center gap-1.5 rounded-2xl bg-muted/50 px-2 py-3 text-center sm:flex-row sm:gap-3 sm:px-3 sm:text-right"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-xs ring-1 ring-border/70">
                    <Icon className="size-[18px]" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold text-foreground sm:text-xs">{title}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* توضیحات و مشخصات */}
        <div className="border-t border-border/70 bg-muted/20 p-4 sm:p-6 lg:p-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Info className="size-[18px]" />
                </span>
                <h2 className="text-base font-extrabold text-foreground sm:text-lg">
                  توضیحات محصول
                </h2>
              </div>

              {(product.fullDescription || product.description) ? (
                <div className="whitespace-pre-line rounded-2xl border border-border/70 bg-card p-4 text-sm leading-8 text-muted-foreground sm:p-5">
                  {product.fullDescription || product.description}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
                  توضیحات تکمیلی برای این محصول ثبت نشده است.
                </p>
              )}
            </div>

            <div className="lg:col-span-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="size-[18px]" />
                </span>
                <h2 className="text-base font-extrabold text-foreground sm:text-lg">مشخصات</h2>
              </div>

              <dl className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card">
                {specificationRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd
                      className="font-bold text-foreground"
                      dir={row.ltr ? "ltr" : undefined}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* محصولات مشابه */}
      <div className="mt-8 sm:mt-10">
        <ProductSection
          eyebrow="پیشنهاد ویژه برای شما"
          title="محصولات مشابه"
          products={similarQuery.data}
          isLoading={similarQuery.isLoading}
          isError={similarQuery.isError}
          onRetry={() => void similarQuery.refetch()}
          theme="sug"
          icon={Sparkles}
          description={null}
        />
      </div>

      {/* نوار خرید چسبان موبایل */}
      <div
        dir="rtl"
        className="fixed inset-x-0 z-40 border-t border-border/70 glass-bar p-3 shadow-[0_-12px_40px_-12px_rgba(15,28,63,0.25)] sm:hidden"
        style={{
          bottom: "calc(var(--mobile-nav-height) + 0.9rem + env(safe-area-inset-bottom))",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            {product.pricing.hasDiscount && (
              <div className="mb-0.5 flex items-center gap-1.5">
                <span className="text-[10px] text-muted-foreground line-through">
                  {formatPrice(product.pricing.salePrice)}
                </span>
                {product.pricing.discountPercent !== null && (
                  <span className="rounded-full bg-rose-500 px-1.5 text-[9px] font-black text-white">
                    {product.pricing.discountPercent.toLocaleString("fa-IR")}٪
                  </span>
                )}
              </div>
            )}
            <p className="truncate text-sm font-black text-primary">
              {formatPrice(product.pricing.finalPrice)}
            </p>
          </div>

          {cartQuantity > 0 ? (
            <div className="flex h-11 max-w-[200px] flex-1 items-center justify-between rounded-2xl border border-primary/20 bg-primary/[0.06] px-1">
              <button
                type="button"
                aria-label="افزایش تعداد"
                disabled={isCartUpdating || isCartLoading || !canIncrease}
                onClick={() => void handleIncreaseCartQuantity()}
                className="flex size-8 items-center justify-center rounded-xl bg-card text-primary shadow-xs disabled:opacity-40"
              >
                {isCartUpdating ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
              </button>
              <span className="px-1 text-xs font-extrabold text-primary">
                {formatQuantityWithUnit(cartQuantity, product.unit?.name)}
              </span>
              <button
                type="button"
                aria-label="کاهش تعداد"
                disabled={isCartUpdating || isCartLoading}
                onClick={() => void handleDecreaseCartQuantity()}
                className="flex size-8 items-center justify-center rounded-xl bg-card text-rose-600 shadow-xs disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
            </div>
          ) : (
            <Button
              onClick={() => void handleAddToCart()}
              disabled={!canPurchase || isCartUpdating || isCartLoading}
              className="h-11 max-w-[200px] flex-1 rounded-2xl text-xs font-extrabold shadow-md shadow-primary/20"
            >
              {isCartUpdating || isCartLoading ? (
                <LoaderCircle className="me-2 size-4 animate-spin" />
              ) : (
                <ShoppingCart className="me-2 size-4" />
              )}
              {isCartUpdating
                ? "در حال افزودن..."
                : isCartLoading
                  ? "در حال بررسی..."
                  : !isAvailable
                    ? "ناموجود"
                    : !product.isActive || !product.isShowInOnlineShop
                      ? "غیرفعال"
                      : "افزودن به سبد"}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function ProductDetailsSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl pb-24 sm:py-2">
      <Skeleton className="mb-5 h-5 w-56" />

      <div className="surface-card overflow-hidden">
        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-5">
            <Skeleton className="aspect-square w-full rounded-3xl" />
            <div className="mt-3 flex gap-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="size-[68px] rounded-2xl sm:size-20" />
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-32 w-full rounded-3xl" />
            <Skeleton className="h-12 w-56 rounded-2xl" />
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
