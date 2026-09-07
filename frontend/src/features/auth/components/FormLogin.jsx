import React, { useState, useCallback } from "react";
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle } from "lucide-react";
import { useApp } from "../../../app/providers/useApp"; 
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import { login as loginApi } from "../services/authService";
import EmailOtpLoginForm from "./EmailOtpLoginForm";

export default function FormLogin() {
  const { login } = useApp(); // Lấy hàm login từ context
  const navigate = useNavigate();
  // --- STATE MANAGEMENT ---
  const [loginMode, setLoginMode] = useState("PASSWORD"); // PASSWORD | EMAIL_OTP
  const [formData, setFormData] = useState({ email: "", password: "", rememberMe: false });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // State bảo mật & thông báo
  const [successMessage, setSuccessMessage] = useState("");
  const [rateLimitMessage, setRateLimitMessage] = useState("");
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [accountLocked, setAccountLocked] = useState(false);

  // --- LOGIC HELPERS ---
  const sanitizeInput = (input) => DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = "Vui lòng nhập email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Email không hợp lệ";
    
    if (!formData.password) newErrors.password = "Vui lòng nhập mật khẩu";
    else if (formData.password.length < 6) newErrors.password = "Mật khẩu phải ít nhất 6 ký tự";
    
    return newErrors;
  };

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const finalValue = type === "checkbox" ? checked : sanitizeInput(value);
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }, [errors]);

  // --- SUBMIT HANDLER ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setRateLimitMessage("");

    if (accountLocked) {
      setErrors({ submit: "Tài khoản bị khóa tạm thời. Vui lòng thử lại sau." });
      return;
    }

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const lastLoginTime = localStorage.getItem("lastLoginTime");
      if (lastLoginTime && Date.now() - parseInt(lastLoginTime) < 3000) {
        setRateLimitMessage("Vui lòng chờ 3 giây trước khi thử lại");
        setLoading(false);
        return;
      }

      const payload = {
        email: formData.email,
        password: formData.password,
      };

      const response = await loginApi(payload);

      // Response comes wrapped in ApiResponse { success, message, data: { accessToken, refreshToken, user } }
      const authResponse = response?.data;

      if (!authResponse?.accessToken) {
        setErrors({ submit: "Không nhận được token đăng nhập." });
        setLoading(false);
        return;
      }

      // Extract user from response
      const userFromResponse = authResponse?.user || {};
      
      const userData = {
        id: userFromResponse.id,
        username: userFromResponse.username,
        firstName: userFromResponse.firstName,
        lastName: userFromResponse.lastName,
        email: userFromResponse.email,
        phone: userFromResponse.phone,
        role: userFromResponse.role,
        avatar: userFromResponse.avatar || "/images/avatar-placeholder.svg",
      };

      if (formData.rememberMe) {
        localStorage.setItem("rememberEmail", formData.email);
      }
      localStorage.setItem("lastLoginTime", Date.now().toString());
      localStorage.setItem("token", authResponse.accessToken);
      localStorage.setItem("refreshToken", authResponse.refreshToken);

      login(userData, authResponse.accessToken);
      setSuccessMessage("✓ Đăng nhập thành công!");
      setLoginAttempts(0);
      setLoading(false);

      setTimeout(() => {
        navigate("/");
      }, 500);
    } catch (err) {
      const message = err?.response?.data?.message || "Email hoặc mật khẩu không đúng";
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      if (newAttempts >= 5) {
        setAccountLocked(true);
        setErrors({ submit: "Tài khoản đã bị khóa do đăng nhập sai quá nhiều lần." });
      } else {
        setErrors({ submit: message });
      }
      setLoading(false);
    }
  };

  // --- RENDER ---
  return (
    <div className="space-y-5">
      {/* Mode Switch Tabs */}
      <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setLoginMode("PASSWORD")}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
            loginMode === "PASSWORD"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Mật khẩu
        </button>
        <button
          type="button"
          onClick={() => setLoginMode("EMAIL_OTP")}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
            loginMode === "EMAIL_OTP"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-900"
          }`}
        >
          Mã OTP qua Email
        </button>
      </div>

      {loginMode === "EMAIL_OTP" ? (
        <EmailOtpLoginForm />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Rate Limit Alert */}
          {rateLimitMessage && (
            <div className="flex gap-3 rounded-lg border border-yellow-100/80 bg-yellow-200/35 p-4">
              <AlertCircle size={20} className="shrink-0 text-amber-700" />
              <span className="text-sm text-[#5C4C3E]">{rateLimitMessage}</span>
            </div>
          )}
      {successMessage && (
        <div className="flex gap-3 rounded-lg border border-emerald-100/80 bg-emerald-200/35 p-4">
          <CheckCircle size={20} className="shrink-0 text-emerald-700" />
          <span className="text-sm text-[#2F251C]">{successMessage}</span>
        </div>
      )}

      {/* Email Input */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[#5C4C3E]">
          Email
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={`w-full rounded-lg border py-3 pl-12 pr-12 text-[#2F251C] outline-none transition focus:border-[#C8743A] ${
              errors.email
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
          />
        </div>
        {errors.email && (
          <p className="mt-2 text-sm text-red-700">{errors.email}</p>
        )}
      </div>

      {/* Password Input */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[#5C4C3E]">
          Mật khẩu
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className={`w-full rounded-lg border py-3 pl-12 pr-12 text-[#2F251C] outline-none transition focus:border-[#C8743A] ${
              errors.password
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3.5 text-[#87776A] hover:text-[#2F251C]"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-2 text-sm text-red-700">{errors.password}</p>
        )}
      </div>

      {/* Remember & Forgot */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="rememberMe"
            checked={formData.rememberMe}
            onChange={handleChange}
            className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
          />
          <span className="text-sm text-[#5C4C3E]">Ghi nhớ tôi</span>
        </label>
        <button
          type="button"
          onClick={() => navigate("/forgot-password")}
          className="text-sm font-semibold text-[#A75E2F] hover:underline"
        >
          Quên mật khẩu?
        </button>
      </div>

      {/* General Error */}
      {errors.submit && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200/80 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={16} /> {errors.submit}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || accountLocked}
        className="neo-btn flex w-full items-center justify-center gap-2 rounded-lg py-4 font-bold transition-all disabled:opacity-70"
      >
        {loading ? (
          "Đang xử lý..."
        ) : (
          <>
            Đăng Nhập <ArrowRight size={20} />
          </>
        )}
      </button>
      <p className="text-center text-[#5C4C3E]">
        Chưa có tài khoản?{" "}
        <button
          type="button"
          onClick={() => navigate && navigate("/register")}
          className="font-bold text-[#A75E2F] underline transition hover:text-[#2F251C]"
        >
          Đăng ký ngay
        </button>
      </p>
    </form>
      )}
    </div>
  );
}