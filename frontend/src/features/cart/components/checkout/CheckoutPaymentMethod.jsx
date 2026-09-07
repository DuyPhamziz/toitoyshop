import React from "react";
import { CreditCard, Check, Truck, QrCode } from "lucide-react";

export default function CheckoutPaymentMethod({ paymentMethod, onPaymentMethodChange }) {
  const paymentMethods = [
    {
      id: "cod",
      label: "Tiền mặt (COD)",
      icon: Truck,
      description: "Thanh toán khi nhận hàng",
    },
    {
      id: "vnpay",
      label: "VNPay (Thẻ ATM / QR / Ví điện tử)",
      icon: QrCode,
      description: "Cổng thanh toán trực tuyến an toàn",
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
      <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-content-primary">
        <CreditCard className="text-primary" size={22} />
        Phương thức thanh toán
      </h2>

      <div className="space-y-3">
        {paymentMethods.map((method) => {
          const isSelected = paymentMethod === method.id;
          const Icon = method.icon;

          return (
            <label
              key={method.id}
              className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={method.id}
                checked={isSelected}
                onChange={(e) => onPaymentMethodChange(e.target.value)}
                className="h-5 w-5 text-primary"
              />
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-secondary">
                <Icon className="text-primary" size={20} />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-content-primary">{method.label}</p>
                <p className="text-sm text-content-tertiary">{method.description}</p>
              </div>
              {isSelected && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                  <Check className="h-4 w-4 text-white" size={16} />
                </div>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
