import React, { useState } from "react";
import { X, RotateCcw, AlertCircle, CheckCircle, Image as ImageIcon } from "lucide-react";
import api from "../../../api/api";

export default function ReturnRequestModal({ orderId, onClose, onSuccess }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Vui lòng chọn hoặc nhập lý do trả hàng.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await api.post(`/orders/${orderId}/return`, {
        reason: reason.trim(),
        details: details.trim(),
      });
      setSuccess("Yêu cầu đổi/trả hàng của bạn đã được gửi thành công. Nhân viên CSKH sẽ phản hồi trong 24h.");
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 2000);
    } catch (err) {
      setError(err?.message || "Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const sampleReasons = [
    "Sản phẩm bị sứt móp / hư hỏng do vận chuyển",
    "Gửi sai mô hình / nhầm phiên bản",
    "Sản phẩm không giống mô tả / thiếu phụ kiện",
    "Lý do khác",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-gray-100">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <RotateCcw size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Yêu Cầu Trả Hàng & Hoàn Tiền</h3>
            <p className="text-xs text-gray-500">Mã đơn hàng: #{orderId}</p>
          </div>
        </div>

        {success && (
          <div className="mb-4 flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-800 text-sm">
            <CheckCircle className="shrink-0 text-emerald-600 mt-0.5" size={18} />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
            <AlertCircle className="shrink-0 text-red-600 mt-0.5" size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lý do trả hàng *</label>
            <div className="space-y-2">
              {sampleReasons.map((r, idx) => (
                <label
                  key={idx}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition text-sm ${
                    reason === r ? "border-amber-500 bg-amber-50/50 font-semibold text-gray-900" : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="returnReason"
                    value={r}
                    checked={reason === r}
                    onChange={(e) => setReason(e.target.value)}
                    className="text-amber-600 focus:ring-amber-500"
                  />
                  {r}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết bổ sung</label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Vui lòng cung cấp thêm thông tin chi tiết về tình trạng sản phẩm..."
              className="w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-900 outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl transition shadow-md disabled:opacity-70"
          >
            {loading ? "Đang gửi..." : "Gửi Yêu Cầu Trả Hàng"}
          </button>
        </form>
      </div>
    </div>
  );
}
