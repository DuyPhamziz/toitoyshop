import React, { useState } from "react";
import { Mail, ArrowRight, CheckCircle, AlertCircle, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import authApi from "../../../api/authApi";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage("Vui lòng nhập email hợp lệ.");
      return;
    }

    setLoading(true);

    try {
      await authApi.forgotPassword(email);
      setSuccessMessage("Mã xác thực/Hướng dẫn đã được gửi tới email của bạn. Vui lòng kiểm tra hộp thư!");
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 2000);
    } catch (err) {
      setErrorMessage(err?.message || "Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full neo-panel rounded-2xl p-8 bg-white shadow-sm border border-gray-200">
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
            <KeyRound className="text-blue-600" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Quên Mật Khẩu?</h2>
          <p className="text-sm text-gray-600 mt-1">
            Nhập địa chỉ email đăng ký tài khoản của bạn để nhận mã xác thực đặt lại mật khẩu.
          </p>
        </div>

        {successMessage && (
          <div className="mb-4 flex items-start gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-sm">
            <CheckCircle className="shrink-0 text-emerald-600 mt-0.5" size={18} />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
            <AlertCircle className="shrink-0 text-red-600 mt-0.5" size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-gray-900 outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-70"
          >
            {loading ? "Đang gửi..." : <>Gửi Mã Xác Thực <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate("/login")}
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition"
          >
            &larr; Quay lại trang Đăng Nhập
          </button>
        </div>
      </div>
    </div>
  );
}
