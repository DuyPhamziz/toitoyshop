import { Edit, Plus, Trash2 } from "lucide-react";

const formatMoney = (value) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(value || 0));
const buildCombination = (variant) => {
  const parts = [variant.color, variant.size, variant.version].filter(Boolean);
  return parts.length ? parts.join(" / ") : "Biến thể mặc định";
};

export default function VariantTable({ variants = [], onAdd, onEdit, onDelete, isLoading = false }) {
  return (
    <section id="variant-management" className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Quản lý biến thể</h3>
          <p className="text-sm text-gray-500">Biến thể được quản lý trực tiếp trong trang sản phẩm</p>
        </div>
        <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#e9484f] to-[#ff8f3d] px-4 py-2.5 font-semibold text-white hover:shadow-lg">
          <Plus size={16} /> Thêm biến thể
        </button>
      </div>

      {isLoading ? (
        <div className="p-6 text-sm text-gray-500">Đang tải biến thể...</div>
      ) : variants.length === 0 ? (
        <div className="p-8 text-center text-gray-500">Chưa có biến thể nào cho sản phẩm này.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px]">
            <thead className="bg-gray-50 text-left text-sm text-gray-600">
              <tr>
                <th className="px-6 py-3 font-semibold">Ảnh</th>
                <th className="px-6 py-3 font-semibold">SKU</th>
                <th className="px-6 py-3 font-semibold">Tổ hợp</th>
                <th className="px-6 py-3 font-semibold">Giá</th>
                <th className="px-6 py-3 font-semibold">Giá KM</th>
                <th className="px-6 py-3 font-semibold text-center">Tồn kho</th>
                <th className="px-6 py-3 font-semibold text-center">Trạng thái</th>
                <th className="px-6 py-3 font-semibold text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {variants.map((variant) => (
                <tr key={variant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    {variant.imageUrl ? (
                      <img src={variant.imageUrl} alt={variant.sku} className="h-12 w-12 rounded-lg object-cover border border-gray-200" />
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-gray-100 border border-gray-200" />
                    )}
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">{variant.sku}</td>
                  <td className="px-6 py-4 text-gray-700">
                    <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                      {buildCombination(variant)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{formatMoney(variant.price)}</td>
                  <td className="px-6 py-4 text-gray-700">{variant.salePrice != null ? formatMoney(variant.salePrice) : "-"}</td>
                  <td className="px-6 py-4 text-center font-semibold text-gray-700">
                    <span className={`${Number(variant.stockQuantity || 0) <= 5 ? "text-orange-600" : "text-gray-700"}`}>
                      {variant.stockQuantity ?? 0}
                    </span>
                    {Number(variant.stockQuantity || 0) <= 5 && (
                      <p className="mt-1 text-[11px] font-medium text-orange-500">Sắp hết hàng</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${variant.isActive ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"}`}>
                      {variant.isActive ? "Đang bán" : "Tạm ẩn"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => onEdit(variant)} className="rounded-lg bg-blue-500 p-2 text-white hover:bg-blue-600" title="Sửa biến thể">
                        <Edit size={15} />
                      </button>
                      <button onClick={() => onDelete(variant)} className="rounded-lg bg-red-500 p-2 text-white hover:bg-red-600" title="Xóa biến thể">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
