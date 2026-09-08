import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Plus, Search } from "lucide-react";
import { getReceiptOptions, getReceipts } from "../../../features/admin/api/inventoryApi";
import { notificationService } from "../../../services/notificationService";

const formatCurrency = (value) => Number(value || 0).toLocaleString("vi-VN");

export default function ReceiptList() {
  const [options, setOptions] = useState({ suppliers: [], warehouses: [], variants: [] });
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ date: "", productId: "", variantId: "" });

  const productOptions = useMemo(() => {
    const unique = new Map();
    for (const variant of options.variants || []) {
      if (!variant.productName || !variant.productId) continue;
      if (!unique.has(variant.productId)) {
        unique.set(variant.productId, { id: variant.productId, label: variant.productName });
      }
    }
    return Array.from(unique.values());
  }, [options]);

  const loadData = useCallback(async (currentFilters = {}) => {
    try {
      setLoading(true);
      const [optionData, receiptData] = await Promise.all([
        getReceiptOptions(),
        getReceipts({
          date: currentFilters.date || undefined,
          productId: currentFilters.productId || undefined,
          variantId: currentFilters.variantId || undefined,
        }),
      ]);
      setOptions(optionData || { suppliers: [], warehouses: [], variants: [] });
      setReceipts(receiptData || []);
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Không tải được danh sách phiếu nhập");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = async (e) => {
    e.preventDefault();
    await loadData(filters);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nhập kho</h1>
          <p className="text-sm text-gray-500">Theo dõi các phiếu nhập hàng từ nhà cung cấp</p>
        </div>
        <Link
          to="/staff/receipts/create"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF]"
        >
          <Plus size={16} />
          Tạo phiếu nhập
        </Link>
      </div>

      <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-4">
        <input
          type="date"
          value={filters.date}
          onChange={(e) => setFilters((prev) => ({ ...prev, date: e.target.value }))}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={filters.productId}
          onChange={(e) => setFilters((prev) => ({ ...prev, productId: e.target.value, variantId: "" }))}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Tất cả sản phẩm</option>
          {productOptions.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
        <select
          value={filters.variantId}
          onChange={(e) => setFilters((prev) => ({ ...prev, variantId: e.target.value }))}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Tất cả biến thể</option>
          {(options.variants || []).map((variant) => (
            <option key={variant.id} value={variant.id}>{variant.sku} - {variant.productName}</option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1D4ED8] px-3 py-2 text-sm font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]"
        >
          <Search size={16} />
          Tìm kiếm
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Mã phiếu</th>
              <th className="px-4 py-3 font-semibold">Nhà cung cấp</th>
              <th className="px-4 py-3 font-semibold">Ngày nhập</th>
              <th className="px-4 py-3 font-semibold text-right">Tổng tiền</th>
              <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {!loading && receipts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">Chưa có phiếu nhập phù hợp</td>
              </tr>
            )}
            {receipts.map((receipt) => (
              <tr key={receipt.id} className="border-t border-gray-100">
                <td className="px-4 py-3 font-medium text-gray-800">{receipt.id?.slice(0, 8)}</td>
                <td className="px-4 py-3 text-gray-700">{receipt.supplierName || "-"}</td>
                <td className="px-4 py-3 text-gray-600">{receipt.date ? new Date(receipt.date).toLocaleString("vi-VN") : "-"}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(receipt.totalAmount)} đ</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <Link
                      to={`/staff/receipts/${receipt.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Eye size={14} />
                      Chi tiết
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
