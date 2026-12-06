import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { MapPin, Save, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LocationSelector from "@/features/checkout/components/LocationSelector";
import LocationPicker from "@/features/addresses/components/LocationPicker";
import { createMyAddress } from "@/services/addresses.api";
import { setSelectedAddressId, setSelectedBranchId } from "@/lib/store-branch";

export function DeliveryAddressPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const [form, setForm] = useState({
    deliverToName: "",
    deliverToMobileNumber: "",
    deliverToPhoneNumber: "",
    Adrs: "",
    PostalCode: "",
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleLocate() {
    if (!navigator.geolocation) {
      setError("مرورگر شما از مکان‌یابی پشتیبانی نمی‌کند.");
      return;
    }

    setError("");
    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationLoading(false);
      },
      () => {
        setError("دریافت موقعیت انجام نشد. دسترسی مکان‌یابی مرورگر را بررسی کنید یا محل را روی نقشه انتخاب کنید.");
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !cityId ||
      !form.deliverToName.trim() ||
      !form.deliverToMobileNumber.trim() ||
      !form.Adrs.trim()
    ) {
      setError("لطفاً شهر، نام تحویل‌گیرنده، شماره موبایل و نشانی را تکمیل کنید.");
      return;
    }

    if (!form.PostalCode.trim()) {
      setError("کد پستی را وارد کنید.");
      return;
    }

    setBusy(true);

    try {
      const id = await createMyAddress({
        cityId,
        deliverToName: form.deliverToName.trim(),
        deliverToMobileNumber: form.deliverToMobileNumber.trim(),
        deliverToPhoneNumber: form.deliverToPhoneNumber.trim() || undefined,
        Adrs: form.Adrs.trim(),
        PostalCode: form.PostalCode.trim(),
        latitude,
        longitude,
      });

      setSelectedAddressId(id);
      setSelectedBranchId(null);

      await queryClient.invalidateQueries({ queryKey: ["addresses"] });
      await queryClient.invalidateQueries({ queryKey: ["store-branches"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      await queryClient.invalidateQueries({ queryKey: ["product"] });

      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت آدرس انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section dir="rtl" className="mx-auto w-full max-w-5xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">
      <div className="mb-6 flex items-start gap-3 sm:mb-8">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
          <MapPin className="size-6" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-blue-700">آدینامارکت / اطلاعات ارسال</p>
          <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            آدرس تحویل را ثبت کنید
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">
            شهر و مشخصات گیرنده را وارد کنید و محل دقیق تحویل را روی نقشه مشخص کنید تا شعب فعال و مناسب محدوده شما نمایش داده شوند.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <Card className="overflow-hidden rounded-3xl border-slate-200/80 shadow-[0_16px_48px_rgba(20,32,68,0.06)]">
          <CardHeader className="border-b border-blue-100 bg-gradient-to-l from-blue-50 via-white to-white px-5 py-5 sm:px-7">
            <CardTitle className="flex items-center gap-2 text-base font-extrabold sm:text-lg">
              <ShieldCheck className="size-5 text-blue-700" />
              اطلاعات گیرنده و نشانی
            </CardTitle>
            <p className="text-xs leading-6 text-muted-foreground">
              اطلاعات لازم برای تحویل صحیح سفارش را وارد کنید.
            </p>
          </CardHeader>

          <CardContent className="space-y-6 p-4 sm:p-7">
            <LocationSelector
              provinceId={provinceId}
              cityId={cityId}
              onProvinceChange={(id) => {
                setProvinceId(id);
                setCityId(null);
                setLatitude(null);
                setLongitude(null);
              }}
              onCityChange={(id) => {
                setCityId(id);
                setLatitude(null);
                setLongitude(null);
              }}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="deliverToName">نام تحویل‌گیرنده</Label>
                <Input id="deliverToName" value={form.deliverToName}
                  onChange={(event) => update("deliverToName", event.target.value)}
                  placeholder="نام و نام خانوادگی" className="h-11 rounded-xl" autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliverToMobileNumber">شماره موبایل</Label>
                <Input id="deliverToMobileNumber" dir="ltr" inputMode="tel"
                  value={form.deliverToMobileNumber}
                  onChange={(event) => update("deliverToMobileNumber", event.target.value)}
                  placeholder="0912..." className="h-11 rounded-xl text-left" autoComplete="tel" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliverToPhoneNumber">تلفن ثابت (اختیاری)</Label>
                <Input id="deliverToPhoneNumber" dir="ltr" inputMode="tel"
                  value={form.deliverToPhoneNumber}
                  onChange={(event) => update("deliverToPhoneNumber", event.target.value)}
                  placeholder="021..." className="h-11 rounded-xl text-left" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="PostalCode">کد پستی</Label>
                <Input id="PostalCode" dir="ltr" inputMode="numeric"
                  value={form.PostalCode}
                  onChange={(event) => update("PostalCode", event.target.value)}
                  placeholder="کد پستی ۱۰ رقمی" className="h-11 rounded-xl text-left" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">نشانی کامل</Label>
              <textarea id="address" value={form.Adrs}
                onChange={(event) => update("Adrs", event.target.value)}
                rows={4} placeholder="نام خیابان، کوچه، پلاک، واحد و سایر جزئیات..."
                className="flex min-h-28 w-full resize-y rounded-xl border border-input bg-background px-3 py-3 text-sm leading-7 outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-3xl border-slate-200/80 shadow-[0_16px_48px_rgba(20,32,68,0.06)]">
          <CardContent className="p-4 sm:p-6">
            <LocationPicker latitude={latitude} longitude={longitude}
              onChange={(lat, lng) => { setLatitude(lat); setLongitude(lng); }}
              loading={locationLoading} onLocate={handleLocate} />
          </CardContent>
        </Card>

        {error && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-slate-500">
            موقعیت روی نقشه اختیاری است؛ اما برای تشخیص نزدیک‌ترین شعبه پیشنهاد می‌شود.
          </p>
          <Button type="submit" disabled={busy}
            className="h-12 w-full rounded-xl px-7 text-sm font-bold shadow-lg shadow-blue-700/15 sm:w-auto">
            <Save className="ml-2 size-4" />
            {busy ? "در حال ثبت آدرس..." : "ثبت آدرس و ادامه"}
          </Button>
        </div>
      </form>
    </section>
  );
}
