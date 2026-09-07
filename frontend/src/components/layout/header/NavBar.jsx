import { ChevronDown, Clock, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCategories } from "../../../features/products/api/categoryApi";

const navItems = [
  { label: "Bộ sưu tập", path: "/collections" },
  { label: "Câu hỏi thường gặp", path: "/faq" },
];

export default function NavBar({ offsetTop = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        setCategories(Array.isArray(list) ? list.filter((c) => c.isActive !== false).slice(0, 8) : []);
      })
      .catch(() => setCategories([]));
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  };

  return (
    <div
      className="sticky z-[40] border-b border-gray-200 bg-white"
      style={{ top: `${offsetTop}px` }}
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        {/* Category dropdown */}
        <div className="group relative">
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
          >
            <Menu size={16} />
            <span>Danh mục</span>
            <ChevronDown size={14} />
          </button>
          <div className="invisible absolute left-0 z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white py-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleNavigate(`/products?categoryId=${cat.id}`)}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  {cat.name}
                </button>
              ))
            ) : (
              <p className="px-4 py-2.5 text-sm text-gray-400">Đang tải...</p>
            )}
          </div>
        </div>

        {/* Nav links */}
        <ul className="hidden flex-1 justify-center gap-6 text-sm font-medium md:flex">
          {navItems.map((item) => (
            <li
              key={item.path}
              onClick={() => handleNavigate(item.path)}
              className={`cursor-pointer border-b-2 border-transparent pb-1 transition ${
                location.pathname === item.path
                  ? "border-blue-600 text-blue-600"
                  : "text-gray-600 hover:border-blue-400 hover:text-blue-600"
              }`}
            >
              {item.label}
            </li>
          ))}
        </ul>

        {/* Hours badge */}
        <div className="hidden items-center gap-1.5 text-xs text-gray-500 md:flex">
          <Clock size={13} className="text-blue-600" />
          <span className="font-medium">09:00 – 22:00</span>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 md:hidden"
        >
          <Menu size={16} />
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 md:hidden animate-fade-in-down">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition ${
                  location.pathname === item.path
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.label}
              </li>
            ))}
          </ul>
          {categories.length > 0 && (
            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="mb-2 text-xs font-semibold text-gray-500">DANH MỤC</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleNavigate(`/products?categoryId=${cat.id}`)}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
