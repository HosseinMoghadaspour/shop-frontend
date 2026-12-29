import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { label: "سبد خرید", hint: "انتخاب کالاها" },
  { label: "اطلاعات ارسال", hint: "آدرس و شعبه" },
  { label: "پرداخت", hint: "ثبت نهایی سفارش" },
];

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="مراحل خرید" className="mb-6">
      <ol className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-3 py-3 shadow-xs sm:gap-4 sm:px-5">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < current;
          const isCurrent = stepNumber === current;

          return (
            <li key={step.label} className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-black transition-colors sm:size-9",
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                    : isCurrent
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 ring-4 ring-primary/10"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {isCompleted ? <Check className="size-4" strokeWidth={3} /> : stepNumber.toLocaleString("fa-IR")}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate text-[11px] font-extrabold sm:text-xs",
                    isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 hidden truncate text-[10px] text-muted-foreground md:block">
                  {step.hint}
                </p>
              </div>
              {index < steps.length - 1 && (
                <span
                  className={cn(
                    "mx-1 hidden h-px flex-1 rounded-full sm:block",
                    isCompleted ? "bg-emerald-300" : "bg-border",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
