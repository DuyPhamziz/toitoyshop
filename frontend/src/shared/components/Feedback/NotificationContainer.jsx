import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { notificationService } from "../../../services/notificationService";

const ICON_BY_TYPE = {
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info,
};

const STYLE_BY_TYPE = {
  success: "border-emerald-500/60 bg-emerald-950/90 text-emerald-100",
  error:   "border-rose-500/60 bg-rose-950/90 text-rose-100",
  warning: "border-amber-500/60 bg-amber-950/90 text-amber-100",
  info:    "border-sky-500/60 bg-sky-950/90 text-sky-100",
};

const PROGRESS_BY_TYPE = {
  success: "bg-emerald-500",
  error:   "bg-rose-500",
  warning: "bg-amber-500",
  info:    "bg-sky-500",
};

function Toast({ toast, onDismiss }) {
  const [isExiting, setIsExiting] = useState(false);
  const [swipeX, setSwipeX] = useState(0);
  const startX = useRef(0);
  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const duration = toast.duration ?? 4000;
  const type = (toast.type || "info").toLowerCase();

  const triggerExit = useCallback(() => {
    setIsExiting(true);
    setTimeout(onDismiss, 350);
  }, [onDismiss]);

  const startTimer = useCallback(() => {
    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 1 - elapsed / duration);
      if (progressRef.current) {
        progressRef.current.style.width = `${remaining * 100}%`;
      }
      if (remaining <= 0) {
        clearInterval(timerRef.current);
        triggerExit();
      }
    }, 50);
  }, [duration, triggerExit]);

  const pauseTimer = useCallback(() => {
    clearInterval(timerRef.current);
    if (progressRef.current) {
      // freeze progress bar width
    }
  }, []);

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [startTimer]);

  // Swipe gesture
  const handleTouchStart = (e) => {
    pauseTimer();
    startX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    const diff = e.touches[0].clientX - startX.current;
    if (diff < 0) setSwipeX(Math.max(diff, -120));
  };

  const handleTouchEnd = () => {
    if (swipeX < -60) {
      triggerExit();
    } else {
      setSwipeX(0);
      startTimer();
    }
  };

  const Icon = ICON_BY_TYPE[type] || Info;
  const typeStyle = STYLE_BY_TYPE[type] || STYLE_BY_TYPE.info;
  const progressStyle = PROGRESS_BY_TYPE[type] || PROGRESS_BY_TYPE.info;

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`
        pointer-events-auto relative flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-2xl
        transition-all duration-300 ease-out
        ${isExiting ? "translate-x-full opacity-0" : "translate-x-0 opacity-100"}
        ${typeStyle}
      `}
      style={{ transform: `translateX(calc(0px + ${swipeX}px))` }}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl bg-white/10">
        <div ref={progressRef} className={`h-full rounded-b-2xl transition-none ${progressStyle}`} style={{ width: "100%" }} />
      </div>

      {/* Icon */}
      <div className="mt-0.5 flex-shrink-0">
        <Icon size={20} />
      </div>

      {/* Message */}
      <p className="flex-1 text-sm font-medium leading-relaxed text-white pr-2">
        {toast.message || "Thông báo"}
      </p>

      {/* Dismiss */}
      <button
        onClick={triggerExit}
        className="flex-shrink-0 rounded-lg border border-white/20 p-1.5 transition hover:bg-white/15 active:scale-90"
        aria-label="Đóng thông báo"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default function NotificationContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const unsubscribe = notificationService.subscribe((toast) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-4), { id, duration: toast.duration, type: toast.type, message: toast.message }]);
    });
    return unsubscribe;
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <>
      {/* ── Desktop: top-right ── */}
      <div className="pointer-events-none fixed right-4 top-4 z-[70] hidden w-[min(92vw,400px)] flex-col gap-2 md:flex">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>

      {/* ── Mobile: bottom-center ── */}
      <div className="pointer-events-none fixed bottom-20 left-4 right-4 z-[70] flex flex-col gap-2 md:hidden">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
        ))}
      </div>
    </>
  );
}
