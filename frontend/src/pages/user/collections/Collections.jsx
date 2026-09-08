import { useEffect, useMemo, useState } from "react";
import { BookOpen, Gift, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../../../features/products/api/categoryApi";

const guideTemplates = [
  {
    title: "Chọn quà theo độ tuổi",
    content: "Gợi ý nhanh các bộ đồ chơi phù hợp từng độ tuổi.",
    icon: <Gift size={22} />,
  },
  {
    title: "Dành cho người mới",
    content: "Bắt đầu với bộ sưu tập cơ bản và dễ chơi nhất.",
    icon: <Sparkles size={22} />,
  },
  {
    title: "Góc phụ huynh",
    content: "Mẹo chọn đồ chơi an toàn và bổ ích cho bé.",
    icon: <BookOpen size={22} />,
  },
];

const CATEGORY_GRADIENTS = [
  "from-cyan-100 to-emerald-100",
  "from-rose-100 to-orange-100",
  "from-violet-100 to-purple-100",
  "from-blue-100 to-cyan-100",
  "from-amber-100 to-yellow-100",
  "from-pink-100 to-rose-100",
];

export default function Collections() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data ?? [];
        setCategories(Array.isArray(list) ? list : []);
      })
      .catch(() => setCategories([]));
  }, []);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive !== false),
    [categories]
  );

  return (
    <div className="min-h-screen py-10 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-12 text-center">
          <span className="neo-chip">Bộ sưu tập</span>
          <h1 className="mt-4 text-3xl font-extrabold uppercase text-slate-900 md:text-4xl">
            Khám phá theo danh mục
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Chọn theo danh mục sản phẩm yêu thích để tìm đồ chơi phù hợp.
          </p>
        </div>

        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map((cat, index) => {
            const gradient = CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/products?categoryId=${cat.id}`)}
                className="neo-panel group overflow-hidden rounded-3xl text-left transition hover:-translate-y-1 hover:border-emerald-300/50"
              >
                <div className={`flex items-end justify-between bg-gradient-to-r ${gradient} p-6 text-slate-700 min-h-[140px]`}>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                      {cat.slug}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-slate-900">{cat.name}</h3>
                    {cat.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{cat.description}</p>
                    )}
                  </div>
                  <span className="ml-3 flex-shrink-0 rounded-full border border-cyan-300/50 bg-white/80 px-3 py-1 text-sm text-cyan-700 backdrop-blur-sm">
                    Xem ngay <ArrowRight size={14} className="inline" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {activeCategories.length === 0 && (
          <div className="mb-12 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
            <p className="text-lg font-medium">Chưa có danh mục nào.</p>
            <p className="mt-1 text-sm">Danh mục sản phẩm sẽ xuất hiện sau khi được thêm vào cơ sở dữ liệu.</p>
          </div>
        )}

        <div className="neo-panel rounded-3xl p-8 md:p-10">
          <h2 className="mb-6 text-2xl font-extrabold uppercase text-slate-900">Gợi ý nhanh</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {guideTemplates.map((guide) => (
              <div key={guide.title} className="rounded-2xl border border-cyan-200 bg-cyan-50 p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b2147] text-cyan-200">
                  {guide.icon}
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900">{guide.title}</h3>
                <p className="text-sm text-slate-600">{guide.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
