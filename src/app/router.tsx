import { createBrowserRouter } from "react-router-dom";
import { StoreLayout } from "@/layouts/StoreLayout";
import { ProductsPage } from "@/features/products/pages/ProductsPage";
import { CategoriesPage } from "@/features/categories/pages/CategoriesPage";
import { ProductDetailsPage } from "@/features/products/pages/ProductDetailsPage";
import { CartPage } from "@/features/cart/pages/CartPage";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { VerifyPage } from "@/features/auth/pages/VerifyPage";
import { CheckoutPage } from "@/features/checkout/pages/CheckoutPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { OrderSuccessPage } from "@/features/checkout/pages/OrderSuccessPage";
import { OrdersPage } from "@/features/orders/pages/OrdersPage";
import { OrderDetailsPage } from "@/features/orders/pages/OrderDetailsPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import { HomePage } from "@/features/products/pages/HomePage";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, Home, SearchX } from "lucide-react";
import { AdminRoute } from "./AdminRoute";
import { AdminLoginPage } from "@/features/auth/pages/admin/AdminLoginPage";
import { AdminProductsPage } from "@/features/admin/pages/AdminProductsPage";
import { AdminCategoriesPage } from "@/features/admin/pages/AdminCategoryPage";
import { AdminVerifyPage } from "@/features/auth/pages/admin/AdminVerifyPage";
import { AdminLayout } from "@/features/admin/layouts/AdminLayout";
import { AdminDashboardPage } from "@/features/admin/pages/AdminDashboardPage";
import { AdminSlidersPage } from "@/features/admin/pages/AdminSlidersPage";
import { AdminFooterPage } from "@/features/admin/pages/AdminFooterPage";
import { AdminPaymentReceiptsPage } from "@/features/admin/pages/AdminPaymentReceiptsPage";
import { AdminPaymentMethodsPage } from "@/features/admin/pages/AdminPaymentMethodsPage";
import { AdminBankAccountsPage } from "@/features/admin/pages/AdminBankAccountsPage";
import { AdminBranchesPage } from "@/features/admin/pages/AdminBranchesPage";
import { AdminOrdersPage } from "@/features/admin/pages/AdminOrdersPage";
import { AdminOrderRequestsPage } from "@/features/admin/pages/AdminOrderRequestsPage";
import { DeliveryAddressPage } from "@/features/addresses/pages/DeliveryAddressPage";
import ContactUs from "@/features/about-us/contact-us";
import { InfoPage } from "@/features/about-us/InfoPage";
function NotFoundPage() {
  return (
    <main
      dir="rtl"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12"
    >
      <div className="pointer-events-none absolute -right-36 -top-32 size-[420px] rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 size-[420px] rounded-full bg-sky-300/20 blur-3xl" />
      <div className="grid-pattern pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

      <section className="relative w-full max-w-xl">
        <div className="surface-card overflow-hidden rounded-[2rem] px-6 py-10 text-center shadow-float sm:px-12 sm:py-12">
          <Link to="/" className="mx-auto mb-6 flex w-fit items-center gap-2.5">
            <img src="/adinaLogo.png" alt="آدینامارکت" className="size-11 object-contain" />
            <span className="text-base font-black text-foreground">
              آدینا<span className="text-primary">مارکت</span>
            </span>
          </Link>

          <p className="brand-text-gradient text-6xl font-black leading-none tracking-tight sm:text-7xl">
            ۴۰۴
          </p>
          <span className="mx-auto mt-5 flex size-16 items-center justify-center rounded-3xl bg-primary/[0.07] text-primary">
            <SearchX className="size-8" />
          </span>
          <h1 className="mt-4 text-xl font-black text-foreground sm:text-2xl">
            این‌جا چیزی برای دیدن نیست!
          </h1>
          <p className="mx-auto mt-2.5 max-w-sm text-sm leading-7 text-muted-foreground">
            آدرسی که وارد کرده‌اید در دسترس نیست یا جابه‌جا شده است. از مسیرهای زیر
            ادامه دهید.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90"
            >
              <Home className="size-4" />
              بازگشت به صفحه اصلی
            </Link>
            <Link
              to="/products"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 text-sm font-bold text-foreground transition hover:border-primary/30 hover:text-primary"
            >
              مشاهده محصولات
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border/70 pt-5 text-xs font-semibold text-muted-foreground">
            <Link to="/categories" className="transition hover:text-primary">دسته‌بندی‌ها</Link>
            <span className="size-1 rounded-full bg-border" />
            <Link to="/orders" className="transition hover:text-primary">پیگیری سفارش</Link>
            <span className="size-1 rounded-full bg-border" />
            <Link to="/contact" className="transition hover:text-primary">تماس با ما</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/products", element: <ProductsPage /> },
      { path: "/categories", element: <CategoriesPage /> },
      { path: "/products/:id", element: <ProductDetailsPage /> },
      { path: "/auth/login", element: <LoginPage /> },
      { path: "/auth/verify", element: <VerifyPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/cart", element: <CartPage /> },
          { path: "/delivery-address", element: <DeliveryAddressPage /> },
          { path: "/checkout", element: <CheckoutPage /> },
          { path: "/checkout/success", element: <OrderSuccessPage /> },
          { path: "/orders", element: <OrdersPage /> },
          { path: "/orders/:id", element: <OrderDetailsPage /> },
          { path: "/profile", element: <ProfilePage /> },
        ],
      },
      { path: "/contact", element: <ContactUs /> },
      { path: "/contact-us", element: <Navigate to="/contact" replace /> },
      { path: "/about-us", element: <InfoPage kind="about" /> },
      { path: "/faq", element: <InfoPage kind="faq" /> },
      { path: "/articles", element: <InfoPage kind="articles" /> },
    ],
  },
  { path: "/admin/login", element: <AdminLoginPage /> },
  { path: "/admin/verify", element: <AdminVerifyPage /> },
  {
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: "/admin", element: <AdminDashboardPage /> },
          { path: "/admin/products", element: <AdminProductsPage /> },
          { path: "/admin/orders", element: <AdminOrdersPage /> },
          {
            path: "/admin/order-requests",
            element: <AdminOrderRequestsPage />,
          },
          { path: "/admin/categories", element: <AdminCategoriesPage /> },
          { path: "/admin/sliders", element: <AdminSlidersPage /> },
          { path: "/admin/footer", element: <AdminFooterPage /> },
          {
            path: "/admin/payment-receipts",
            element: <AdminPaymentReceiptsPage />,
          },
          {
            path: "/admin/payment-methods",
            element: <AdminPaymentMethodsPage />,
          },
          { path: "/admin/bank-accounts", element: <AdminBankAccountsPage /> },
          { path: "/admin/branches", element: <AdminBranchesPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
