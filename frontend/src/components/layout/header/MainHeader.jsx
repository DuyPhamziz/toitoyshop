import {
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  User,
  X,
  ChevronDown,
  Sparkles,
  Grid,
  Wallet,
} from "lucide-react";
import { forwardRef, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../../app/providers/useApp";
import { searchProducts } from "../../../features/products/api/productApi";
import { getCategories } from "../../../features/products/api/categoryApi";
import { API_BASE_URL } from "../../../app/axiosInstance";

const primaryMenuItems = [
  { label: "Trang chủ", path: "/" },
  { label: "Cửa hàng", path: "/products" },
  { label: "Bộ sưu tập", path: "/collections" },
  { label: "Khuyến mãi", path: "/promotions" },
];

const MainHeader = forwardRef(function MainHeader({ offsetTop = 0 }, ref) {
  const { isLoggedIn, isAdmin, isStaff, user, logout, cart, favorites, searchQuery, setSearchQuery } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [categories, setCategories] = useState([]);
  const blurTimerRef = useRef(null);
  const searchAbortRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getCategories()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        setCategories(Array.isArray(list) ? list.filter((c) => c.isActive !== false) : []);
      })
      .catch(() => setCategories([]));
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate("/");
  };

  const handleSelectSuggestion = (product) => {
    const keyword = product?.name || "";
    setSearchQuery(keyword);
    setIsSuggestionsOpen(false);
    setMobileMenuOpen(false);
    navigate(`/products?q=${encodeURIComponent(keyword)}`);
  };

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      setSuggestions([]);
      setIsSuggestionsOpen(false);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      const controller = new AbortController();
      searchAbortRef.current = controller;
      setIsSearching(true);

      try {
        const payload = await searchProducts({ keyword: query, page: 0, size: 6 }, controller.signal);
        const items = Array.isArray(payload) ? payload : payload?.content || payload?.data || [];
        setSuggestions(items.slice(0, 6));
        setIsSuggestionsOpen(true);
      } catch (error) {
        if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
          setSuggestions([]);
          setIsSuggestionsOpen(true);
        }
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const renderSuggestions = () => {
    if (!isSuggestionsOpen || !searchQuery.trim()) return null;
    return (
      <div
        className="absolute right-0 top-full z-[100] mt-2 w-[420px] max-w-[90vw] md:w-[480px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl divide-y divide-gray-100 animate-fade-in-down"
        onMouseDown={(e) => e.preventDefault()}
      >
        {isSearching ? (
          <div className="flex items-center gap-2 px-4 py-4 text-sm text-gray-500">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <span>Đang tìm kiếm sản phẩm...</span>
          </div>
        ) : suggestions.length > 0 ? (
          <div className="max-h-[380px] overflow-y-auto divide-y divide-gray-50">
            {suggestions.map((product) => (
              <button
                key={product.id || product.name}
                type="button"
                onMouseDown={(e) => { e.preventDefault(); handleSelectSuggestion(product); }}
                className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-blue-50/60"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-gray-100 object-cover bg-gray-50"
                    />
                  ) : (
                    <div className="h-12 w-12 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 font-bold text-xs">
                      ToyToi
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition">
                      {product.name}
                    </p>
                    <p className="truncate text-xs text-gray-400 mt-0.5">
                      {product.category?.name || "Đồ chơi cao cấp"}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right pl-2">
                  <span className="text-sm font-bold text-blue-600 block">
                    {product.price ? `${Number(product.price).toLocaleString("vi-VN")} đ` : ""}
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="px-4 py-8 text-center text-gray-500">
            <Search className="mx-auto mb-2 h-8 w-8 text-gray-300" />
            <p className="text-sm font-medium text-gray-700">Không tìm thấy sản phẩm nào phù hợp.</p>
            <p className="text-xs text-gray-400 mt-1">Thử tìm kiếm với từ khóa khác xem sao</p>
          </div>
        )}

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setIsSuggestionsOpen(false);
            const keyword = searchQuery.trim();
            navigate(keyword ? `/products?q=${encodeURIComponent(keyword)}` : "/products");
          }}
          className="w-full bg-gray-50 px-4 py-3 text-center text-xs font-bold text-blue-600 transition hover:bg-blue-100/70"
        >
          Xem tất cả kết quả cho "{searchQuery.trim()}" →
        </button>
      </div>
    );
  };

  return (
    <div
      ref={ref}
      className="sticky top-0 z-[90] border-b border-gray-200 bg-white shadow-sm"
      style={{ top: `${offsetTop}px` }}
    >
      <div className="mx-auto max-w-7xl px-4 py-3 md:px-6">
        <div className="flex items-center justify-between gap-4">

          {/* Logo */}
          <button
            type="button"
            className="flex-shrink-0 text-left"
            onClick={() => handleNavigate("/")}
          >
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
              Toy<span className="text-blue-600">Toi</span>
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
              Cửa hàng đồ chơi uy tín
            </p>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => handleNavigate("/")}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                location.pathname === "/"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              Trang chủ
            </button>

            <button
              onClick={() => handleNavigate("/products")}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                location.pathname === "/products" && !location.search.includes("categoryId")
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              Cửa hàng
            </button>

            {/* Category Dropdown */}
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 hover:text-blue-600 transition-all duration-200"
              >
                <Grid size={16} className="text-blue-600" />
                <span>Danh mục</span>
                <ChevronDown size={14} className="text-gray-400 group-hover:text-blue-600 transition-transform group-hover:rotate-180" />
              </button>
              <div className="invisible absolute left-0 top-full z-[100] mt-1.5 w-60 rounded-2xl border border-gray-100 bg-white py-2 shadow-xl opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleNavigate(`/products?categoryId=${cat.id}`)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-2.5 text-xs text-gray-400">Tất cả sản phẩm</p>
                )}
              </div>
            </div>

            <button
              onClick={() => handleNavigate("/collections")}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                location.pathname === "/collections"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              Bộ sưu tập
            </button>

            <button
              onClick={() => handleNavigate("/promotions")}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                location.pathname === "/promotions"
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
              }`}
            >
              Khuyến mãi
            </button>
          </nav>

          {/* Search bar */}
          <div className="relative hidden max-w-sm flex-1 md:flex lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim() && setIsSuggestionsOpen(true)}
              onBlur={() => {
                clearTimeout(blurTimerRef.current);
                blurTimerRef.current = setTimeout(() => setIsSuggestionsOpen(false), 150);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery?.trim()) {
                  navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
              className="w-full rounded-full border-2 border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {renderSuggestions()}
          </div>

          {/* Icon Actions */}
          <div className="flex items-center gap-2">
            {/* Favorites */}
            <button
              onClick={() => handleNavigate("/favorites")}
              className="relative rounded-full p-2.5 text-gray-600 transition hover:bg-gray-100 hover:text-blue-600"
              title="Yêu thích"
            >
              <Heart size={22} />
              {favorites.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
                  {favorites.length > 9 ? "9+" : favorites.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => handleNavigate("/cart")}
              className="relative rounded-full p-2.5 text-gray-600 transition hover:bg-gray-100 hover:text-blue-600"
              title="Giỏ hàng"
            >
              <ShoppingCart size={22} />
              {cart.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
                  {cart.length > 9 ? "9+" : cart.length}
                </span>
              )}
            </button>

            {/* User */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-full border-2 border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:border-blue-300 hover:shadow-md"
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar.startsWith('http') ? user.avatar : API_BASE_URL.replace(/\/api\/?$/, '') + user.avatar}
                      alt={user?.username || user?.name || 'Avatar'}
                      className="h-8 w-8 rounded-full object-cover"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatar-placeholder.svg'; }}
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                      {(user?.username?.[0] || user?.name?.[0] || "U").toUpperCase()}
                    </div>
                  )}
                  <span className="hidden md:inline max-w-[100px] truncate">
                    {user?.username || user?.name || "Tài khoản"}
                  </span>
                  <ChevronDown size={16} className="text-gray-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full z-[100] mt-2 w-64 rounded-2xl border border-gray-200 bg-white py-2 shadow-xl animate-fade-in-down">
                    <div className="border-b border-gray-100 px-4 py-3">
                      <p className="font-semibold text-gray-900">{user?.username || user?.name}</p>
                      <p className="truncate text-sm text-gray-500">{user?.email}</p>
                    </div>
                    {isStaff && (
                      <button
                        onClick={() => { navigate("/staff/dashboard"); setUserMenuOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <Package size={18} className="text-blue-600" /> Quản lý cửa hàng
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        onClick={() => { navigate("/admin/dashboard"); setUserMenuOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <Sparkles size={18} className="text-pink-500" /> Trang quản trị
                      </button>
                    )}
                    <button
                      onClick={() => { navigate("/orders"); setUserMenuOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <Package size={18} className="text-blue-600" /> Đơn hàng của tôi
                    </button>
                    <button
                      onClick={() => { navigate("/wallet"); setUserMenuOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <Wallet size={18} className="text-rose-500" /> Ví ToyToiShop
                    </button>
                    <button
                      onClick={() => { navigate("/account"); setUserMenuOpen(false); }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                      >
                        <User size={18} className="text-blue-600" /> Thông tin tài khoản
                    </button>
                    <div className="my-1 border-t border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handleNavigate("/login")}
                  className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-blue-600"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => handleNavigate("/register")}
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 shadow-md hover:shadow-lg"
                >
                  Đăng ký
                </button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-full p-2.5 text-gray-600 transition hover:bg-gray-100 lg:hidden"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="relative mt-3 md:hidden">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full border-2 border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-base text-gray-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <div className="mt-4 flex flex-col gap-2 border-t border-gray-200 pt-4 lg:hidden animate-fade-in-down">
            {primaryMenuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`rounded-xl px-4 py-3 text-left font-medium transition ${
                  location.pathname === item.path
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </button>
            ))}
            {!isLoggedIn && (
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => handleNavigate("/login")}
                  className="flex-1 rounded-xl border-2 border-gray-200 py-3 text-center font-medium text-gray-700 transition hover:border-blue-300"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => handleNavigate("/register")}
                  className="flex-1 rounded-xl bg-blue-600 py-3 text-center font-medium text-white transition hover:bg-blue-700"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default MainHeader;
