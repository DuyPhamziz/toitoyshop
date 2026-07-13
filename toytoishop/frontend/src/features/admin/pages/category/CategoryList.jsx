import { useEffect, useMemo, useState } from "react";
import { Plus, Edit, Trash2, FolderTree, Image as ImageIcon } from "lucide-react";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
} from "../../../products/api/categoryApi";
import CategoryModal from "../../components/category/CategoryModal";

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await getAllCategories();
      setCategories(Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Khong the tai danh muc", error);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) {
      return categories;
    }

    return categories.filter((category) =>
      [category.name, category.slug, category.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword))
    );
  }, [categories, searchTerm]);

  const handleCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    try {
      setSaving(true);
      if (editingCategory?.id) {
        await updateCategory(editingCategory.id, payload);
      } else {
        await createCategory(payload);
      }
      setIsModalOpen(false);
      setEditingCategory(null);
      await loadCategories();
    } catch (error) {
      console.error("Khong the luu danh muc", error);
      alert(error?.response?.data?.message || "Khong the luu danh muc");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Ban co chac chan muon xoa danh muc "${category.name}"?`)) {
      return;
    }

    try {
      await deleteCategory(category.id);
      await loadCategories();
    } catch (error) {
      console.error("Khong the xoa danh muc", error);
      alert(error?.response?.data?.message || "Khong the xoa danh muc");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Quan ly danh muc</h1>
          <p className="mt-1 text-gray-500">CRUD danh muc da ket noi API</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-blue-600 px-4 py-2 font-semibold text-white"
        >
          <Plus size={18} />
          Them danh muc
        </button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tim theo ten, slug, mo ta"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Dang tai danh muc...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Khong co danh muc nao</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">Hinh anh</th>
                  <th className="px-4 py-3 text-left">Ten</th>
                  <th className="px-4 py-3 text-left">Slug</th>
                  <th className="px-4 py-3 text-left">Mo ta</th>
                  <th className="px-4 py-3 text-left">Thu tu</th>
                  <th className="px-4 py-3 text-right">Thao tac</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="h-10 w-10 rounded-lg object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                          <ImageIcon size={18} className="text-gray-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      <span className="inline-flex items-center gap-2">
                        <FolderTree size={16} className="text-amber-600" />
                        {category.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{category.slug || "-"}</td>
                    <td className="px-4 py-3 text-gray-600">{category.description || "-"}</td>
                    <td className="px-4 py-3 text-gray-600">{category.displayOrder ?? 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="rounded bg-blue-500 p-2 text-white hover:bg-blue-600"
                          title="Chinh sua"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="rounded bg-red-500 p-2 text-white hover:bg-red-600"
                          title="Xoa"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CategoryModal
        open={isModalOpen}
        title={editingCategory ? "Cap nhat danh muc" : "Tao danh muc moi"}
        onClose={() => {
          if (saving) {
            return;
          }
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingCategory}
        isLoading={saving}
      />
    </div>
  );
}
