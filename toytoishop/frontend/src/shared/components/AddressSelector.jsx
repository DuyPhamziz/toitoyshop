import { useState, useEffect } from "react";
import {
  MapPin,
  ChevronDown,
} from "lucide-react";
import {
  VIETNAM_DIVISIONS,
  VIETNAM_PROVINCES,
  getDistrictNames,
  getWardNames,
} from "../constants/vietnamDivisions";

/**
 * Cascading address selector: Province → District → Ward
 * Reusable component for both Checkout and Account pages.
 *
 * Props:
 *   value       — { province, district, ward, street }
 *   onChange    — (value) => void
 *   errors      — { province?, district?, ward?, street? }
 *   showStreet  — show street address field (default: true)
 *   disabled    — disable all fields
 *   size        — "sm" | "md" (default: md)
 */
export default function AddressSelector({
  value = {},
  onChange,
  errors = {},
  showStreet = true,
  disabled = false,
  size = "md",
}) {
  const { province = "", district = "", ward = "", street = "" } = value;

  const districts = province ? getDistrictNames(province) : [];
  const wards = province && district ? getWardNames(province, district) : [];

  // Reset district/ward when province changes
  const handleProvince = (e) => {
    const p = e.target.value;
    onChange({ province: p, district: "", ward: "", street });
  };

  const handleDistrict = (e) => {
    const d = e.target.value;
    onChange({ province, district: d, ward: "", street });
  };

  const handleWard = (e) => onChange({ province, district, ward: e.target.value, street });
  const handleStreet = (e) => onChange({ province, district, ward, street: e.target.value });

  const selectClass =
    size === "sm"
      ? "rounded-xl border-2 border-border bg-white px-3 py-2 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      : "w-full rounded-xl border-2 border-border bg-white px-4 py-2.5 text-content-primary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

  const errorClass = "border-brand-error focus:border-brand-error";
  const labelClass = size === "sm"
    ? "block text-xs font-medium text-content-primary mb-1"
    : "mb-1.5 block text-sm font-medium text-content-primary";

  return (
    <div className="space-y-3">
      {/* Province */}
      <div>
        <label className={`${labelClass}`}>
          Tỉnh/Thành phố <span className="text-brand-error">*</span>
        </label>
        <div className="relative">
          <select
            value={province}
            onChange={handleProvince}
            disabled={disabled}
            className={`${selectClass} ${errors.province ? errorClass : ""} appearance-none pr-9`}
          >
            <option value="">Chọn tỉnh/thành phố</option>
            {VIETNAM_PROVINCES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
        {errors.province && (
          <p className="mt-1 text-xs text-brand-error">{errors.province}</p>
        )}
      </div>

      {/* District */}
      <div>
        <label className={labelClass}>
          Quận/Huyện <span className="text-brand-error">*</span>
        </label>
        <div className="relative">
          <select
            value={district}
            onChange={handleDistrict}
            disabled={disabled || !province}
            className={`${selectClass} ${errors.district ? errorClass : ""} appearance-none pr-9 ${
              !province ? "cursor-not-allowed bg-slate-50 text-slate-400" : ""
            }`}
          >
            <option value="">
              {province ? "Chọn quận/huyện" : "Chọn tỉnh/thành trước"}
            </option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
        {errors.district && (
          <p className="mt-1 text-xs text-brand-error">{errors.district}</p>
        )}
      </div>

      {/* Ward */}
      <div>
        <label className={labelClass}>
          Phường/Xã <span className="text-brand-error">*</span>
        </label>
        <div className="relative">
          <select
            value={ward}
            onChange={handleWard}
            disabled={disabled || !province || !district}
            className={`${selectClass} ${errors.ward ? errorClass : ""} appearance-none pr-9 ${
              !province || !district ? "cursor-not-allowed bg-slate-50 text-slate-400" : ""
            }`}
          >
            <option value="">
              {district ? "Chọn phường/xã" : "Chọn quận/huyện trước"}
            </option>
            {wards.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
        {errors.ward && (
          <p className="mt-1 text-xs text-brand-error">{errors.ward}</p>
        )}
      </div>

      {/* Street */}
      {showStreet && (
        <div>
          <label className={labelClass}>
            Địa chỉ chi tiết <span className="text-brand-error">*</span>
          </label>
          <textarea
            value={street}
            onChange={handleStreet}
            disabled={disabled}
            placeholder="Số nhà, đường,..."
            rows={2}
            className={`w-full rounded-xl border-2 bg-white px-4 py-2.5 text-content-primary placeholder:text-content-tertiary transition focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              errors.street ? errorClass : "border-border focus:border-primary"
            } ${disabled ? "cursor-not-allowed bg-slate-50" : ""}`}
          />
          {errors.street && (
            <p className="mt-1 text-xs text-brand-error">{errors.street}</p>
          )}
        </div>
      )}
    </div>
  );
}
