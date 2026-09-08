import { useEffect, useState } from "react";
import { BookOpen, Gift, Package, Truck, User, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../../features/products/api/categoryApi";

const FALLBACK_ICONS = [Gift, Package, Truck, Zap, BookOpen, User];
const GRADIENTS = [
  "from-[#2563EB] to-[#1E40AF]",
  "from-[#1E40AF] to-[#38BDF8]",
  "from-[#38BDF8] to-[#22D3EE]",
  "from-[#0EA5E9] to-[#38BDF8]",
  "from-[#2563EB] to-[#38BDF8]",
  "from-[#1E40AF] to-[#2563EB]",
];

export default function CategorySection() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories()
      .then((res) => {
        // Res is already unwrapped by axios interceptor → {success, message, data}
        // Extract data properly
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        setCategories(Array.isArray(list) ? list : []);
      })
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="bg-transparent py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-10 text-center">
            <span className="chip chip-accent">Danh mục</span>
            <h2 className="font-anime mt-3 text-3xl font-extrabold text-[#F1F5F9] md:text-4xl">Khám phá theo phong cách</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-36 rounded-2xl bg-[#1E293B] animate-pulse md:h-40" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const displayCats = categories.filter((c) => c.isActive !== false).slice(0, 6);

  return (
    <section className="bg-transparent py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 text-center">
          <span className="chip chip-accent">Danh mục</span>
          <h2 className="font-anime mt-3 text-3xl font-extrabold text-[#F1F5F9] md:text-4xl">Khám phá theo phong cách</h2>
          <p className="mx-auto mt-2 max-w-2xl text-[#CBD5E1]">
            Từ figure cao cấp, manga goods cho tới phụ kiện trưng bày, mọi danh mục đều được tuyển chọn cho fan anime.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 lg:grid-cols-6">
          {displayCats.length > 0 ? (
            displayCats.map((cat, index) => {
              const Icon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];
              const gradient = GRADIENTS[index % GRADIENTS.length];
              return (
                <button
                  key={cat.id}
                  onClick={() => navigate(`/products?categoryId=${cat.id}`)}
                  className="group flex h-36 flex-col items-center justify-center rounded-2xl border border-[#334155] bg-[#1E293B] p-4 transition duration-300 hover:-translate-y-1.5 hover:border-[#38BDF8]/65 hover:shadow-[0_14px_30px_rgba(56,189,248,0.20)] md:h-40"
                >
                  <div className={`mb-3 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} p-3 text-white shadow-sm transition group-hover:scale-110`}>
                    <Icon size={28} />
                  </div>
                  <h3 className="text-center text-sm font-bold text-[#F1F5F9]">{cat.name}</h3>
                </button>
              );
            })
          ) : (
            <p className="col-span-6 py-8 text-center text-[#CBD5E1]">Chưa có danh mục nào</p>
          )}
        </div>
      </div>
    </section>
  );
}
