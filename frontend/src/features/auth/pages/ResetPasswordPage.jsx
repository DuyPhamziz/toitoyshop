import React, { useState, useEffect } from "react";
import { Lock, KeyRound, CheckCircle, AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import authApi from "../../../api/authApi";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const emailParam = searchParams.get("email");
    const tokenParam = searchParams.get("token");
    if (emailParam) setEmail(emailParam);
    if (tokenParam) setToken(tokenParam);
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    if (!email.trim()) {
      setErrorMessage("Vui lòng nhập email.");
      return;
    }
    if (!token.trim()) {
      setErrorMessage("Vui lòng nhập mã xác thực OTP 6 số.");
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("Mật khẩu mới phải từ 6 ký tự trở lên.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Mật khẩu xác nhận không trùng khớp.");
      return;
    }

    setLoading(true);

    try {
      await authApi.resetPassword({
        email: email.trim(),
        token: token.trim(),
        newPassword: newPassword,
      });
      setSuccessMessage("Đặt lại mật khẩu thành công! Đang chuyển hướng đến trang đăng nhập...");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setErrorMessage(err?.message || "Mã xác thực không đúng hoặc đã hết hạn.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full neo-panel rounded-2xl p-8 bg-white shadow-sm border border-gray-200">
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-3">
            <Lock className="text-emerald-600" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Đặt Lại Mật Khẩu</h2>
          <p className="text-sm text-gray-600 mt-1">
            Nhập mã OTP 6 số từ email và tạo mật khẩu mới cho tài khoản.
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full rounded-lg border border-gray-300 py-2.5 px-3 text-gray-900 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mã xác thực OTP (6 số)</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="VD: 123456"
                required
                maxLength={10}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-600 tracking-widest font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                required
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-10 text-gray-900 outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu mới</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                required
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-gray-900 outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-70 mt-2"
          >
            {loading ? "Đang xử lý..." : <>Đổi Mật Khẩu <ArrowRight size={18} /></>}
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
