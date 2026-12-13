import { useNavigate } from "react-router-dom";
import { MapPin } from "lucide-react";

import { AddressForm } from "@/features/addresses/components/AddressForm";

export function DeliveryAddressPage() {
  const navigate = useNavigate();

  return (
    <section
      dir="rtl"
      className="mx-auto w-full max-w-5xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8"
    >
      <div className="mb-6 flex items-start gap-3 sm:mb-8">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
          <MapPin className="size-6" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-blue-700">
            آدینامارکت / اطلاعات ارسال
          </p>
          <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
            آدرس تحویل را ثبت کنید
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">
            شهر و مشخصات گیرنده را وارد کنید و محل دقیق تحویل را روی نقشه مشخص
            کنید تا شعب فعال و مناسب محدوده شما نمایش داده شوند.
          </p>
        </div>
      </div>

      <AddressForm
        idPrefix="delivery-address"
        onSuccess={() => navigate("/")}
        submitLabel="ثبت آدرس و ادامه"
        busyLabel="در حال ثبت آدرس..."
      />
    </section>
  );
}
