import React, { useState, useEffect } from "react";
import { Zap, Clock } from "lucide-react";

export default function FlashSaleTimer({ endTime, title = "FLASH SALE BÙM NỔ" }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Target time defaults to end of current day if not specified
    const target = endTime ? new Date(endTime).getTime() : new Date().setHours(23, 59, 59, 999);

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  const pad = (num) => String(num).padStart(2, "0");

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 p-4 md:p-6 text-white shadow-lg">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md animate-pulse">
          <Zap className="h-7 w-7 text-amber-300 fill-amber-300" />
        </div>
        <div>
          <h2 className="text-xl md:text-2xl font-black tracking-wider uppercase flex items-center gap-2">
            {title}
          </h2>
          <p className="text-xs md:text-sm text-red-100 font-medium">
            Giảm giá cực sốc - Số lượng có hạn!
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Clock className="h-5 w-5 text-red-100" />
        <span className="text-xs uppercase tracking-wider font-semibold text-red-100">Kết thúc sau:</span>
        <div className="flex items-center gap-1.5 font-mono text-base md:text-lg font-bold">
          <span className="rounded-lg bg-black/40 px-2.5 py-1 backdrop-blur-sm border border-white/20">
            {pad(timeLeft.hours)}
          </span>
          <span className="text-amber-300">:</span>
          <span className="rounded-lg bg-black/40 px-2.5 py-1 backdrop-blur-sm border border-white/20">
            {pad(timeLeft.minutes)}
          </span>
          <span className="text-amber-300">:</span>
          <span className="rounded-lg bg-black/40 px-2.5 py-1 backdrop-blur-sm border border-white/20 text-amber-300">
            {pad(timeLeft.seconds)}
          </span>
        </div>
      </div>
    </div>
  );
}
