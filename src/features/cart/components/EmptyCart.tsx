import { ArrowLeft, LayoutGrid, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function EmptyCart() {
  return (
    <div className="surface-card relative overflow-hidden rounded-[1.8rem] px-5 py-14 text-center sm:px-10 sm:py-18">
      <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-primary/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="relative mx-auto flex size-24 items-center justify-center">
        <span className="absolute inset-0 rounded-[2rem] bg-primary/[0.07]" />
        <span className="absolute -right-3 -top-2 flex size-9 items-center justify-center rounded-2xl bg-card text-primary shadow-card ring-1 ring-border">
          <Sparkles className="size-4" />
        </span>
        <ShoppingBag className="relative size-11 text-primary" strokeWidth={1.6} />
      </div>

      <h2 className="relative mt-6 text-xl font-black text-foreground sm:text-2xl">
        سبد خرید شما خالی است
      </h2>
      <p className="relative mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
        هنوز محصولی به سبد خرید اضافه نکرده‌اید. از میان ده‌ها کالای باکیفیت
        فروشگاه انتخاب کنید و از خرید خود لذت ببرید.
      </p>

      <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link to="/products">
          <Button size="lg" className="h-12 w-full min-w-[190px] rounded-2xl text-sm font-extrabold shadow-lg shadow-primary/20 sm:w-auto">
            شروع خرید
            <ArrowLeft className="ms-2 size-4" />
          </Button>
        </Link>
        <Link to="/categories">
          <Button size="lg" variant="outline" className="h-12 w-full min-w-[170px] rounded-2xl text-sm font-bold sm:w-auto">
            <LayoutGrid className="me-2 size-4" />
            مشاهده دسته‌بندی‌ها
          </Button>
        </Link>
      </div>
    </div>
  );
}
