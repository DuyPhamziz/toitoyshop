import { useState, useCallback } from "react";
import { CheckCircle, ArrowRight, AlertCircle } from "lucide-react";
import { FormLoadingOverlay } from "../../../shared/components/Form/FormElements";
import { useNavigate } from "react-router-dom";
import { register as registerApi } from "../services/authService";
import {
  sanitizeInput,
  calculatePasswordStrength,
  validateRegisterForm,
} from "../../../shared/utils/registerValidation";
import RegisterFormFields from "../components/RegisterFormFields";
import RegistrationBenefits from "../components/RegistrationBenefits";

export default function Register() {
  const navigate = useNavigate();
  const shouldLog = import.meta.env.VITE_DEBUG_LOGS === "true";
  const debugLog = useCallback((...args) => {
    if (shouldLog) {
      console.log(...args);
    }
  }, [shouldLog]);
  const debugError = useCallback((...args) => {
    if (shouldLog) {
      console.error(...args);
    }
  }, [shouldLog]);
  const [formData, setFormData] = useState({
    username: "",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false,
    agreeNewsletter: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [rateLimitMessage, setRateLimitMessage] = useState("");

  const handleChange = useCallback(
    (e) => {
      debugLog("📝 Form field changed:", e.target.name);
      const { name, value, type, checked } = e.target;
      let finalValue = type === "checkbox" ? checked : sanitizeInput(value);

      if (name === "password") {
        const strength = calculatePasswordStrength(finalValue);
        setPasswordStrength(strength);
      }

      setFormData((prev) => ({
        ...prev,
        [name]: finalValue,
      }));

      if (errors[name]) {
        debugLog("🧹 Clearing error for field:", name);
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
    },
    [debugLog, errors],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    debugLog("🚀 Form submission started");
    setSuccessMessage("");
    setRateLimitMessage("");

    const newErrors = validateRegisterForm(formData);

    if (Object.keys(newErrors).length > 0) {
      debugLog("❌ Form validation failed, stopping submission");
      setErrors(newErrors);
      return;
    }

    debugLog("✅ Form validation passed, proceeding with registration");
    setLoading(true);

    try {
      // Security: Rate limiting simulation
      const lastRegisterTime = localStorage.getItem("lastRegisterTime");
      if (lastRegisterTime && Date.now() - parseInt(lastRegisterTime) < 5000) {
        debugLog("⏱️ Rate limit triggered - too many attempts");
        setRateLimitMessage(
          "Vui lòng chờ 5 giây trước khi đăng ký lần tiếp theo",
        );
        setLoading(false);
        return;
      }

      debugLog("⏳ Starting registration process...");

      const nameParts = formData.fullName.trim().split(/\s+/);
      const firstName = sanitizeInput(nameParts[0] || "User");
      const lastName = sanitizeInput(nameParts.slice(1).join(" ") || "New");
      const email = sanitizeInput(formData.email).toLowerCase();
      const username = sanitizeInput(formData.username);

      const registerPayload = {
        username,
        email,
        password: formData.password,
        firstName,
        lastName,
        phone: sanitizeInput(formData.phone),
      };

      debugLog("📦 Register payload prepared:", {
        ...registerPayload,
        password: "***",
      });

      const response = await registerApi(registerPayload);
      if (!response?.success) {
        throw new Error(response?.message || "Đăng ký thất bại");
      }

      localStorage.setItem("lastRegisterTime", Date.now().toString());

      setSuccessMessage("✓ Tài khoản đã được tạo thành công!");
      setLoading(false);

      debugLog("✅ Registration successful! Redirecting to login page...");
      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      debugError("❌ Registration failed:", err);
      const responseData = err?.response?.data;
      const validationErrors = responseData?.data;

      if (validationErrors && typeof validationErrors === "object") {
        setErrors((prev) => ({
          ...prev,
          ...validationErrors,
          submit: responseData?.message || "Dữ liệu đăng ký chưa hợp lệ.",
        }));
      } else {
        setErrors({
          submit:
            responseData?.message || err?.message || "Có lỗi xảy ra. Vui lòng thử lại.",
        });
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 md:py-12">
      <FormLoadingOverlay visible={loading} />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="neo-panel overflow-hidden rounded-2xl shadow-xl">
          <div className="grid lg:grid-cols-2 gap-0">
            {/* Left: Image/Illustration */}
            <div className="relative hidden overflow-hidden bg-gradient-to-br from-blue-500 via-blue-400 to-cyan-300 p-12 text-white lg:block">
              <div className="relative z-10">
                <h2 className="mb-6 text-4xl font-bold">
                  Chào mừng đến với ToyToiShop!
                </h2>
                <p className="mb-8 text-lg opacity-90">
                  Khám phá thế giới đồ chơi và mô hình đa dạng dành cho mọi lứa tuổi.
                </p>
                <RegistrationBenefits />
              </div>
              <div className="absolute -mr-32 -mt-32 h-64 w-64 rounded-full bg-white/20 top-0 right-0" />
              <div className="absolute -mb-48 -ml-48 bottom-0 left-0 h-96 w-96 rounded-full bg-white/10" />
            </div>

            {/* Right: Register Form */}
            <div className="p-8 md:p-12">
              <h3 className="mb-2 text-3xl font-bold text-gray-900">
                Đăng ký tài khoản
              </h3>
              <p className="mb-8 text-gray-600">
                Tạo tài khoản để bắt đầu mua sắm và theo dõi đơn hàng dễ dàng.
              </p>

              {rateLimitMessage && (
                <div className="mb-6 flex gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                  <AlertCircle
                    size={20}
                    className="shrink-0 text-yellow-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Thử lại trong vài giây
                    </p>
                    <p className="text-xs text-gray-600">{rateLimitMessage}</p>
                  </div>
                </div>
              )}

              {successMessage && (
                <div className="mb-6 flex gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
                  <CheckCircle
                    size={20}
                    className="shrink-0 text-green-600"
                  />
                  <p className="text-sm font-semibold text-gray-800">
                    {successMessage}
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <RegisterFormFields
                  formData={formData}
                  errors={errors}
                  showPassword={showPassword}
                  showConfirmPassword={showConfirmPassword}
                  passwordStrength={passwordStrength}
                  onTogglePassword={() => setShowPassword(!showPassword)}
                  onToggleConfirmPassword={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  onChange={handleChange}
                />

                {/* Terms Checkbox */}
                <label className="group flex cursor-pointer items-start gap-3 rounded-lg p-3 transition hover:bg-gray-50">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleChange}
                    className="mt-0.5 h-5 w-5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-800">
                    Tôi đồng ý với{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/terms")}
                      className="font-semibold text-blue-600 underline hover:text-blue-700"
                    >
                      Điều khoản dịch vụ
                    </button>{" "}
                    và{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/privacy-policy")}
                      className="font-semibold text-blue-600 underline hover:text-blue-700"
                    >
                      Chính sách bảo mật
                    </button>
                  </span>
                </label>
                {errors.agreeTerms && (
                  <p className="flex items-center gap-1 text-sm text-red-600">
                    <AlertCircle size={16} /> {errors.agreeTerms}
                  </p>
                )}

                {/* Newsletter Checkbox */}
                <label className="group flex cursor-pointer items-start gap-3 rounded-lg p-3 transition hover:bg-gray-50">
                  <input
                    type="checkbox"
                    name="agreeNewsletter"
                    checked={formData.agreeNewsletter}
                    onChange={handleChange}
                    className="mt-0.5 h-5 w-5 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600 group-hover:text-gray-800">
                    Gửi cho tôi tin tức và ưu đãi độc quyền
                  </span>
                </label>

                {/* Error Summary */}
                {errors.submit && (
                  <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
                    <AlertCircle
                      size={20}
                      className="shrink-0 text-red-600"
                    />
                    <p className="text-sm font-medium text-red-700">
                      {errors.submit}
                    </p>
                  </div>
                )}

                {/* Register Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary mt-6 flex w-full items-center justify-center gap-2 py-4 text-base font-bold transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
                >
                  {loading ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      Tạo Tài Khoản
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>

              {/* Login Link */}
              <p className="mt-6 text-center text-sm text-gray-600">
                Đã có tài khoản?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Đăng nhập ngay
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
