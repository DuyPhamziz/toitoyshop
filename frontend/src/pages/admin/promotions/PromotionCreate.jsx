import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PromotionForm from "./PromotionForm";
import { createPromotion } from "../../../features/admin/api/promotionApi";
import { notificationService } from "../../../services/notificationService";

export default function PromotionCreate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (payload) => {
    try {
      setLoading(true);
      await createPromotion(payload);
      notificationService.success("Tạo khuyến mãi thành công");
      navigate("/staff/promotions");
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Tạo khuyến mãi thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tạo khuyến mãi</h1>
        <p className="text-sm text-gray-500">Thiết lập chương trình giảm giá mới cho cửa hàng</p>
      </div>

      <PromotionForm
        loading={loading}
        onSubmit={handleSubmit}
        submitLabel="Lưu chương trình"
      />
    </div>
  );
}
