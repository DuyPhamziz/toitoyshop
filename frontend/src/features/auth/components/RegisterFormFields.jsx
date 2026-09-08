import React from "react";
import {
  User,
  Mail,
  Lock,
  Phone,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

/**
 * Form input fields for registration
 * Contains all input fields with validation and icons
 */
export default function RegisterFormFields({
  formData,
  errors,
  showPassword,
  showConfirmPassword,
  passwordStrength,
  onTogglePassword,
  onToggleConfirmPassword,
  onChange,
}) {
  return (
    <>
      {/* Username */}
      <div>
        <label
          htmlFor="username"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
          Tên đăng nhập
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type="text"
            name="username"
            id="username"
            value={formData.username}
            onChange={onChange}
            placeholder="Tên đăng nhập"
            className={`w-full rounded-lg border py-3 pl-12 pr-4 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.username
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="username"
          />
        </div>
        {errors.username && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.username}
          </p>
        )}
      </div>

      {/* Full Name */}
      <div>
        <label
          htmlFor="fullName"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
          Họ và tên
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type="text"
            name="fullName"
            id="fullName"
            value={formData.fullName}
            onChange={onChange}
            placeholder="Nguyễn Văn A"
            className={`w-full rounded-lg border py-3 pl-12 pr-4 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.fullName
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="name"
          />
        </div>
        {errors.fullName && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.fullName}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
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
            id="email"
            value={formData.email}
            onChange={onChange}
            placeholder="example@email.com"
            className={`w-full rounded-lg border py-3 pl-12 pr-4 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.email
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="email"
          />
        </div>
        {errors.email && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.email}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
          Số điện thoại
        </label>
        <div className="relative">
          <Phone
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type="tel"
            name="phone"
            id="phone"
            value={formData.phone}
            onChange={onChange}
            placeholder="0912345678"
            className={`w-full rounded-lg border py-3 pl-12 pr-4 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.phone
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="tel"
          />
        </div>
        {errors.phone && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.phone}
          </p>
        )}
        <p className="mt-2 text-xs text-[#87776A]">
          Số điện thoại để liên hệ và xác minh
        </p>
      </div>

      {/* Password */}
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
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
            id="password"
            value={formData.password}
            onChange={onChange}
            placeholder="Nhập mật khẩu mạnh"
            className={`w-full rounded-lg border py-3 pl-12 pr-12 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.password
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={onTogglePassword}
            className="pointer-events-auto absolute right-3 top-3.5 text-[#87776A] hover:text-[#2F251C]"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.password && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.password}
          </p>
        )}
        <PasswordStrengthIndicator
          password={formData.password}
          strength={passwordStrength}
        />
      </div>

      {/* Confirm Password */}
      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-medium text-[#5C4C3E]"
        >
          Xác nhận mật khẩu
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3 top-3.5 text-[#87776A]"
            size={20}
          />
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            id="confirmPassword"
            value={formData.confirmPassword}
            onChange={onChange}
            placeholder="Nhập lại mật khẩu"
            className={`w-full rounded-lg border py-3 pl-12 pr-12 text-[#2F251C] placeholder:pl-5 outline-none transition focus:border-[#C8743A] ${
              errors.confirmPassword
                ? "border-red-200 bg-red-50"
                : "border-[#E6D8C9] bg-white"
            }`}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={onToggleConfirmPassword}
            className="pointer-events-auto absolute right-3 top-3.5 text-[#87776A] hover:text-[#2F251C]"
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-2 flex items-center gap-1 text-sm text-red-700">
            <AlertCircle size={16} /> {errors.confirmPassword}
          </p>
        )}
      </div>
    </>
  );
}
