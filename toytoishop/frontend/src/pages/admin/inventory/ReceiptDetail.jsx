import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getReceiptDetail } from "../../../features/admin/api/inventoryApi";
import { notificationService } from "../../../services/notificationService";

const formatCurrency = (value) => Number(value || 0).toLocaleString("vi-VN");

export default function ReceiptDetail() {
  const { id } = useParams();
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getReceiptDetail(id);
        setReceipt(data);
      } catch (error) {
        notificationService.error(error?.response?.data?.message || "Không tải được chi tiết phiếu nhập");
      }
    };
    load();
  }, [id]);

  const computedTotal = useMemo(() => {
    return (receipt?.items || []).reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
  }, [receipt]);

  if (!receipt) {
    return <div className="rounded-xl border border-gray-200 bg-white p-6 text-gray-500">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chi tiết phiếu nhập</h1>
          <p className="text-sm text-gray-500">Mã phiếu: {receipt.id}</p>
        </div>
        <Link to="/staff/receipts" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
          <ArrowLeft size={14} />
          Quay lại danh sách
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-gray-400">Nhà cung cấp</p>
          <p className="mt-1 font-semibold text-gray-900">{receipt.supplierName || "-"}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-gray-400">Ngày nhập</p>
          <p className="mt-1 font-semibold text-gray-900">{receipt.date ? new Date(receipt.date).toLocaleString("vi-VN") : "-"}</p>
        </div>
        <div className="md:col-span-2">
          <p className="text-xs uppercase text-gray-400">Ghi chú</p>
          <p className="mt-1 text-gray-700">{receipt.note || "Không có"}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">SKU</th>
              <th className="px-4 py-3 font-semibold">Sản phẩm</th>
              <th className="px-4 py-3 font-semibold text-right">Số lượng</th>
              <th className="px-4 py-3 font-semibold text-right">Đơn giá</th>
              <th className="px-4 py-3 font-semibold text-right">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {(receipt.items || []).map((item) => (
              <tr key={item.variantId} className="border-t border-gray-100">
                <td className="px-4 py-3 font-medium text-gray-800">{item.sku || "-"}</td>
                <td className="px-4 py-3 text-gray-700">{item.productName || "-"}</td>
                <td className="px-4 py-3 text-right text-gray-700">{item.quantity}</td>
                <td className="px-4 py-3 text-right text-gray-700">{formatCurrency(item.unitPrice)} đ</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(item.lineTotal)} đ</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-right text-lg font-bold text-gray-900">
        Tổng cộng: {formatCurrency(receipt.totalAmount || computedTotal)} đ
      </div>
    </div>
  );
}
