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
  Bell,
  Store,
} from "lucide-react";
import { forwardRef, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../../app/providers/useApp";
import { searchProducts } from "../../../features/products/api/productApi";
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
  const blurTimerRef = useRef(null);
  const searchAbortRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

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
        className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        onMouseDown={(e) => e.preventDefault()}
      >
        {isSearching ? (
          <div className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            Đang tìm...
          </div>
        ) : suggestions.length > 0 ? (
          suggestions.map((product) => (
            <button
              key={product.id || product.name}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); handleSelectSuggestion(product); }}
              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                {product.imageUrl && (
                  <img src={product.imageUrl} alt="" className="w-10 h-10 object-cover rounded-lg" />
                )}
                <div>
                  <span className="block font-medium text-gray-900">{product.name}</span>
                  <span className="block text-xs text-gray-500">{product.category?.name}</span>
                </div>
              </div>
              <span className="whitespace-nowrap text-sm font-semibold text-blue-600">
                {product.price ? `${Number(product.price).toLocaleString("vi-VN")} đ` : ""}
              </span>
            </button>
          ))
        ) : (
          <div className="px-4 py-6 text-center text-gray-500">
            <Search className="mx-auto mb-2 h-8 w-8 text-gray-300" />
            <p>Không tìm thấy sản phẩm nào.</p>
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
          className="w-full border-t border-gray-100 bg-gray-50 px-4 py-3 text-center font-medium text-blue-600 transition hover:bg-gray-100"
        >
          Xem tất cả kết quả →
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
            {primaryMenuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  location.pathname === item.path
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                }`}
              >
                {item.label}
              </button>
            ))}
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
                        onClick={() => { navigate("/staff/products"); setUserMenuOpen(false); }}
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
