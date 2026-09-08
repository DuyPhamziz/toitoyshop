import React, { useEffect, useState } from "react";
import { getSystemPayments } from "../../../features/admin/api/adminApi";

export default function PaymentMonitor() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSystemPayments();
        setPayments(Array.isArray(data) ? data : []);
      } catch {
        setPayments([]);
      }
    };

    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Payment Monitoring</h1>
        <p className="text-gray-500 mt-1">Theo dõi trạng thái thanh toán (read-only)</p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">PAYMENT ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">ORDER ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">METHOD</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">AMOUNT</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">STATUS</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">TRANSACTION</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">CREATED</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {payments.map((item) => (
              <tr key={item.payment_id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-xs font-mono text-gray-500">{item.payment_id}</td>
                <td className="px-4 py-3 text-xs font-mono text-gray-500">{item.order_id}</td>
                <td className="px-4 py-3 text-sm text-gray-800">{item.payment_method || "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-800">{Number(item.amount || 0).toLocaleString("vi-VN")} đ</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
                    item.status === "SUCCESS"
                      ? "bg-green-100 text-green-700"
                      : item.status === "FAILED"
                      ? "bg-red-100 text-red-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">{item.transaction_id || "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{item.created_at ? new Date(item.created_at).toLocaleString("vi-VN") : "-"}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">Chưa có dữ liệu thanh toán.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
