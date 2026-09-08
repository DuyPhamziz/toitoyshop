import React, { useState, useEffect } from "react";
import { X, Copy, Check, QrCode, Building2, User, CreditCard } from "lucide-react";
import api from "../../../api/api";

export default function VietQRPaymentModal({ orderId, totalAmount, onClose, onSuccess }) {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    const fetchQR = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/payments/vietqr/${orderId}`);
        setQrData(response?.data || response);
      } catch (err) {
        setError(err?.message || "Không thể khởi tạo mã QR thanh toán.");
      } finally {
        setLoading(false);
      }
    };

    fetchQR();
  }, [orderId]);

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const formattedAmount = Number(totalAmount || qrData?.amount || 0).toLocaleString("vi-VN") + " đ";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-gray-100">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <QrCode size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Thanh Toán Chuyển Khoản VietQR</h3>
            <p className="text-xs text-gray-500">Quét mã bằng ứng dụng Ngân hàng hoặc Ví điện tử</p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            Đang tạo mã QR thanh toán...
          </div>
        ) : error ? (
          <div className="py-8 text-center text-red-600 text-sm">
            {error}
          </div>
        ) : (
          <div className="space-y-4">
            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 p-4 border border-gray-200">
              <img
                src={qrData?.qrImageUrl}
                alt="VietQR Code"
                className="w-56 h-56 object-contain rounded-lg shadow-sm border bg-white p-2"
              />
              <p className="mt-2 text-xs font-semibold text-gray-600">Mã QR tự động nhập số tiền & nội dung</p>
            </div>

            {/* Account Details */}
            <div className="space-y-2 text-sm bg-blue-50/50 p-3.5 rounded-xl border border-blue-100">
              <div className="flex items-center justify-between py-1">
                <span className="text-gray-600 flex items-center gap-1.5"><Building2 size={16} /> Ngân hàng:</span>
                <span className="font-bold text-gray-900">{qrData?.bankId}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-gray-600 flex items-center gap-1.5"><CreditCard size={16} /> Số tài khoản:</span>
                <button
                  onClick={() => copyToClipboard(qrData?.accountNo, "accountNo")}
                  className="font-mono font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  {qrData?.accountNo}
                  {copiedField === "accountNo" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                </button>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-gray-600 flex items-center gap-1.5"><User size={16} /> Tên chủ tài khoản:</span>
                <span className="font-semibold text-gray-900">{qrData?.accountName}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-t border-blue-200/60 pt-2">
                <span className="text-gray-600">Số tiền:</span>
                <span className="font-extrabold text-rose-600 text-base">{formattedAmount}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-gray-600">Nội dung chuyển khoản:</span>
                <button
                  onClick={() => copyToClipboard(qrData?.description, "description")}
                  className="font-mono font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded hover:bg-amber-200 flex items-center gap-1 text-xs"
                >
                  {qrData?.description}
                  {copiedField === "description" ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                if (onSuccess) onSuccess();
                onClose();
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition shadow-md"
            >
              Tôi Đã Chuyển Khoản Thành Công
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
