import { useEffect, useState } from "react";
import { Building2, Edit, Plus, Search, Trash2, X, Save, Phone, Mail } from "lucide-react";
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from "../../../features/admin/api/inventoryApi";
import { notificationService } from "../../../services/notificationService";

const emptyForm = { name: "", phone: "", email: "" };

export default function SupplierList() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', data: {} }
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getSuppliers();
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không tải được nhà cung cấp");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: "create" });
  };

  const openEdit = (supplier) => {
    setForm({ name: supplier.name || "", phone: supplier.phone || "", email: supplier.email || "" });
    setModal({ mode: "edit", id: supplier.id });
  };

  const closeModal = () => { setModal(null); setForm(emptyForm); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { notificationService.error("Tên nhà cung cấp không được để trống"); return; }
    try {
      setSaving(true);
      if (modal.mode === "create") {
        await createSupplier(form);
        notificationService.success("Đã thêm nhà cung cấp");
      } else {
        await updateSupplier(modal.id, form);
        notificationService.success("Đã cập nhật nhà cung cấp");
      }
      closeModal();
      load();
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteSupplier(id);
      notificationService.success("Đã xóa nhà cung cấp");
      setDeleteConfirm(null);
      load();
    } catch (err) {
      notificationService.error(err?.response?.data?.message || "Không thể xóa nhà cung cấp");
      setDeleteConfirm(null);
    }
  };

  const filtered = suppliers.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.name?.toLowerCase().includes(q) || s.phone?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-800">
            <Building2 size={26} className="text-blue-600" />
            Nhà cung cấp
          </h1>
          <p className="mt-1 text-sm text-gray-500">Quản lý danh sách nhà cung cấp hàng nhập kho</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
        >
          <Plus size={16} /> Thêm nhà cung cấp
        </button>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, số điện thoại, email..."
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <Building2 size={40} className="mx-auto mb-3 text-gray-300" />
            <p>{search ? "Không tìm thấy nhà cung cấp phù hợp" : "Chưa có nhà cung cấp nào"}</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-sm font-semibold text-gray-700">Tên nhà cung cấp</th>
                <th className="px-5 py-3 text-left text-sm font-semibold text-gray-700">Số điện thoại</th>
                <th className="px-5 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="px-5 py-3 text-left text-sm font-semibold text-gray-700">Ngày tạo</th>
                <th className="px-5 py-3 text-right text-sm font-semibold text-gray-700">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-4 font-medium text-gray-800">{supplier.name}</td>
                  <td className="px-5 py-4 text-gray-600">
                    {supplier.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone size={13} className="text-gray-400" />{supplier.phone}
                      </span>
                    ) : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-5 py-4 text-gray-600">
                    {supplier.email ? (
                      <span className="inline-flex items-center gap-1">
                        <Mail size={13} className="text-gray-400" />{supplier.email}
                      </span>
                    ) : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {supplier.createdAt ? new Date(supplier.createdAt).toLocaleDateString("vi-VN") : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(supplier)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                        title="Sửa"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(supplier)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                        title="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {modal.mode === "create" ? "Thêm nhà cung cấp" : "Sửa nhà cung cấp"}
              </h2>
              <button onClick={closeModal} className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Tên nhà cung cấp *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Tên công ty / cá nhân"
                  autoFocus
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Số điện thoại</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0901 234 567"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="supplier@example.com"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={closeModal} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save size={14} />
                  {saving ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="mb-2 text-lg font-bold text-gray-900">Xóa nhà cung cấp?</h2>
            <p className="mb-5 text-sm text-gray-500">
              Bạn có chắc muốn xóa <span className="font-semibold text-gray-800">{deleteConfirm.name}</span>?
              Hành động này không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteConfirm(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                Hủy
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
