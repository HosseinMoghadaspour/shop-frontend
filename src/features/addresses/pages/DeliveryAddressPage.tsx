import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";

import { AddressForm } from "@/features/addresses/components/AddressForm";
import { CheckoutSteps } from "@/components/layout/CheckoutSteps";

export function DeliveryAddressPage() {
  const navigate = useNavigate();

  return (
    <section dir="rtl" className="mx-auto w-full max-w-5xl">
      <div className="mb-5 flex items-start gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="بازگشت"
          className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground shadow-xs transition hover:border-primary/30 hover:text-primary"
        >
          <ArrowRight className="size-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
            <MapPin className="size-3.5" />
            آدینامارکت / اطلاعات ارسال
          </p>
          <h1 className="mt-1.5 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
            آدرس تحویل را ثبت کنید
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
            شهر و مشخصات گیرنده را وارد کنید و محل دقیق تحویل را روی نقشه مشخص کنید
            تا شعب فعال و مناسب محدوده شما نمایش داده شوند.
          </p>
        </div>
      </div>

      <CheckoutSteps current={2} />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-primary/10 bg-primary/[0.04] p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
        <p className="text-xs leading-6 text-muted-foreground">
          اطلاعات آدرس فقط برای ارسال سفارش استفاده می‌شود و در حساب کاربری شما ذخیره
          خواهد شد.{" "}
          <Link to="/profile" className="font-bold text-primary hover:underline">
            مدیریت آدرس‌ها
          </Link>
        </p>
      </div>

      <AddressForm
        idPrefix="delivery-address"
        onSuccess={() => navigate("/checkout")}
        submitLabel="ثبت آدرس و ادامه"
        busyLabel="در حال ثبت آدرس..."
      />
    </section>
  );
}
