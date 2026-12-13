import { OrdersList } from "@/features/orders/components/OrdersList";

export function OrdersPage() {
  return (
    <section className="store-container py-8 sm:py-12">
      <div className="mb-6">
        <span className="text-xs font-bold text-primary">حساب من</span>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">سفارش‌های من</h1>
      </div>

      <OrdersList />
    </section>
  );
}
