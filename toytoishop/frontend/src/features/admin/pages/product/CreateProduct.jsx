import { useState } from "react";
import ProductForm from "../../components/ProductForm";
import { useLocation, useNavigate } from "react-router-dom";
import { createProduct, uploadProductImage } from "../../../products/api/productApi";
import { ArrowLeft, Package, CheckCircle, XCircle, Layers3 } from "lucide-react";

export default function CreateProduct() {
    const navigate = useNavigate();
    const location = useLocation();
    const routeBase = location.pathname.startsWith('/staff') ? '/staff' : '/admin';
    const [isLoading, setIsLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    const handleSubmit = async (productData, imageFile) => {
        try {
            setIsLoading(true);

            const payload = { ...productData };
            if (imageFile) {
                const uploadRes = await uploadProductImage(imageFile);
                const uploadedUrl = uploadRes?.imageUrl;
                if (uploadedUrl) {
                    payload.imageUrl = uploadedUrl;
                }
            }

            const created = await createProduct(payload);
            const createdId = created?.id || created?.data?.id;
            
            // Show success notification
            setNotification({
                type: 'success',
                message: createdId
                    ? 'Tạo sản phẩm thành công! Chuyển sang bước tạo biến thể...'
                    : 'Tạo sản phẩm thành công!'
            });
            
            // Navigate back after 1.5s
            setTimeout(() => {
                if (createdId) {
                    navigate(`${routeBase}/products/edit/${createdId}#variant-management`);
                    return;
                }
                navigate(`${routeBase}/products`);
            }, 1500);
        } catch (error) {
            console.error("Lỗi tạo sản phẩm:", error);
            setNotification({
                type: 'error',
                message: error.response?.data?.message || 'Lỗi tạo sản phẩm. Vui lòng thử lại!'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate(`${routeBase}/products`)}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition"
                >
                    <ArrowLeft size={20} />
                    Quay lại danh sách
                </button>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <Package size={32} className="text-[#e9484f]" />
                    Tạo sản phẩm mới
                </h1>
                <p className="text-gray-500 mt-2">Điền đầy đủ thông tin sản phẩm bên dưới</p>
            </div>

            {/* Notification */}
            {notification && (
                <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
                    notification.type === 'success' 
                        ? 'bg-green-100 border-2 border-green-500 text-green-800' 
                        : 'bg-red-100 border-2 border-red-500 text-red-800'
                }`}>
                    {notification.type === 'success' ? (
                        <CheckCircle size={24} />
                    ) : (
                        <XCircle size={24} />
                    )}
                    <span className="font-semibold">{notification.message}</span>
                </div>
            )}

            {/* Form */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                    <p className="font-semibold flex items-center gap-2"><Layers3 size={16} /> Quy trình mới</p>
                    <p className="mt-2">Bước 1 tạo sản phẩm cha. Bước 2 thêm SKU/giá/ảnh/tồn kho ở màn hình quản lý biến thể.</p>
                </div>
                <ProductForm onSubmit={handleSubmit} isLoading={isLoading} />
            </div>
        </div>
    );
}