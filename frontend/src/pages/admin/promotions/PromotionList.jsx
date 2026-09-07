import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Power, Search, Tag, Eye, EyeOff } from "lucide-react";
import { getPromotions, updatePromotionStatus } from "../../../features/admin/api/promotionApi";
import { notificationService } from "../../../services/notificationService";

const TYPE_LABELS = {
  PERCENT: "Giảm %",
  FREESHIP: "Freeship",
  FIXED_AMOUNT: "Giảm tiền",
};

const TYPE_STYLES = {
  PERCENT: "bg-blue-100 text-blue-700",
  FREESHIP: "bg-teal-100 text-teal-700",
  FIXED_AMOUNT: "bg-purple-100 text-purple-700",
};

export default function PromotionList() {
  const [promotions, setPromotions] = useState([]);
  const [keyword, setKeyword] = useState("");

  const loadPromotions = async () => {
    try {
      const data = await getPromotions();
      setPromotions(data || []);
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Không tải được danh sách khuyến mãi");
    }
  };

  useEffect(() => {
    loadPromotions();
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return promotions;
    return promotions.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.code?.toLowerCase().includes(q)
    );
  }, [promotions, keyword]);

  const toggleStatus = async (promotion) => {
    try {
      await updatePromotionStatus(promotion.id, !promotion.isActive);
      notificationService.success("Cập nhật trạng thái thành công");
      await loadPromotions();
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Khuyến mãi</h1>
          <p className="text-sm text-gray-500">Quản lý chương trình giảm giá theo sản phẩm và danh mục</p>
        </div>
        <Link
          to="/staff/promotions/create"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-dark"
        >
          <Plus size={16} />
          Tạo khuyến mãi
        </Link>
      </div>

      <div className="rounded-xl border border-border bg-white p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Tìm theo tên hoặc mã voucher"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Tên / Mã voucher</th>
              <th className="px-4 py-3 font-semibold">Loại</th>
              <th className="px-4 py-3 font-semibold">Giảm</th>
              <th className="px-4 py-3 font-semibold">Số lượt</th>
              <th className="px-4 py-3 font-semibold">Hiển thị</th>
              <th className="px-4 py-3 font-semibold">Trạng thái</th>
              <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  Chưa có khuyến mãi nào
                </td>
              </tr>
            )}
            {filtered.map((promotion) => (
              <tr key={promotion.id} className="border-t border-border hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <span className="font-medium text-gray-900">{promotion.name}</span>
                  {promotion.code && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold font-mono text-gray-600 uppercase tracking-wider">
                      <Tag size={10} />
                      {promotion.code}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TYPE_STYLES[promotion.type] || TYPE_STYLES.PERCENT}`}>
                    {TYPE_LABELS[promotion.type] || "Giảm %"}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {promotion.type === "FREESHIP"
                    ? "Miễn phí ship"
                    : promotion.type === "FIXED_AMOUNT"
                    ? `${Number(promotion.percent || 0).toLocaleString("vi-VN")} đ`
                    : `${promotion.percent}%`}
                  {promotion.maxDiscountAmount && promotion.type === "PERCENT" && (
                    <span className="ml-1 text-xs text-gray-400">
                      (max {Number(promotion.maxDiscountAmount).toLocaleString("vi-VN")} đ)
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {promotion.maxUsage == null
                    ? `${promotion.currentUsage || 0} / ∞`
                    : `${promotion.currentUsage || 0} / ${promotion.maxUsage}`}
                </td>
                <td className="px-4 py-3">
                  {promotion.isPublic ? (
                    <span className="inline-flex items-center gap-1 text-xs text-green-600">
                      <Eye size={12} /> Công khai
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                      <EyeOff size={12} /> Ẩn
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    promotion.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}>
                    {promotion.isActive ? "Đang bật" : "Tắt"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      to={`/staff/promotions/${promotion.id}/edit`}
                      className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Sửa
                    </Link>
                    <button
                      onClick={() => toggleStatus(promotion)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                    >
                      <Power size={12} />
                      {promotion.isActive ? "Tắt" : "Bật"}
                    </button>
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
