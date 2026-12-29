import { useEffect, useState } from "react";
import { Timer } from "lucide-react";

const DAY = 24 * 60 * 60 * 1000;
const STORAGE_KEY = "amazing-offer-end";

function toPersianDigits(value: string) {
  const digits = "۰۱۲۳۴۵۶۷۸۹";
  return value.replace(/\d/g, (d) => digits[Number(d)]);
}

export function AmazingCountdown() {
  const [remaining, setRemaining] = useState(DAY);

  useEffect(() => {
    const getNextMidnight = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      return midnight.getTime();
    };

    let endTime = getNextMidnight();
    localStorage.setItem(STORAGE_KEY, String(endTime));

    const update = () => {
      const current = Date.now();
      if (current >= endTime) {
        endTime = getNextMidnight();
        localStorage.setItem(STORAGE_KEY, String(endTime));
      }
      setRemaining(Math.max(0, endTime - current));
    };

    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const format = (value: number) => toPersianDigits(String(value).padStart(2, "0"));

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-rose-200/80 bg-white/80 px-2.5 py-1.5 shadow-xs backdrop-blur">
      <span className="hidden items-center gap-1 text-[11px] font-bold text-rose-600 sm:flex">
        <Timer className="size-3.5" />
        پایان پیشنهاد
      </span>
      <div dir="ltr" className="flex items-center gap-1">
        {[
          { value: hours, label: "ساعت" },
          { value: minutes, label: "دقیقه" },
          { value: seconds, label: "ثانیه" },
        ].map((item, index) => (
          <div key={item.label} className="flex items-center gap-1">
            <div className="flex min-w-[2.1rem] flex-col items-center rounded-lg bg-gradient-to-b from-rose-500 to-rose-600 px-1.5 py-0.5 text-white shadow-sm">
              <span className="font-mono text-sm font-black leading-5 tabular-nums">
                {format(item.value)}
              </span>
              <span className="text-[8px] font-medium leading-3 text-rose-100">{item.label}</span>
            </div>
            {index !== 2 && <span className="pb-2 text-xs font-black text-rose-400">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
