import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import { getPaymentStatus } from "../../../api/paymentApi";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const success = searchParams.get("success") === "true";
  const orderId = searchParams.get("orderId");
  const message = searchParams.get("message");
  const responseCode = searchParams.get("code");

  const [paymentInfo, setPaymentInfo] = useState(null);

  useEffect(() => {
    if (orderId) {
      getPaymentStatus(orderId)
        .then((res) => setPaymentInfo(res.data))
        .catch(() => {});
    }
  }, [orderId]);

  const getFailureMessage = () => {
    if (message === "INVALID_SIGNATURE") return "Chữ ký thanh toán không hợp lệ.";
    if (message === "PAYMENT_NOT_FOUND") return "Không tìm thấy giao dịch.";
    const vnpCodes = {
      "07": "Giao dịch bị nghi ngờ gian lận.",
      "09": "Thẻ/tài khoản chưa đăng ký dịch vụ.",
      "10": "Xác thực thông tin thẻ quá 3 lần.",
      "11": "Phiên thanh toán hết hạn.",
      "12": "Thẻ/tài khoản bị khóa.",
      "13": "Sai mật khẩu OTP.",
      "24": "Khách hàng hủy giao dịch.",
      "51": "Tài khoản không đủ số dư.",
      "65": "Vượt quá hạn mức giao dịch ngày.",
      "75": "Ngân hàng đang bảo trì.",
      "79": "Sai mật khẩu quá số lần quy định.",
      "99": "Lỗi không xác định.",
    };
    return responseCode && vnpCodes[responseCode]
      ? vnpCodes[responseCode]
      : "Thanh toán không thành công. Vui lòng thử lại.";
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        {success ? (
          <>
            <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thành công!</h1>
            <p className="text-gray-600 mb-6">
              Đơn hàng của bạn đã được xác nhận và đang được xử lý.
            </p>
          </>
        ) : (
          <>
            <XCircle size={64} className="mx-auto text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thất bại</h1>
            <p className="text-gray-600 mb-6">{getFailureMessage()}</p>
          </>
        )}

        {orderId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Mã đơn hàng:</span>
              <span className="font-mono font-semibold text-gray-800 truncate max-w-[180px]">{orderId}</span>
            </div>
            {paymentInfo && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Trạng thái đơn hàng:</span>
                  <span className="font-semibold">{paymentInfo.orderStatus}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Trạng thái thanh toán:</span>
                  <span
                    className={`font-semibold ${
                      paymentInfo.paymentStatus === "SUCCESS"
                        ? "text-green-600"
                        : paymentInfo.paymentStatus === "FAILED"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {paymentInfo.paymentStatus}
                  </span>
                </div>
                {paymentInfo.amount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Số tiền:</span>
                    <span className="font-semibold text-amber-600">
                      {Number(paymentInfo.amount).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {success ? (
            <>
              <button
                onClick={() => navigate(`/orders`)}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 px-6 rounded-lg hover:shadow-lg transition"
              >
                Xem đơn hàng <ArrowRight size={18} />
              </button>
              <button
                onClick={() => navigate("/products")}
                className="text-gray-600 hover:text-gray-800 py-2 transition text-sm"
              >
                Tiếp tục mua sắm
              </button>
            </>
          ) : (
            <>
              {orderId && (
                <button
                  onClick={() => navigate(`/checkout`)}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold py-3 px-6 rounded-lg hover:shadow-lg transition"
                >
                  <RotateCcw size={18} /> Thử lại thanh toán
                </button>
              )}
              <button
                onClick={() => navigate("/products")}
                className="text-gray-600 hover:text-gray-800 py-2 transition text-sm"
              >
                Quay lại mua sắm
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
