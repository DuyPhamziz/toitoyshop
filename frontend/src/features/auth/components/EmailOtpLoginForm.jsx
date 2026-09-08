import React, { useState, useEffect } from "react";
import { Mail, KeyRound, ArrowRight, Loader2, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";
import { sendEmailOtp, verifyEmailOtp } from "../services/authService";
import { useApp } from "../../../app/providers/useApp";
import { useNavigate } from "react-router-dom";

export default function EmailOtpLoginForm() {
  const { login: setAuthContext } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("ENTER_EMAIL"); // ENTER_EMAIL | ENTER_OTP
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Vui lòng nhập email của bạn");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Email không đúng định dạng");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      await sendEmailOtp(cleanEmail);
      setStep("ENTER_OTP");
      setCountdown(60);
      setSuccessMsg("Mã xác nhận 6 số đã được gửi tới email của bạn (kiểm tra cả log server dev).");
    } catch (err) {
      setError(err?.message || "Không thể gửi mã xác nhận. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError("Vui lòng nhập mã OTP 6 chữ số");
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError("Mã OTP phải gồm đúng 6 chữ số");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await verifyEmailOtp(email.trim(), cleanOtp);
      const authData = res?.data || res;
      if (authData?.accessToken) {
        setAuthContext(authData.user, authData.accessToken);
        navigate("/");
      }
    } catch (err) {
      setError(err?.message || "Mã OTP không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle size={16} className="flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {step === "ENTER_EMAIL" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Địa chỉ Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                placeholder="vidu@gmail.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                autoFocus
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Nếu email chưa có tài khoản, hệ thống sẽ tự động tạo mới cho bạn.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition shadow-sm ${
              loading || !email.trim()
                ? "cursor-not-allowed bg-slate-200 text-slate-400"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Đang gửi mã...
              </>
            ) : (
              <>
                Nhận mã OTP qua Email <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Nhập mã OTP 6 số
              </label>
              <button
                type="button"
                onClick={() => { setStep("ENTER_EMAIL"); setOtp(""); setError(""); }}
                className="text-xs text-blue-600 hover:underline"
              >
                Đổi email khác
              </button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setError(""); }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-center font-mono text-xl tracking-widest text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                autoFocus
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>Gửi đến: <strong className="text-slate-700">{email}</strong></span>
              {countdown > 0 ? (
                <span className="text-slate-400">Gửi lại sau {countdown}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  <RefreshCw size={12} /> Gửi lại mã
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition shadow-sm ${
              loading || otp.length !== 6
                ? "cursor-not-allowed bg-slate-200 text-slate-400"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Đang xác thực...
              </>
            ) : (
              "Xác nhận & Đăng nhập ngay"
            )}
          </button>
        </form>
      )}
    </div>
  );
}
