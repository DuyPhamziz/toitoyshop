import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PromotionForm from "./PromotionForm";
import { getPromotionById, updatePromotion } from "../../../features/admin/api/promotionApi";
import { notificationService } from "../../../services/notificationService";

export default function PromotionEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState(null);

  useEffect(() => {
    getPromotionById(id)
      .then((data) => setInitialValues(data))
      .catch(() => notificationService.error("Không tải được dữ liệu khuyến mãi"));
  }, [id]);

  const handleSubmit = async (payload) => {
    try {
      setLoading(true);
      await updatePromotion(id, payload);
      notificationService.success("Cập nhật khuyến mãi thành công");
      navigate("/staff/promotions");
    } catch (error) {
      notificationService.error(error?.response?.data?.message || "Cập nhật khuyến mãi thất bại");
    } finally {
      setLoading(false);
    }
  };

  if (!initialValues) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-400">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Chỉnh sửa khuyến mãi
        </h1>
        <p className="text-sm text-gray-500">
          Điều chỉnh thời gian, mức giảm và phạm vi áp dụng
        </p>
      </div>

      <PromotionForm
        initialValues={initialValues}
        loading={loading}
        onSubmit={handleSubmit}
        submitLabel="Cập nhật chương trình"
      />
    </div>
  );
}
