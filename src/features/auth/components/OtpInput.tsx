import { useRef } from "react";
import { normalizeDigits } from "@/lib/digits";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  invalid?: boolean;
  ariaLabel?: string;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  autoFocus = false,
  invalid = false,
  ariaLabel = "کد تأیید",
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  function setDigit(index: number, digit: string) {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, length));
  }

  function focusInput(index: number) {
    const input = inputsRef.current[Math.max(0, Math.min(length - 1, index))];
    input?.focus();
    input?.select();
  }

  return (
    <div dir="ltr" className="flex items-center justify-center gap-2 sm:gap-2.5" role="group" aria-label={ariaLabel}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          maxLength={1}
          disabled={disabled}
          aria-label={`رقم ${index + 1} از ${length}`}
          aria-invalid={invalid || undefined}
          value={digit}
          onChange={(event) => {
            const clean = normalizeDigits(event.target.value).replace(/\D/g, "");
            if (!clean) {
              setDigit(index, "");
              return;
            }
            // اگر کاربر چند رقم را با هم وارد کرد، بین خانه‌ها پخش می‌شود.
            if (clean.length > 1) {
              const merged = (digits.slice(0, index).join("") + clean)
                .slice(0, length)
                .padEnd(length, " ")
                .split("")
                .map((char) => (char === " " ? "" : char));
              onChange(merged.join("").trimEnd());
              focusInput(Math.min(length - 1, index + clean.length));
              return;
            }
            setDigit(index, clean);
            if (index < length - 1) focusInput(index + 1);
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace") {
              if (digits[index]) {
                setDigit(index, "");
              } else if (index > 0) {
                const next = digits.slice();
                next[index - 1] = "";
                onChange(next.join(""));
                focusInput(index - 1);
              }
              event.preventDefault();
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              focusInput(index - 1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              focusInput(index + 1);
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = normalizeDigits(event.clipboardData.getData("text"))
              .replace(/\D/g, "")
              .slice(0, length);
            if (!pasted) return;
            onChange(pasted);
            focusInput(Math.min(length - 1, pasted.length));
          }}
          onFocus={(event) => event.currentTarget.select()}
          className={`size-12 rounded-2xl border-2 bg-background text-center text-xl font-black text-foreground shadow-xs transition-all outline-none sm:size-13 sm:text-2xl ${
            digit
              ? "border-primary/50 bg-primary/[0.04]"
              : "border-border"
          } ${
            invalid
              ? "border-destructive/60"
              : "focus:border-primary focus:ring-4 focus:ring-primary/10"
          } disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
