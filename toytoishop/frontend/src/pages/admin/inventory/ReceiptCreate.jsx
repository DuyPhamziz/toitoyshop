import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  MinusCircle, PlusCircle, Save, Package, Search,
  PackagePlus, Layers, ArrowLeft
} from "lucide-react";
import { createReceipt, getReceiptOptions } from "../../../features/admin/api/inventoryApi";
import { notificationService } from "../../../services/notificationService";
import { Link } from "react-router-dom";

const emptyExistingItem = { productType: "existing", variantId: "", quantity: 1, unitPrice: "" };
const emptyNewItem = () => ({
  productType: "new",
  newProduct: { productName: "", sku: "", categoryId: "", price: "" },
  quantity: 1,
  unitPrice: "",
});

export default function ReceiptCreate() {
  const navigate = useNavigate();
  const [options, setOptions] = useState({ suppliers: [], warehouses: [], variants: [], categories: [] });
  const [loading, setLoading] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [variantSearch, setVariantSearch] = useState({});

  const [form, setForm] = useState({
    supplierId: "",
    warehouseId: "",
    date: new Date().toISOString().slice(0, 16),
    note: "",
    items: [{ ...emptyExistingItem }],
  });

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const data = await getReceiptOptions();
        setOptions(data || { suppliers: [], warehouses: [], variants: [], categories: [] });
      } catch (error) {
        notificationService.error("Không tải được dữ liệu");
      } finally {
        setLoadingOptions(false);
      }
    };
    loadOptions();
  }, []);

  // Filtered variants by search term per row
  const getFilteredVariants = useCallback((searchTerm) => {
    if (!searchTerm) return options.variants || [];
    const q = searchTerm.toLowerCase();
    return (options.variants || []).filter(
      (v) =>
        (v.sku || "").toLowerCase().includes(q) ||
        (v.productName || "").toLowerCase().includes(q)
    );
  }, [options.variants]);

  const totalAmount = useMemo(() => {
    return form.items.reduce((sum, item) => {
      const qty = Number(item.quantity || 0);
      const price = Number(item.unitPrice || 0);
      return sum + qty * price;
    }, 0);
  }, [form.items]);

  const totalQuantity = useMemo(() => {
    return form.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }, [form.items]);

  const handleItemChange = (index, field, value) => {
    setForm((prev) => {
      const nextItems = [...prev.items];
      nextItems[index] = { ...nextItems[index], [field]: value };
      return { ...prev, items: nextItems };
    });
  };

  const handleNewProductChange = (index, field, value) => {
    setForm((prev) => {
      const nextItems = [...prev.items];
      nextItems[index] = {
        ...nextItems[index],
        newProduct: { ...nextItems[index].newProduct, [field]: value },
      };
      return { ...prev, items: nextItems };
    });
  };

  const addExistingRow = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { ...emptyExistingItem }],
    }));
  };

  const addNewProductRow = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, emptyNewItem()],
    }));
  };

  const removeItem = (index) => {
    if (form.items.length === 1) return;
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const switchToExisting = (index) => {
    setForm((prev) => {
      const nextItems = [...prev.items];
      nextItems[index] = {
        productType: "existing",
        variantId: "",
        quantity: 1,
        unitPrice: "",
      };
      return { ...prev, items: nextItems };
    });
    setVariantSearch((prev) => ({ ...prev, [index]: "" }));
  };

  const switchToNew = (index) => {
    setForm((prev) => {
      const nextItems = [...prev.items];
      nextItems[index] = emptyNewItem();
      return { ...prev, items: nextItems };
    });
  };

  const validate = () => {
    if (!form.supplierId) {
      notificationService.error("Vui lòng chọn nhà cung cấp");
      return false;
    }
    for (let i = 0; i < form.items.length; i++) {
      const item = form.items[i];
      if (item.productType === "existing") {
        if (!item.variantId) {
          notificationService.error(`Dòng ${i + 1}: Vui lòng chọn sản phẩm`);
          return false;
        }
      } else {
        if (!item.newProduct?.productName?.trim()) {
          notificationService.error(`Dòng ${i + 1}: Vui lòng nhập tên sản phẩm mới`);
          return false;
        }
        if (!item.newProduct?.price) {
          notificationService.error(`Dòng ${i + 1}: Vui lòng nhập giá bán`);
          return false;
        }
      }
      if (Number(item.quantity) < 1) {
        notificationService.error(`Dòng ${i + 1}: Số lượng phải >= 1`);
        return false;
      }
      if (Number(item.unitPrice) < 0) {
        notificationService.error(`Dòng ${i + 1}: Đơn giá không được âm`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const payload = {
        supplierId: form.supplierId,
        warehouseId: form.warehouseId || undefined,
        date: new Date(form.date).toISOString(),
        note: form.note || undefined,
        items: form.items.map((item) => {
          if (item.productType === "existing") {
            return {
              variantId: item.variantId,
              quantity: Number(item.quantity),
              unitPrice: Number(item.unitPrice),
              warehouseId: form.warehouseId || undefined,
            };
          } else {
            return {
              quantity: Number(item.quantity),
              unitPrice: Number(item.unitPrice),
              warehouseId: form.warehouseId || undefined,
              newProduct: {
                productName: item.newProduct.productName.trim(),
                sku: item.newProduct.sku?.trim() || null,
                categoryId: item.newProduct.categoryId || null,
                price: Number(item.newProduct.price),
              },
            };
          }
        }),
      };

      const created = await createReceipt(payload);
      notificationService.success("Tạo phiếu nhập thành công");
      navigate(`/staff/receipts/${created.id}`);
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Tạo phiếu nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  const getVariantInfo = (variantId) => {
    return (options.variants || []).find((v) => v.id === variantId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/staff/receipts"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition"
        >
          <ArrowLeft size={16} />
          Quay lại
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Tạo phiếu nhập kho</h1>
          <p className="text-sm text-gray-500">Nhập hàng từ nhà cung cấp — có thể tạo sản phẩm mới ngay trong phiếu</p>
        </div>
      </div>

      {/* Summary bar */}
      {form.items.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-center">
            <p className="text-2xl font-black text-blue-600">{form.items.length}</p>
            <p className="text-xs font-medium text-blue-500">Dòng hàng</p>
          </div>
          <div className="rounded-xl border border-green-100 bg-green-50/50 p-4 text-center">
            <p className="text-2xl font-black text-green-600">{totalQuantity}</p>
            <p className="text-xs font-medium text-green-500">Tổng số lượng</p>
          </div>
          <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4 text-center">
            <p className="text-2xl font-black text-purple-600">
              {totalAmount.toLocaleString("vi-VN")}
            </p>
            <p className="text-xs font-medium text-purple-500">Tổng tiền (đ)</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Thông tin phiếu nhập */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-3">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
              Thông tin phiếu nhập
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Nhà cung cấp <span className="text-red-500">*</span>
              </label>
              <select
                value={form.supplierId}
                onChange={(e) => setForm((prev) => ({ ...prev, supplierId: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                disabled={loadingOptions}
              >
                <option value="">— Chọn nhà cung cấp —</option>
                {(options.suppliers || []).map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Kho nhập</label>
              <select
                value={form.warehouseId}
                onChange={(e) => setForm((prev) => ({ ...prev, warehouseId: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                disabled={loadingOptions}
              >
                <option value="">Kho mặc định</option>
                {(options.warehouses || []).map((w) => (
                  <option key={w.id} value={w.id}>{w.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Ngày nhập</label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="md:col-span-2 lg:col-span-4">
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Ghi chú</label>
              <input
                value={form.note}
                onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="VD: Hàng về đợt 2, giao tại cổng A..."
              />
            </div>
          </div>
        </div>

        {/* Danh sách hàng nhập */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
              Danh sách hàng nhập
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={addExistingRow}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition"
              >
                <Layers size={14} />
                Thêm sản phẩm có sẵn
              </button>
              <button
                type="button"
                onClick={addNewProductRow}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition"
              >
                <PackagePlus size={14} />
                Thêm sản phẩm mới
              </button>
            </div>
          </div>

          <div className="divide-y divide-gray-50">
            {form.items.map((item, index) => {
              const isNew = item.productType === "new";
              const variantInfo = !isNew && item.variantId ? getVariantInfo(item.variantId) : null;
              const profitAmount = Number(item.newProduct?.price || 0) - Number(item.unitPrice || 0);
              const profitTotal = profitAmount * Number(item.quantity || 0);
              const profitMargin = Number(item.newProduct?.price || 0) > 0
                ? ((profitAmount / Number(item.newProduct.price)) * 100).toFixed(0) : "0";
              const profitLabel = Number(item.newProduct?.price) && Number(item.unitPrice)
                ? ` — Lãi: ${profitTotal.toLocaleString("vi-VN")} đ (${profitMargin}% margin)`
                : null;

              return (
                <div key={index} className={`p-5 ${isNew ? "bg-emerald-50/30" : ""}`}>
                  {/* Row header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-600">
                        {index + 1}
                      </span>
                      {/* Type switcher */}
                      <div className="flex rounded-lg border border-gray-200 bg-white p-0.5 text-xs">
                        <button
                          type="button"
                          onClick={() => !isNew ? null : switchToExisting(index)}
                          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                            !isNew
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-gray-500 hover:text-gray-700"
                          }`}
                        >
                          <Layers size={13} />
                          Sản phẩm có sẵn
                        </button>
                        <button
                          type="button"
                          onClick={() => isNew ? null : switchToNew(index)}
                          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                            isNew
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "text-gray-500 hover:text-gray-700"
                          }`}
                        >
                          <PackagePlus size={13} />
                          Sản phẩm mới
                        </button>
                      </div>
                    </div>
                    {form.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="rounded-md p-1.5 text-red-500 hover:bg-red-50 transition"
                      >
                        <MinusCircle size={16} />
                      </button>
                    )}
                  </div>

                  {/* ===== EXISTING PRODUCT ===== */}
                  {!isNew && (
                    <div className="space-y-3">
                      {/* Product selector */}
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-gray-600">
                          Sản phẩm <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Tìm theo SKU hoặc tên sản phẩm..."
                            value={variantSearch[index] || ""}
                            onChange={(e) =>
                              setVariantSearch((prev) => ({ ...prev, [index]: e.target.value }))
                            }
                            className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <div className="mt-1.5">
                          <select
                            value={item.variantId}
                            onChange={(e) => handleItemChange(index, "variantId", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            size={Math.min(4, getFilteredVariants(variantSearch[index] || "").length + 1)}
                          >
                            <option value="">— Chọn biến thể —</option>
                            {getFilteredVariants(variantSearch[index] || "").map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.sku} — {v.productName}
                                {v.color || v.size || v.version ? ` (${[v.color, v.size, v.version].filter(Boolean).join(", ")})` : ""}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Selected variant info */}
                        {variantInfo && (
                          <div className="mt-2 flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-700">
                            <Package size={14} />
                            <span className="font-semibold">{variantInfo.productName}</span>
                            {variantInfo.sku && <span className="text-blue-400">| SKU: {variantInfo.sku}</span>}
                            {(variantInfo.color || variantInfo.size || variantInfo.version) && (
                              <span className="text-blue-400">
                                | {([variantInfo.color, variantInfo.size, variantInfo.version].filter(Boolean).join(", "))}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quantity & Unit Price */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Số lượng <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="SL"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Đơn giá nhập (đ) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(index, "unitPrice", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            placeholder="0"
                          />
                        </div>
                      </div>

                      {/* Line total */}
                      {item.variantId && Number(item.unitPrice) > 0 && (
                        <div className="flex justify-end">
                          <div className="inline-flex items-center gap-2 rounded-lg bg-gray-50 border border-gray-200 px-4 py-2">
                            <span className="text-xs text-gray-500">Thành tiền:</span>
                            <span className="text-sm font-bold text-gray-900">
                              {(Number(item.quantity) * Number(item.unitPrice)).toLocaleString("vi-VN")} đ
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ===== NEW PRODUCT ===== */}
                  {isNew && (
                    <div className="space-y-3">
                      {/* Product name & SKU */}
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div className="md:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-emerald-700">
                            Tên sản phẩm <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={item.newProduct?.productName || ""}
                            onChange={(e) => handleNewProductChange(index, "productName", e.target.value)}
                            className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            placeholder="VD: Mô hình Goku Super Saiyan"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">SKU (tùy chọn)</label>
                          <input
                            type="text"
                            value={item.newProduct?.sku || ""}
                            onChange={(e) => handleNewProductChange(index, "sku", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            placeholder="Auto nếu bỏ trống"
                          />
                        </div>
                      </div>

                      {/* Category & Price */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">Danh mục</label>
                          <select
                            value={item.newProduct?.categoryId || ""}
                            onChange={(e) => handleNewProductChange(index, "categoryId", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          >
                            <option value="">— Chọn danh mục —</option>
                            {(options.categories || []).map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-emerald-700">
                            Giá bán (đ) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={item.newProduct?.price || ""}
                            onChange={(e) => handleNewProductChange(index, "price", e.target.value)}
                            className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            placeholder="Giá bán cho khách"
                          />
                        </div>
                      </div>

                      {/* Quantity & Import Price */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Số lượng nhập <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-gray-600">
                            Đơn giá nhập (đ) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(index, "unitPrice", e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            placeholder="Giá nhập từ NCC"
                          />
                        </div>
                      </div>

                      {/* Auto product info tag */}
                      <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-700">
                        <PackagePlus size={14} />
                        Sản phẩm mới sẽ được <strong>tạo tự động</strong> trong database khi lưu phiếu nhập
                        {profitLabel && <span>{profitLabel}</span>}
                      </div>

                      {/* Line total */}
                      {item.newProduct?.productName && Number(item.unitPrice) > 0 && (
                        <div className="flex justify-end">
                          <div className="inline-flex items-center gap-2 rounded-lg bg-gray-50 border border-gray-200 px-4 py-2">
                            <span className="text-xs text-gray-500">Thành tiền:</span>
                            <span className="text-sm font-bold text-gray-900">
                              {(Number(item.quantity) * Number(item.unitPrice)).toLocaleString("vi-VN")} đ
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer: grand total */}
          <div className="border-t border-gray-100 px-5 py-4 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={addExistingRow}
                className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium transition"
              >
                <PlusCircle size={16} />
                Thêm dòng sản phẩm có sẵn
              </button>
              <button
                type="button"
                onClick={addNewProductRow}
                className="inline-flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium transition"
              >
                <PackagePlus size={16} />
                Thêm dòng sản phẩm mới
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                {form.items.length} dòng · {totalQuantity} sản phẩm
              </span>
              <div className="rounded-xl border-2 border-blue-600 bg-blue-600 px-5 py-2.5 text-white text-right">
                <p className="text-xs text-blue-200">Tổng tiền nhập</p>
                <p className="text-lg font-black">{totalAmount.toLocaleString("vi-VN")} đ</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Link
            to="/staff/receipts"
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={loading || loadingOptions}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-blue-700 hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <Save size={16} />
            {loading ? "Đang lưu..." : "Lưu phiếu nhập"}
          </button>
        </div>
      </form>
    </div>
  );
}
