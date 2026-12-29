import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Save,
  Store,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  getAdminBranchOptions,
  getAdminWarehouses,
  saveAdminBranch,
} from "@/services/branches.api";
import { getProvinces, getCitiesByProvince } from "@/services/locations.api";
import { BranchLocationPicker } from "../components/BranchLocationPicker";

const selectClass =
  "h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10 disabled:cursor-not-allowed disabled:opacity-50";

export function AdminBranchesPage() {
  const [branchId, setBranchId] = useState(0);
  const [provinceId, setProvinceId] = useState(0);
  const [cityId, setCityId] = useState(0);
  const [priceTypeId, setPriceTypeId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [active, setActive] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const options = useQuery({
    queryKey: ["admin-branch-options"],
    queryFn: getAdminBranchOptions,
  });
  const warehouses = useQuery({
    queryKey: ["admin-warehouses", branchId],
    queryFn: () => getAdminWarehouses(branchId),
    enabled: branchId > 0,
  });
  const provinces = useQuery({
    queryKey: ["provinces"],
    queryFn: getProvinces,
  });

  const branches = Array.from(
    new Map((options.data ?? []).map((item) => [item.branchId, item])).values(),
  );
  const selectedBranch = branches.find((item) => item.branchId === branchId);

  const cities = useQuery({
    queryKey: ["admin-cities", provinceId],
    queryFn: () => getCitiesByProvince(provinceId),
    enabled: provinceId > 0,
  });

  useEffect(() => {
    if (!branchId && branches.length > 0) {
      setBranchId(branches[0].branchId);
    }
  }, [branches, branchId]);

  useEffect(() => {
    if (!selectedBranch) {
      setCityId(0);
      setProvinceId(0);
      setPriceTypeId("");
      setWarehouseId("");
      setAddress("");
      setLatitude("");
      setLongitude("");
      setActive(true);
      setIsDefault(false);
      return;
    }

    setCityId(selectedBranch.cityId ?? 0);
    setProvinceId(selectedBranch.provinceId ?? 0);
    setPriceTypeId(
      selectedBranch.salePriceTypeId == null ? "" : String(selectedBranch.salePriceTypeId),
    );
    setWarehouseId(
      selectedBranch.warehouseId == null ? "" : String(selectedBranch.warehouseId),
    );
    setAddress(selectedBranch.description ?? "");
    setLatitude(selectedBranch.latitude == null ? "" : String(selectedBranch.latitude));
    setLongitude(selectedBranch.longitude == null ? "" : String(selectedBranch.longitude));
    setActive(selectedBranch.isActive ?? true);
    setIsDefault(selectedBranch.isDefault ?? false);
    setMessage("");
    setError("");
  }, [selectedBranch]);

  useEffect(() => {
    if (
      branchId > 0 &&
      warehouses.isSuccess &&
      warehouseId &&
      !warehouses.data.some((warehouse) => String(warehouse.id) === warehouseId)
    ) {
      setWarehouseId("");
    }
  }, [branchId, warehouseId, warehouses.data, warehouses.isSuccess]);

  async function save() {
    setError("");
    setMessage("");

    if (!branchId || !cityId) {
      setError("شعبه و شهر را انتخاب کنید.");
      return;
    }
    if (!warehouseId) {
      setError("برای هر شعبه باید یک انبار فعال انتخاب کنید.");
      return;
    }

    const lat = latitude.trim() ? Number(latitude) : null;
    const lng = longitude.trim() ? Number(longitude) : null;

    if ((lat === null) !== (lng === null)) {
      setError("موقعیت شعبه را به‌طور کامل انتخاب کنید.");
      return;
    }

    if (
      lat !== null &&
      lng !== null &&
      (!Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180)
    ) {
      setError("مختصات جغرافیایی معتبر نیست.");
      return;
    }

    setSaving(true);
    try {
      await saveAdminBranch(branchId, {
        cityId,
        salePriceTypeId: priceTypeId ? Number(priceTypeId) : null,
        warehouseId: Number(warehouseId),
        address,
        latitude: lat,
        longitude: lng,
        isActive: active,
        isDefault,
      });
      setMessage("تنظیمات شعبه ذخیره شد.");
      await options.refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیره تنظیمات ناموفق بود.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section dir="rtl" className="admin-page">
      <header className="admin-page-header">
        <div>
          <div className="admin-eyebrow">
            <Store className="size-5" />
            <span>تنظیمات فروشگاه</span>
          </div>
          <h1 className="admin-title">مدیریت شعب فروشگاه</h1>
          <p className="admin-description">
            اطلاعات شعبه، شهر، انبار اختصاصی، آدرس و موقعیت جغرافیایی را مدیریت کنید.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void options.refetch()}
          disabled={options.isFetching}
          className="rounded-xl"
        >
          <RefreshCw className={`me-2 size-4 ${options.isFetching ? "animate-spin" : ""}`} />
          بروزرسانی
        </Button>
      </header>

      {options.isLoading ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <Skeleton className="h-[520px] rounded-3xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-3xl" />
            <Skeleton className="h-40 rounded-3xl" />
          </div>
        </div>
      ) : options.isError ? (
        <Card className="rounded-3xl border-destructive/20 bg-destructive/5">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm font-bold text-foreground">دریافت اطلاعات شعب ناموفق بود.</p>
            <Button variant="outline" size="sm" onClick={() => void options.refetch()}>
              تلاش دوباره
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            {/* انتخاب شعبه */}
            <Card className="rounded-3xl border-border/70 shadow-card">
              <CardHeader className="pb-0">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <Building2 className="size-5" />
                  </span>
                  <div>
                    <CardTitle className="text-base font-extrabold">انتخاب شعبه</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                      شعبه‌ای را که می‌خواهید تنظیمات آن را ویرایش کنید انتخاب کنید.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="branch-select" className="text-xs font-bold">
                      شعبه
                    </Label>
                    <select
                      id="branch-select"
                      className={selectClass}
                      value={branchId || ""}
                      onChange={(event) => setBranchId(Number(event.target.value))}
                    >
                      <option value="">انتخاب شعبه</option>
                      {branches.map((item) => (
                        <option key={item.branchId} value={item.branchId}>
                          {item.branchName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="warehouse-select" className="text-xs font-bold">
                      انبار فعال شعبه
                    </Label>
                    <select
                      id="warehouse-select"
                      className={selectClass}
                      value={warehouseId}
                      onChange={(event) => setWarehouseId(event.target.value)}
                      disabled={!branchId || warehouses.isLoading || warehouses.isError}
                    >
                      <option value="">
                        {!branchId
                          ? "ابتدا شعبه را انتخاب کنید"
                          : warehouses.isLoading
                            ? "در حال دریافت انبارهای شعبه..."
                            : warehouses.data?.length
                              ? "انتخاب انبار"
                              : "برای این شعبه انبار فعالی ثبت نشده است"}
                      </option>
                      {warehouses.data?.map((warehouse) => (
                        <option key={warehouse.id} value={warehouse.id}>
                          {warehouse.name}
                        </option>
                      ))}
                    </select>
                    {warehouses.isError && (
                      <p className="text-[11px] text-rose-600">دریافت انبارهای این شعبه ناموفق بود.</p>
                    )}
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-muted/50 px-3 py-2.5 text-[11px] leading-6 text-muted-foreground">
                  <Warehouse className="mt-0.5 size-3.5 shrink-0" />
                  فقط انبارهای فعال که مقدار Branch_ID آن‌ها با شعبه انتخاب‌شده برابر است
                  نمایش داده می‌شوند.
                </p>
              </CardContent>
            </Card>

            {/* موقعیت و آدرس */}
            <Card className="rounded-3xl border-border/70 shadow-card">
              <CardHeader className="pb-0">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                    <MapPin className="size-5" />
                  </span>
                  <div>
                    <CardTitle className="text-base font-extrabold">موقعیت و نشانی شعبه</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">
                      استان، شهر، آدرس و موقعیت جغرافیایی شعبه را مشخص کنید.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5 pt-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="branch-province" className="text-xs font-bold">
                      استان
                    </Label>
                    <select
                      id="branch-province"
                      className={selectClass}
                      value={provinceId || ""}
                      onChange={(event) => {
                        setProvinceId(Number(event.target.value));
                        setCityId(0);
                      }}
                    >
                      <option value="">انتخاب استان</option>
                      {provinces.data?.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="branch-city" className="text-xs font-bold">
                      شهر
                    </Label>
                    <select
                      id="branch-city"
                      className={selectClass}
                      value={cityId || ""}
                      onChange={(event) => setCityId(Number(event.target.value))}
                      disabled={!provinceId || cities.isLoading}
                    >
                      <option value="">
                        {!provinceId
                          ? "ابتدا استان را انتخاب کنید"
                          : cities.isLoading
                            ? "در حال دریافت شهرها..."
                            : "انتخاب شهر"}
                      </option>
                      {cities.data?.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch-address" className="text-xs font-bold">
                    آدرس شعبه
                  </Label>
                  <textarea
                    id="branch-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="آدرس کامل شعبه را وارد کنید"
                    className="w-full resize-y rounded-xl border border-input bg-card px-3 py-2.5 text-sm leading-7 shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/10"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    حداکثر ۵۰۰ کاراکتر؛ آدرس در ستون RowDesc جدول Branch ذخیره می‌شود.
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-muted/20 p-3 sm:p-4">
                  <BranchLocationPicker
                    latitude={latitude.trim() ? Number(latitude) : null}
                    longitude={longitude.trim() ? Number(longitude) : null}
                    onChange={(location) => {
                      setLatitude(String(location.latitude));
                      setLongitude(String(location.longitude));
                    }}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 p-4">
                    <div>
                      <Label htmlFor="branch-active" className="cursor-pointer text-xs font-bold">
                        فعال در فروشگاه
                      </Label>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        نمایش این شعبه به مشتریان
                      </p>
                    </div>
                    <Switch id="branch-active" checked={active} onCheckedChange={setActive} />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/50 p-4">
                    <div>
                      <Label htmlFor="branch-default" className="cursor-pointer text-xs font-bold">
                        شعبه پیش‌فرض شهر
                      </Label>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        انتخاب خودکار برای سفارش‌های این شهر
                      </p>
                    </div>
                    <Switch id="branch-default" checked={isDefault} onCheckedChange={setIsDefault} />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-xs leading-6 text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {error}
                  </p>
                )}
                {message && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-700"
                  >
                    <CheckCircle2 className="size-4 shrink-0" />
                    {message}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] leading-6 text-muted-foreground">
                    تغییرات پس از ذخیره برای مشتریان شهر مربوطه اعمال می‌شود.
                  </p>
                  <Button
                    onClick={() => void save()}
                    disabled={!branchId || warehouses.isLoading || !warehouseId || saving}
                    className="h-11 rounded-2xl px-6 text-sm font-extrabold shadow-md shadow-primary/20"
                  >
                    {saving ? (
                      <Loader2 className="me-2 size-4 animate-spin" />
                    ) : (
                      <Save className="me-2 size-4" />
                    )}
                    {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ستون راهنما */}
          <aside className="space-y-4 xl:sticky xl:top-24">
            <Card className="rounded-3xl border-border/70 shadow-card">
              <CardContent className="p-5">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary">
                  <Store className="size-5" />
                </span>
                <h2 className="mt-3 text-sm font-extrabold text-foreground">شعبه انتخاب‌شده</h2>
                {selectedBranch ? (
                  <div className="mt-3 space-y-2 rounded-2xl bg-muted/40 p-3.5 text-xs">
                    <p className="font-extrabold text-foreground">{selectedBranch.branchName}</p>
                    <p className="leading-6 text-muted-foreground">
                      {selectedBranch.description || "آدرسی برای این شعبه ثبت نشده است."}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          selectedBranch.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {selectedBranch.isActive ? "فعال" : "غیرفعال"}
                      </span>
                      {selectedBranch.isDefault && (
                        <span className="rounded-full bg-primary/[0.08] px-2.5 py-1 text-[10px] font-bold text-primary">
                          پیش‌فرض شهر
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">شعبه‌ای انتخاب نشده است.</p>
                )}
              </CardContent>
            </Card>

            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/70 bg-amber-50 p-4 text-[11px] leading-6 text-amber-800">
              <Info className="mt-0.5 size-4 shrink-0" />
              برای نمایش شعبه به مشتریان، باید انبار فعال و موقعیت جغرافیایی معتبر ثبت
              شده باشد. شعبه پیش‌فرض شهر به‌صورت خودکار در انتخاب شعبه پیشنهاد می‌شود.
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
