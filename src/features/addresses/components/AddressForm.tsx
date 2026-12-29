import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Save, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LocationSelector from "@/features/checkout/components/LocationSelector";
import LocationPicker from "@/features/addresses/components/LocationPicker";
import { createMyAddress } from "@/services/addresses.api";
import { setSelectedAddressId, setSelectedBranchId } from "@/lib/store-branch";

interface AddressFormProps {
  onSuccess?: (id: number) => void;
  submitLabel?: string;
  busyLabel?: string;
  footerNote?: string;
  idPrefix?: string;
}

export function AddressForm({
  onSuccess,
  submitLabel = "ثبت آدرس",
  busyLabel = "در حال ثبت آدرس...",
  footerNote = "موقعیت روی نقشه اختیاری است؛ اما برای تشخیص نزدیک‌ترین شعبه پیشنهاد می‌شود.",
  idPrefix = "address",
}: AddressFormProps) {
  const queryClient = useQueryClient();

  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressLookupError, setAddressLookupError] = useState("");
  const reverseRequestRef = useRef(0);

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
        setError(
          "دریافت موقعیت انجام نشد. دسترسی مکان‌یابی مرورگر را بررسی کنید یا محل را روی نقشه انتخاب کنید.",
        );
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
      setError(
        "لطفاً شهر، نام تحویل‌گیرنده، شماره موبایل و نشانی را تکمیل کنید.",
      );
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

      onSuccess?.(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ثبت آدرس انجام نشد.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (latitude === null || longitude === null) {
      setAddressLoading(false);
      return;
    }

    const requestId = ++reverseRequestRef.current;
    const controller = new AbortController();

    setAddressLoading(true);
    setAddressLookupError("");

    // کمی صبر می‌کنیم تا جابه‌جایی نشانگر روی نقشه تمام شود.
    const timeoutId = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          format: "jsonv2",
          lat: String(latitude),
          lon: String(longitude),
          "accept-language": "fa",
          addressdetails: "1",
          zoom: "18",
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?${params}`,
          {
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
            referrerPolicy: "strict-origin-when-cross-origin",
          },
        );

        if (!response.ok) {
          throw new Error("دریافت نشانی از نقشه انجام نشد.");
        }

        const result: {
          display_name?: string;
          error?: string;
        } = await response.json();

        if (requestId !== reverseRequestRef.current) return;

        if (!result.display_name) {
          throw new Error("برای این نقطه نشانی مناسبی پیدا نشد.");
        }

        // قرار دادن آدرس استخراج‌شده در فرم
        setForm((current) => ({
          ...current,
          Adrs: result.display_name!,
        }));
      } catch (err) {
        if (controller.signal.aborted) return;

        if (requestId === reverseRequestRef.current) {
          setAddressLookupError(
            err instanceof Error ? err.message : "خطا در دریافت نشانی از نقشه",
          );
        }
      } finally {
        if (requestId === reverseRequestRef.current) {
          setAddressLoading(false);
        }
      }
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [latitude, longitude]);

  return (
    <form onSubmit={submit} className="space-y-5">
      <Card className="overflow-hidden rounded-3xl border-border/70 shadow-card">
        <CardHeader className="border-b border-border/70 bg-gradient-to-l from-primary/[0.05] via-card to-card px-5 py-5 sm:px-7">
          <CardTitle className="flex items-center gap-2.5 text-base font-extrabold sm:text-lg">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/[0.08] text-primary">
              <ShieldCheck className="size-5" />
            </span>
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
              <Label htmlFor={`${idPrefix}-deliverToName`}>
                نام تحویل‌گیرنده
              </Label>
              <Input
                id={`${idPrefix}-deliverToName`}
                value={form.deliverToName}
                onChange={(event) =>
                  update("deliverToName", event.target.value)
                }
                placeholder="نام و نام خانوادگی"
                className="h-11 rounded-xl"
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-deliverToMobileNumber`}>
                شماره موبایل
              </Label>
              <Input
                id={`${idPrefix}-deliverToMobileNumber`}
                dir="ltr"
                inputMode="tel"
                value={form.deliverToMobileNumber}
                onChange={(event) =>
                  update("deliverToMobileNumber", event.target.value)
                }
                placeholder="0912..."
                className="h-11 rounded-xl text-left"
                autoComplete="tel"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-deliverToPhoneNumber`}>
                تلفن ثابت (اختیاری)
              </Label>
              <Input
                id={`${idPrefix}-deliverToPhoneNumber`}
                dir="ltr"
                inputMode="tel"
                value={form.deliverToPhoneNumber}
                onChange={(event) =>
                  update("deliverToPhoneNumber", event.target.value)
                }
                placeholder="021..."
                className="h-11 rounded-xl text-left"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${idPrefix}-PostalCode`}>کد پستی</Label>
              <Input
                id={`${idPrefix}-PostalCode`}
                dir="ltr"
                inputMode="numeric"
                value={form.PostalCode}
                onChange={(event) =>
                  update("PostalCode", event.target.value)
                }
                placeholder="کد پستی ۱۰ رقمی"
                className="h-11 rounded-xl text-left"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${idPrefix}-Adrs`}>نشانی کامل</Label>

            <textarea
              id={`${idPrefix}-Adrs`}
              value={form.Adrs}
              onChange={(event) => {
                // جلوگیری از جایگزینی متن دستی با پاسخ قبلی نقشه
                reverseRequestRef.current += 1;

                setAddressLoading(false);
                setAddressLookupError("");

                update("Adrs", event.target.value);
              }}
              rows={4}
              placeholder="نام خیابان، کوچه، پلاک، واحد و سایر جزئیات..."
              className="flex min-h-28 w-full resize-y rounded-xl border border-input bg-background px-3 py-3 text-sm leading-7 outline-none transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
            />

            {addressLoading && (
              <p className="text-xs text-blue-600">
                در حال دریافت آدرس از نقشه...
              </p>
            )}

            {addressLookupError && (
              <p className="text-xs text-rose-600">{addressLookupError}</p>
            )}

            <p className="text-xs text-muted-foreground">
              آدرس استخراج‌شده را بررسی کنید و در صورت نیاز پلاک و واحد را
              اصلاح کنید.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden rounded-3xl border-border/70 shadow-card">
        <CardContent className="p-4 sm:p-6">
          <LocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng) => {
              setLatitude(lat);
              setLongitude(lng);
            }}
            loading={locationLoading}
            onLocate={handleLocate}
          />
        </CardContent>
      </Card>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-700"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-6 text-muted-foreground">{footerNote}</p>
        <Button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-2xl px-7 text-sm font-extrabold shadow-lg shadow-primary/20 sm:w-auto"
        >
          <Save className="ml-2 size-4" />
          {busy ? busyLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
