import { ArrowLeft, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-amber-50 to-emerald-50 flex items-center">
      <div className="max-w-3xl mx-auto px-4 md:px-6 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 text-amber-700 mb-6">
          <Search size={32} />
        </div>
        <h1 className="text-4xl font-black text-gray-900 mb-3">Không tìm thấy trang</h1>
        <p className="text-gray-600 mb-6">
          Đường dẫn không tồn tại hoặc đã được di chuyển. Hãy quay về trang chủ hoặc tìm kiếm sản phẩm.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold"
          >
            Ve trang chu
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-bold inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> Quay lai
          </button>
        </div>
      </div>
    </div>
  );
}
