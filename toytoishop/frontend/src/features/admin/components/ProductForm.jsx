import { useState, useEffect } from "react";
import { Package, FileText, Layers, Tag, Image as ImageIcon, AlertCircle, Info } from "lucide-react";
import { getAllCategories } from "../../products/api/categoryApi";

export default function ProductForm({ onSubmit, initialData = {}, isLoading = false }) {
    const [name, setName] = useState(initialData.name || "");
    const [description, setDescription] = useState(initialData.description || "");
    const [categoryId, setCategoryId] = useState(initialData.categoryId || initialData.category?.id || "");
    const [isActive, setIsActive] = useState(initialData.isActive ?? true);
    const [imageUrl, setImageUrl] = useState(initialData.imageUrl || "");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(initialData.imageUrl || "");

    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (!imageFile) {
            setImagePreview(imageUrl);
        }
    }, [imageUrl, imageFile]);

    const loadCategories = async () => {
        try {
            const response = await getAllCategories();
            const categoryList = Array.isArray(response)
                ? response
                : Array.isArray(response?.data)
                ? response.data
                : [];
            setCategories(categoryList);
        } catch (error) {
            console.error("Lỗi tải danh mục:", error);
        } finally {
            setLoadingCategories(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setErrors({ ...errors, image: "Hình ảnh không được vượt quá 5MB" });
                return;
            }
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
            setErrors({ ...errors, image: "" });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!name.trim()) {
            newErrors.name = "Tên sản phẩm là bắt buộc";
        }

        if (!categoryId) {
            newErrors.categoryId = "Vui lòng chọn danh mục";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const numberOrZero = (value) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const productData = {
            name: name.trim(),
            description: description.trim(),
            categoryId,
            costPrice: initialData.costPrice != null ? Number(initialData.costPrice) : 0,
            profitAmount: initialData.profitAmount != null ? Number(initialData.profitAmount) : 0,
            deductionAmount: initialData.deductionAmount != null ? Number(initialData.deductionAmount) : 0,
            laborCost: initialData.laborCost != null ? Number(initialData.laborCost) : 0,
            otherCost: initialData.otherCost != null ? Number(initialData.otherCost) : 0,
            salePrice: initialData.salePrice != null ? Number(initialData.salePrice) : null,
            stockQuantity: initialData.stockQuantity != null ? numberOrZero(initialData.stockQuantity) : 0,
            isActive,
        };

        if (imageUrl) {
            productData.imageUrl = imageUrl;
        }

        if (initialData.imageUrl && !imageFile && !imageUrl) {
            productData.imageUrl = initialData.imageUrl;
        }

        onSubmit(productData, imageFile);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Package size={16} className="inline mr-2 text-[#e9484f]" />
                    Tên sản phẩm <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nhập tên sản phẩm..."
                    className={`w-full px-4 py-3 border-2 rounded-lg transition focus:outline-none focus:ring-2 ${
                        errors.name 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-200" 
                            : "border-gray-200 focus:border-[#e9484f] focus:ring-[#e9484f]/20"
                    }`}
                />
                {errors.name && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.name}
                    </p>
                )}
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <FileText size={16} className="inline mr-2 text-[#ff8f3d]" />
                    Mô tả sản phẩm
                </label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Nhập mô tả chi tiết..."
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg transition focus:outline-none focus:ring-2 focus:border-[#ff8f3d] focus:ring-[#ff8f3d]/20"
                />
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Layers size={16} className="inline mr-2 text-[#2a4f86]" />
                    Danh mục <span className="text-red-500">*</span>
                </label>
                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    disabled={loadingCategories}
                    className={`w-full px-4 py-3 border-2 rounded-lg transition focus:outline-none focus:ring-2 ${
                        errors.categoryId 
                            ? "border-red-300 focus:border-red-500 focus:ring-red-200" 
                            : "border-gray-200 focus:border-[#2a4f86] focus:ring-[#2a4f86]/20"
                    }`}
                >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                    ))}
                </select>
                {errors.categoryId && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.categoryId}
                    </p>
                )}
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-900">
                <p className="flex items-center gap-2 font-semibold">
                    <Info size={16} />
                    Mô hình quản lý mới: giá, tồn kho, SKU và ảnh bán hàng được quản lý ở từng biến thể.
                </p>
                <p className="mt-2 text-blue-800">
                    Sản phẩm cha chỉ lưu thông tin nền như tên, mô tả, danh mục và trạng thái hiển thị.
                </p>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Tag size={16} className="inline mr-2 text-emerald-600" />
                    Trạng thái sản phẩm
                </label>
                <select
                    value={isActive ? "active" : "inactive"}
                    onChange={(e) => setIsActive(e.target.value === "active")}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg transition focus:outline-none focus:ring-2 focus:border-emerald-500 focus:ring-emerald-200"
                >
                    <option value="active">Đang bán</option>
                    <option value="inactive">Tạm ẩn</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <ImageIcon size={16} className="inline mr-2 text-indigo-600" />
                    Hình ảnh sản phẩm
                </label>

                <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg mb-2 transition focus:outline-none focus:ring-2 focus:border-indigo-500 focus:ring-indigo-200"
                />

                <div className="text-center text-sm text-gray-500 mb-2">hoặc</div>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-indigo-400 transition"
                />
                
                {errors.image && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.image}
                    </p>
                )}

                {imagePreview && (
                    <div className="mt-4">
                        <p className="text-sm text-gray-600 mb-2">Xem trước:</p>
                        <img 
                            src={imagePreview} 
                            alt="Preview" 
                            className="w-40 h-40 object-cover rounded-lg border-2 border-gray-200"
                        />
                    </div>
                )}
            </div>

            <div className="flex gap-4 pt-4">
                <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-3 px-6 bg-gradient-to-r from-[#e9484f] to-[#ff8f3d] text-white font-bold rounded-lg hover:shadow-lg transform hover:scale-[1.02] transition disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                    {isLoading ? "Đang xử lý..." : initialData.id ? "Cập nhật sản phẩm" : "Tạo sản phẩm"}
                </button>
            </div>
        </form>
    );
}