import React from "react";
import { Truck } from "lucide-react";
import Input from "../../../../shared/components/UI/Input";
import AddressListSelector from "../../../../shared/components/AddressListSelector";
import AddressSelector from "../../../../shared/components/AddressSelector";

export default function CheckoutShippingAddress({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddressChange,
  addressesLoading,
  shippingData,
  onShippingDataChange,
  errors,
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
      <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-content-primary">
        <Truck className="text-primary" size={22} />
        Thông tin giao hàng
      </h2>

      {/* Address selector */}
      <div className="mb-6 pb-6 border-b border-border">
        <AddressListSelector
          addresses={addresses}
          selectedId={selectedAddressId}
          onSelect={onSelectAddress}
          onAddressChange={onAddressChange}
          loading={addressesLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label="Họ và tên"
          placeholder="Nguyễn Văn A"
          value={shippingData.fullName}
          onChange={(e) => onShippingDataChange({ fullName: e.target.value })}
          error={errors.fullName}
          required
        />
        <Input
          label="Số điện thoại"
          placeholder="0123 456 789"
          value={shippingData.phone}
          onChange={(e) => onShippingDataChange({ phone: e.target.value })}
          error={errors.phone}
          required
          inputMode="tel"
        />
      </div>

      <div className="mt-4">
        <Input
          label="Email"
          type="email"
          placeholder="email@example.com"
          value={shippingData.email}
          onChange={(e) => onShippingDataChange({ email: e.target.value })}
          error={errors.email}
        />
      </div>

      {/* Cascading dropdowns: Province / District / Ward */}
      <div className="mt-4">
        <AddressSelector
          value={shippingData}
          onChange={(v) => onShippingDataChange(v)}
          errors={errors}
          showStreet={false}
        />
      </div>

      {/* Street Address */}
      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-content-primary">
          Địa chỉ chi tiết <span className="text-brand-error">*</span>
        </label>
        <textarea
          placeholder="Số nhà, đường,..."
          value={shippingData.address}
          onChange={(e) => onShippingDataChange({ address: e.target.value })}
          rows={3}
          className={`w-full rounded-xl border-2 bg-white px-4 py-3 text-content-primary placeholder:text-content-tertiary transition focus:outline-none focus:ring-2 focus:ring-primary/20 ${
            errors.address ? "border-brand-error" : "border-border focus:border-primary"
          }`}
        />
        {errors.address && (
          <p className="mt-1 text-sm text-brand-error">{errors.address}</p>
        )}
      </div>

      {/* Optional Note */}
      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-content-primary">
          Ghi chú (tùy chọn)
        </label>
        <textarea
          placeholder="Ghi chú cho đơn hàng..."
          value={shippingData.note}
          onChange={(e) => onShippingDataChange({ note: e.target.value })}
          rows={2}
          className="w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-content-primary placeholder:text-content-tertiary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </div>
  );
}
