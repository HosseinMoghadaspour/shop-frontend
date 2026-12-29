import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Upload,
  Star,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  PackageSearch,
  Layers,
  Eye,
  EyeOff,
  Tag,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageCropDialog } from "@/components/admin/ImageCropDialog";
import { getApiAssetUrl } from "@/lib/api-url";

import {
  deleteProductImage,
  getAdminProducts,
  setDefaultProductImage,
  setProductVisibility,
  setProductSection,
  uploadProductImages,
  type AdminProduct,
  type AdminProductsResult,
} from "@/features/admin/services/admin-products.api";

const initialResult: AdminProductsResult = {
  products: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

const money = new Intl.NumberFormat("fa-IR");

function ProductCardSkeleton() {
  return (
    <Card className="rounded-3xl">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-10 w-32 rounded-xl" />
        </div>
        <Skeleton className="h-px w-full" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="aspect-square rounded-2xl" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminProductsPage() {
  const [result, setResult] = useState(initialResult);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState<"all" | "visible" | "hidden">("all");
  const [imageStatus, setImageStatus] = useState<"all" | "with" | "without">("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cropFiles, setCropFiles] = useState<File[] | null>(null);
  const [cropProduct, setCropProduct] = useState<AdminProduct | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getAdminProducts({
        search: search.trim() || undefined,
        visibility,
        imageStatus,
        page,
        limit: 20,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "دریافت فهرست کالاها ناموفق بود.");
    } finally {
      setLoading(false);
    }
  }, [search, visibility, imageStatus, page]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput);
  }

  async function toggleVisibility(product: AdminProduct) {
    const actionKey = `visibility-${product.id}`;
    setBusyAction(actionKey);
    setError(null);
    setNotice(null);

    try {
      await setProductVisibility(product.id, !product.isVisible);
      setNotice(
        !product.isVisible
          ? "نمایش کالا در سایت فعال شد."
          : "نمایش کالا در سایت غیرفعال شد.",
      );
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر وضعیت ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  async function toggleProductSection(
    product: AdminProduct,
    section: "amazing" | "new" | "bestSelling",
    enabled: boolean,
  ) {
    const actionKey = `section-${section}-${product.id}`;
    setBusyAction(actionKey);
    setError(null);
    setNotice(null);

    try {
      await setProductSection(product.id, section, enabled);
      const sectionLabel = {
        amazing: "شگفت‌انگیز",
        new: "جدیدترین",
        bestSelling: "پرفروش",
      }[section];
      setNotice(
        enabled
          ? `کالا به بخش ${sectionLabel} اضافه شد.`
          : `کالا از بخش ${sectionLabel} حذف شد.`,
      );
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر بخش کالا ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleUpload(
    product: AdminProduct,
    files: FileList | null,
    input: HTMLInputElement,
  ) {
    if (!files?.length) return;
    const selected = Array.from(files);

    if (selected.length > 10) {
      setError("حداکثر ۱۰ تصویر انتخاب کنید.");
      input.value = "";
      return;
    }

    const tooLarge = selected.find((file) => file.size > 8 * 1024 * 1024);
    if (tooLarge) {
      setError(`حجم تصویر «${tooLarge.name}» بیشتر از ۸ مگابایت است.`);
      input.value = "";
      return;
    }

    const invalid = selected.find(
      (file) => !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type),
    );
    if (invalid) {
      setError(`فرمت تصویر «${invalid.name}» پشتیبانی نمی‌شود.`);
      input.value = "";
      return;
    }

    setError(null);
    setNotice(null);
    setCropProduct(product);
    setCropFiles(selected);
    input.value = "";
  }

  async function finishProductCrop(files: File[]) {
    if (!cropProduct) return;
    const product = cropProduct;
    setBusyAction(`upload-${product.id}`);
    setCropFiles(null);
    setCropProduct(null);
    try {
      await uploadProductImages(product.id, files);
      setNotice(
        `تصاویر «${product.name ?? product.code ?? product.id}» برش خوردند و بارگذاری شدند.`,
      );
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "بارگذاری تصاویر ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  async function makeDefault(product: AdminProduct, imageId: number) {
    setBusyAction(`default-${imageId}`);
    setError(null);
    setNotice(null);

    try {
      await setDefaultProductImage(product.id, imageId);
      setNotice("تصویر پیش‌فرض تغییر کرد.");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر تصویر پیش‌فرض ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  async function removeImage(product: AdminProduct, imageId: number) {
    if (!window.confirm("از حذف این تصویر مطمئن هستید؟")) return;

    setBusyAction(`delete-${imageId}`);
    setError(null);
    setNotice(null);

    try {
      await deleteProductImage(product.id, imageId);
      setNotice("تصویر حذف شد.");
      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حذف تصویر ناموفق بود.");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">
            <PackageSearch className="size-5" />
            مدیریت کالاها
          </p>
          <h1 className="admin-title">مدیریت کالاها و تصاویر</h1>
          <p className="admin-description">
            کاتالوگ کالاها یکپارچه است؛ تغییر وضعیت و تصاویر هر کالا در تمام شعب اعمال
            می‌شود.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void loadProducts()}
          disabled={loading}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      <Card className="rounded-3xl border-border/70 shadow-card">
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_190px_auto]"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="جست‌وجو با نام یا کد کالا..."
                className="h-11 pr-10"
                aria-label="جست‌وجوی کالا"
              />
            </div>

            <Select
              value={visibility}
              onValueChange={(value) => {
                setVisibility(value as typeof visibility);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-11 w-full" aria-label="فیلتر وضعیت نمایش">
                <SelectValue placeholder="وضعیت نمایش">
                  {visibility === "all"
                    ? "همه کالاها"
                    : visibility === "visible"
                      ? "فعال در فروشگاه"
                      : "مخفی در سایت"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه کالاها</SelectItem>
                <SelectItem value="visible">فعال در فروشگاه</SelectItem>
                <SelectItem value="hidden">مخفی در سایت</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={imageStatus}
              onValueChange={(value) => {
                setImageStatus(value as typeof imageStatus);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-11 w-full" aria-label="فیلتر تصاویر کالا">
                <SelectValue placeholder="وضعیت تصاویر">
                  {imageStatus === "all"
                    ? "همه کالاها"
                    : imageStatus === "with"
                      ? "دارای تصویر"
                      : "بدون تصویر"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه کالاها</SelectItem>
                <SelectItem value="with">دارای تصویر</SelectItem>
                <SelectItem value="without">بدون تصویر</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" className="h-11 rounded-xl px-5">
              <Search className="me-2 size-4" />
              جست‌وجو
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              تعداد نتایج:{" "}
              <strong className="font-black text-foreground">
                {money.format(result.pagination.total)}
              </strong>
            </span>
            <span>
              صفحه {money.format(result.pagination.page)} از{" "}
              {money.format(result.pagination.totalPages)}
            </span>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" role="alert" className="rounded-2xl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {notice && (
        <Alert
          className="rounded-2xl border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
          role="status"
        >
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <section className="space-y-4" aria-label="در حال بارگذاری کالاها">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </section>
      ) : result.products.length === 0 ? (
        <Card className="rounded-3xl border-dashed">
          <CardContent className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/[0.07] text-primary">
              <PackageSearch className="size-8" />
            </span>
            <p className="mt-4 font-extrabold text-foreground">کالایی پیدا نشد.</p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              عبارت جست‌وجو یا فیلتر نمایش را تغییر دهید.
            </p>
          </CardContent>
        </Card>
      ) : (
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2" aria-label="فهرست کالاها">
          {result.products.map((product) => {
            const isUploading = busyAction === `upload-${product.id}`;
            return (
              <Card
                key={product.id}
                className="overflow-hidden rounded-3xl border-border/70 shadow-card"
              >
                <CardContent className="space-y-4 p-4 sm:p-5">
                  {/* اطلاعات کالا */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-black leading-7 text-foreground">
                          {product.name || product.alias || "بدون نام"}
                        </h2>
                        <Badge variant="secondary" className="gap-1 rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                          <Tag className="size-3" />
                          {product.code || "—"}
                        </Badge>
                        <Badge
                          variant={product.isActive ? "default" : "outline"}
                          className={
                            product.isActive
                              ? "rounded-full bg-emerald-600 text-[10px] text-white hover:bg-emerald-600"
                              : "rounded-full border-amber-300 text-[10px] text-amber-700"
                          }
                        >
                          {product.isActive ? "فعال در حسابداری" : "غیرفعال در حسابداری"}
                        </Badge>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>
                          قیمت فروش:{" "}
                          <strong className="font-bold text-foreground">
                            {money.format(product.salePrice)}
                          </strong>
                        </span>
                        {product.discountPrice != null && product.discountPrice > 0 && (
                          <span>
                            قیمت تخفیف:{" "}
                            <strong className="font-bold text-rose-600">
                              {money.format(product.discountPrice)}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      className="h-9 rounded-xl text-xs font-bold"
                      disabled={isUploading}
                      onClick={() =>
                        document.getElementById(`product-images-${product.id}`)?.click()
                      }
                    >
                      {isUploading ? (
                        <Loader2 className="me-1.5 size-4 animate-spin" />
                      ) : (
                        <Upload className="me-1.5 size-4" />
                      )}
                      {isUploading ? "در حال آپلود..." : "افزودن تصاویر"}
                    </Button>
                    <input
                      id={`product-images-${product.id}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      className="sr-only"
                      tabIndex={-1}
                      aria-label="افزودن تصاویر محصول"
                      disabled={isUploading}
                      onChange={(event) => {
                        const input = event.currentTarget;
                        void handleUpload(product, input.files, input);
                      }}
                    />
                  </div>

                  {/* کنترل‌ها */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/30 p-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${
                            product.isVisible
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {product.isVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                        </span>
                        <div className="min-w-0">
                          <Label
                            htmlFor={`visibility-${product.id}`}
                            className="cursor-pointer text-xs font-bold"
                          >
                            نمایش در فروشگاه
                          </Label>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {product.isVisible ? "برای مشتریان قابل مشاهده است" : "برای مشتریان مخفی است"}
                          </p>
                        </div>
                      </div>
                      <Switch
                        id={`visibility-${product.id}`}
                        checked={product.isVisible}
                        onCheckedChange={() => void toggleVisibility(product)}
                        disabled={busyAction === `visibility-${product.id}` || !product.isActive}
                        aria-label={`تغییر نمایش ${product.name ?? product.code ?? product.id}`}
                      />
                    </div>

                    <div className="rounded-2xl border border-border/70 bg-muted/30 p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-foreground">
                        <Layers className="size-3.5 text-primary" />
                        بخش‌های صفحه اصلی
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {(
                          [
                            { key: "amazing", label: "شگفت‌انگیز", checked: product.isAmazing },
                            { key: "new", label: "جدیدترین", checked: product.isNewProduct },
                            { key: "bestSelling", label: "پرفروش", checked: product.isBestSelling },
                          ] as const
                        ).map((section) => {
                          const actionKey = `section-${section.key}-${product.id}`;
                          const checkboxId = `section-${section.key}-${product.id}`;
                          return (
                            <div key={section.key} className="flex items-center gap-1.5">
                              <Checkbox
                                id={checkboxId}
                                checked={section.checked}
                                disabled={busyAction === actionKey}
                                onCheckedChange={(checked) =>
                                  void toggleProductSection(product, section.key, checked === true)
                                }
                              />
                              <Label htmlFor={checkboxId} className="cursor-pointer text-[11px] font-medium">
                                {section.label}
                              </Label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {!product.isActive && (
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-700">
                      برای نمایش این کالا در فروشگاه، ابتدا وضعیت فعال آن در حسابداری باید
                      بررسی شود.
                    </p>
                  )}

                  {/* تصاویر */}
                  <div className="rounded-2xl border border-border/70 bg-background/50 p-3">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-xs font-bold text-foreground">
                        <ImageIcon className="size-4 text-primary" />
                        تصاویر کالا
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                          {money.format(product.images.length)}
                        </span>
                      </h3>
                    </div>

                    {product.images.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center">
                        <ImageIcon className="mx-auto mb-2 size-7 text-muted-foreground/50" />
                        <p className="text-[11px] text-muted-foreground">
                          هنوز تصویری برای این کالا ثبت نشده است. با دکمه «افزودن تصاویر»
                          اولین تصویر را بارگذاری کنید.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                        {product.images.map((image) => (
                          <div
                            key={image.id}
                            className={`group relative aspect-square overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-50 to-blue-50/60 ${
                              image.isDefault ? "border-primary/50 ring-2 ring-primary/15" : "border-border/70"
                            }`}
                          >
                            {image.url ? (
                              <img
                                src={getApiAssetUrl(image.url)}
                                alt={image.alt || product.name || "تصویر کالا"}
                                loading="lazy"
                                className="size-full object-contain p-2"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center p-2 text-center text-[10px] text-muted-foreground">
                                تصویر در دسترس نیست
                              </div>
                            )}

                            {image.isDefault && (
                              <Badge className="absolute right-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground shadow-sm">
                                پیش‌فرض
                              </Badge>
                            )}

                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-slate-950/70 to-transparent p-1.5 pt-5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                              {!image.isDefault && (
                                <button
                                  type="button"
                                  title="پیش‌فرض کردن"
                                  aria-label="پیش‌فرض کردن تصویر"
                                  disabled={busyAction === `default-${image.id}`}
                                  onClick={() => void makeDefault(product, image.id)}
                                  className="flex size-7 items-center justify-center rounded-lg bg-white/95 text-amber-600 shadow-sm transition hover:bg-amber-400 hover:text-white disabled:opacity-50"
                                >
                                  <Star className="size-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                title="حذف تصویر"
                                aria-label="حذف تصویر"
                                disabled={busyAction === `delete-${image.id}`}
                                onClick={() => void removeImage(product, image.id)}
                                className="flex size-7 items-center justify-center rounded-lg bg-white/95 text-rose-600 shadow-sm transition hover:bg-rose-500 hover:text-white disabled:opacity-50"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}

      {!loading && result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            قبلی
          </Button>
          <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground ring-1 ring-border">
            صفحه {money.format(page)} از {money.format(result.pagination.totalPages)}
          </span>
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page >= result.pagination.totalPages}
            onClick={() =>
              setPage((current) => Math.min(result.pagination.totalPages, current + 1))
            }
          >
            بعدی
          </Button>
        </div>
      )}

      {cropFiles && cropProduct && (
        <ImageCropDialog
          files={cropFiles}
          aspectRatio={1}
          outputWidth={1200}
          title={`برش تصاویر کالا: ${cropProduct.name ?? cropProduct.code ?? cropProduct.id}`}
          onComplete={(files) => void finishProductCrop(files)}
          onCancel={() => {
            setCropFiles(null);
            setCropProduct(null);
          }}
        />
      )}
    </section>
  );
}
