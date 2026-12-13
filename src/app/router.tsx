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
import { ArrowRight, SearchX } from "lucide-react";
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
function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-blue-950/5 bg-white px-6 py-12 text-center shadow-xl shadow-blue-950/5 sm:px-12">
        <span className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-primary/8 text-primary">
          <SearchX className="size-10" />
        </span>
        <p className="mt-6 text-sm font-semibold text-primary">صفحه پیدا نشد</p>
        <h1 className="mt-2 text-2xl font-extrabold">
          این‌جا چیزی برای دیدن نیست!
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          آدرسی که وارد کرده‌اید در دسترس نیست یا جابه‌جا شده است.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          برگشت به صفحه اصلی <ArrowRight className="mr-2 size-4" />
        </Link>
      </div>
    </section>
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
