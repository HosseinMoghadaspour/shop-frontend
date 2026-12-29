import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth.store";
import { getMyAddresses } from "@/services/addresses.api";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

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

  const isAuthPage = location.pathname.startsWith("/auth/");

  return (
    <div className="flex min-h-screen flex-col bg-background pb-[calc(var(--mobile-nav-height)+1.75rem+env(safe-area-inset-bottom))] text-foreground md:pb-0">
      <Header />

      <main className="store-container flex-1 py-5 sm:py-7 lg:py-8">
        {isInitialized &&
          !isAuthenticated &&
          !isAuthPage &&
          location.pathname !== "/delivery-address" && (
            <div
              dir="rtl"
              className="page-enter relative mb-5 flex flex-col gap-4 overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-l from-primary/[0.07] via-card to-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="pointer-events-none absolute -left-8 -top-10 size-32 rounded-full bg-primary/10 blur-2xl" />
              <div className="relative flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/25">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-foreground">
                    خرید سریع‌تر با ورود به حساب کاربری
                  </p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    برای ثبت سفارش و مشاهده کالاهای متناسب با شهر و شعبه خود وارد
                    شوید. مشاهده محصولات بدون ورود هم امکان‌پذیر است.
                  </p>
                </div>
              </div>
              <Link
                to={"/auth/login?returnTo=" + encodeURIComponent(location.pathname + location.search)}
                className="relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90 hover:shadow-lg"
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
            className="flex flex-col items-center rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-800"
          >
            <ShieldCheck className="mb-3 size-8 text-rose-400" />
            بررسی آدرس‌های حساب کاربری با خطا مواجه شد. لطفاً صفحه را دوباره
            بارگذاری کنید.
          </div>
        ) : (
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
