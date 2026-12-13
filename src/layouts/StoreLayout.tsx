import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth.store";
import { getMyAddresses } from "@/services/addresses.api";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, ArrowLeft } from "lucide-react";

export function StoreLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isInitialized) return;
    void queryClient.invalidateQueries({ queryKey: ["products"] });
    void queryClient.invalidateQueries({ queryKey: ["product"] });
  }, [isInitialized, isAuthenticated, queryClient]);

  const addressesQuery = useQuery({
    queryKey: ["addresses"],
    queryFn: getMyAddresses,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!isAuthenticated || !addressesQuery.isSuccess) return;

    // Only checkout needs a delivery address. Browsing the storefront, profile
    // and order history must not be blocked for users without an address.
    if (
      addressesQuery.data.length === 0 &&
      location.pathname.startsWith("/checkout") &&
      location.pathname !== "/delivery-address"
    ) {
      navigate("/delivery-address", { replace: true });
    }
  }, [
    isAuthenticated,
    addressesQuery.isSuccess,
    addressesQuery.data,
    location.pathname,
    navigate,
  ]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background pb-[calc(var(--mobile-nav-height)+1rem+env(safe-area-inset-bottom))] text-foreground md:pb-0">
      <Header />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-5 sm:px-5 sm:py-7 lg:px-8 lg:py-9">
        {isInitialized && !isAuthenticated && !location.pathname.startsWith("/auth/") && (
          <div dir="rtl" className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-amber-900">برای خرید، شهر و شعبه خود را مشخص کنید</p>
                <p className="mt-1 text-xs leading-6 text-amber-800">
                  برای ثبت سفارش و مشاهده کالاهای متناسب با شهر و شعبه خود، ابتدا وارد حساب کاربری شوید. مشاهده محصولات عمومی فروشگاه بدون ورود امکان‌پذیر است.
                </p>
              </div>
            </div>
            <Link
              to={"/auth/login?returnTo=" + encodeURIComponent(location.pathname + location.search)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white transition hover:bg-amber-700"
            >
              ورود به حساب کاربری
              <ArrowLeft className="size-4" />
            </Link>
          </div>
        )}
        {isAuthenticated &&
        location.pathname.startsWith("/checkout") &&
        location.pathname !== "/delivery-address" &&
        addressesQuery.isLoading ? (
          <div
            dir="rtl"
            className="space-y-5 py-4"
            role="status"
            aria-label="در حال بارگذاری اطلاعات حساب"
          >
            <Skeleton className="h-12 w-2/3 rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-3xl" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-36 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : isAuthenticated &&
          location.pathname.startsWith("/checkout") &&
          location.pathname !== "/delivery-address" &&
          addressesQuery.isError ? (
          <div
            dir="rtl"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-800"
          >
            بررسی آدرس‌های حساب کاربری با خطا مواجه شد. لطفاً صفحه را دوباره
            بارگذاری کنید.
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
    </div>
  );
}
