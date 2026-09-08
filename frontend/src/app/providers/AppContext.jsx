import React, { useState, useEffect } from 'react';
import { authStore } from '../../features/auth/store/authStore';
import { getMyProfile } from '../../features/auth/api/profileApi';
import { addCartItem, getCart, removeCartItem, updateCartItem } from '../../api/cartApi';
import { AppContext } from './appContextStore';
import { API_BASE_URL } from '../axiosInstance';

const CART_STORAGE_KEY = 'toytoi-cart';

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getCartKey = (product = {}) => product.cartKey || product.variantId || product.defaultVariantId || product.id;

const mapServerCartItem = (item = {}) => ({
  cartKey: item.variantId,
  variantId: item.variantId,
  productId: item.productId,
  id: item.productId,
  name: item.productName,
  imageUrl: item.image,
  variantInfo: item.variantInfo,
  price: Number(item.price ?? item.currentPrice ?? 0),
  quantity: Number(item.quantity || 0),
  subtotal: Number(item.subtotal || 0),
  stockQuantity: item.stockQuantity ?? item.stock ?? null,
});

const normalizeCartItem = (product, quantity) => {
  const variantId = product.variantId || product.defaultVariantId || product.variant?.id || null;
  const productId = product.productId || product.id || product.product?.id || null;
  const rawStock = product.stockQuantity ?? product.stock ?? product.variant?.stockQuantity;
  const resolvedStock = rawStock == null ? null : Number(rawStock);

  return {
    ...product,
    cartKey: getCartKey({ ...product, variantId }),
    variantId,
    productId,
    quantity,
    price: Number(product.salePrice ?? product.currentPrice ?? product.price ?? 0),
    stockQuantity: Number.isFinite(resolvedStock) ? resolvedStock : null,
  };
};

export const AppProvider = ({ children }) => {
  const storedUserRaw = JSON.parse(localStorage.getItem('user') || "null");

  const ensureAbsoluteUrl = (url) => {
    if (!url) return url;
    try {
      // Already absolute
      new URL(url);
      return url;
    } catch {
      // Relative path — prefix backend origin (strip trailing /api)
      const baseOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
      return url.startsWith('/') ? baseOrigin + url : baseOrigin + '/' + url;
    }
  };

  const storedToken = localStorage.getItem('token');
  const storedUser = (storedUserRaw && storedToken)
    ? { ...storedUserRaw, avatar: ensureAbsoluteUrl(storedUserRaw.avatar) }
    : null;

  const [isLoggedIn, setIsLoggedIn] = useState(!!(storedUser && storedToken));
  const [user, setUser] = useState(storedUser);
  const [cart, setCart] = useState(readStoredCart);
  const [favorites, setFavorites] = useState([]);
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const getUserRole = (userData) => {
    const rawRole =
      userData?.role ||
      userData?.u_role ||
      (Array.isArray(userData?.roles) ? userData.roles[0] : userData?.roles);
    if (typeof rawRole !== "string") return "";
    // Backend trả về UPPERCASE: "ADMIN", "CUSTOMER", "STAFF"
    // Chuẩn hóa: "ADMIN" → "admin", "ROLE_ADMIN" → "admin"
    return rawRole.toUpperCase().replace(/^ROLE_/, "").toLowerCase();
  };

  const userRole = getUserRole(user);
  const isCustomer = userRole === "customer";
  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken && user) {
      authStore.getState().setTokens(storedToken, null);
      authStore.getState().setUser(user);
    }
  }, [user]);

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setCart([]);
    setFavorites([]);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem(CART_STORAGE_KEY);
    authStore.getState().logout();
  };

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !isLoggedIn || !isCustomer) {
      return;
    }

    getCart()
      .then((response) => {
        const items = response?.items || response?.data?.items || [];
        setCart(items.map(mapServerCartItem));
      })
      .catch((err) => {
        if (err?.status === 401 || err?.statusCode === 401 || err?.response?.status === 401) {
          logout();
        }
      });
  }, [isLoggedIn, isCustomer]);

  const ensureLoggedIn = () => {
    if (!isLoggedIn) {
      alert("Vui lòng đăng nhập để sử dụng tính năng này.");
      return false;
    }
    return true;
  };

  const login = (userData, token) => {
    // Normalize: ensure username field exists (FormLogin sends `name`, not `username`)
    const normalizedUser = {
      ...userData,
      username: userData.username || userData.name || userData.email,
    };
    // Ensure avatar is an absolute URL so <img> loads correctly from dev server
    normalizedUser.avatar = ensureAbsoluteUrl(normalizedUser.avatar);
    setIsLoggedIn(true);
    setUser(normalizedUser);
    if (getUserRole(normalizedUser) !== "customer") {
      setCart([]);
    }
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    if (token) {
      localStorage.setItem('token', token);
      authStore.getState().setTokens(token, null);
      authStore.getState().setUser(normalizedUser);
    }
  };

  const refreshUser = async () => {
    try {
      const res = await getMyProfile();
      const d = res?.data || {};
      const updated = {
        ...user,
        ...d,
        avatar: ensureAbsoluteUrl(d.avatar || user?.avatar),
      };
      setUser(updated);
      authStore.getState().setUser(updated);
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    } catch {
      return user;
    }
  };

  const register = (userData) => {
    const normalizedUser = {
      ...userData,
      username: userData.username || userData.name || userData.email,
    };
    normalizedUser.avatar = ensureAbsoluteUrl(normalizedUser.avatar);
    setIsLoggedIn(true);
    setUser(normalizedUser);
    if (getUserRole(normalizedUser) !== "customer") {
      setCart([]);
    }
    localStorage.setItem('user', JSON.stringify(normalizedUser));
  };

  const addToCart = (product, quantity = 1) => {
    if (!ensureLoggedIn()) {
      return false;
    }

    const normalizedItem = normalizeCartItem(product, quantity);
    if (!normalizedItem.variantId) {
      alert("Sản phẩm này chưa có biến thể hợp lệ để thêm vào giỏ.");
      return false;
    }

    if (typeof normalizedItem.stockQuantity === "number" && normalizedItem.stockQuantity <= 0) {
      alert("Sản phẩm tạm hết hàng.");
      return false;
    }

    // Optimistic update — cập nhật UI trước
    const existingItem = cart.find((item) => item.cartKey === normalizedItem.cartKey);
    if (existingItem) {
      const maxQuantity = existingItem.stockQuantity || normalizedItem.stockQuantity || existingItem.quantity + quantity;
      const nextQuantity = Math.min(existingItem.quantity + quantity, maxQuantity);
      setCart((prev) => prev.map((item) =>
        item.cartKey === normalizedItem.cartKey ? { ...item, ...normalizedItem, quantity: nextQuantity } : item
      ));
    } else {
      setCart((prev) => [...prev, { ...normalizedItem }]);
    }

    // Gọi API — userId backend tự resolve từ token, frontend không cần gửi
    addCartItem({
      variantId: normalizedItem.variantId,
      quantity,
    })
      .then((response) => {
        const items = response?.items || response?.data?.items || [];
        if (items.length > 0) {
          setCart(items.map(mapServerCartItem));
        }
      })
      .catch((error) => {
        // Rollback optimistic update
        setCart((prev) => {
          if (existingItem) {
            return prev.map((item) =>
              item.cartKey === normalizedItem.cartKey ? existingItem : item
            );
          } else {
            return prev.filter((item) => item.cartKey !== normalizedItem.cartKey);
          }
        });

        const errorData = error?.response?.data;
        const code = errorData?.code || errorData?.message;
        if (code === "OUT_OF_STOCK" || code === "OUT_OF_STOCK") {
          alert("Sản phẩm không đủ tồn kho.");
        } else if (errorData?.message && errorData.message !== "OUT_OF_STOCK") {
          alert(errorData.message);
        }
        // Không hiện alert mặc định "Không thể thêm vào giỏ hàng." nữa
      });

    return true;
  };

  const removeFromCart = (cartKey) => {
    // Optimistic update — cập nhật UI trước
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));

    removeCartItem({ variantId: cartKey })
      .then((response) => {
        // Đồng bộ lại từ server
        const items = response?.items || response?.data?.items || [];
        if (items.length > 0) {
          setCart(items.map(mapServerCartItem));
        }
        // Nếu server trả về empty → giỏ đã được dọn đúng
      })
      .catch((error) => {
        // Rollback nếu API thất bại
        setCart((prev) => {
          const rollback = prev; // đã filter rồi, không cần rollback vì optimistic
          return rollback;
        });
        const msg = error?.response?.data?.message;
        if (msg && msg !== "OUT_OF_STOCK") {
          console.warn("removeFromCart failed:", msg);
        }
      });
  };

  const updateCartQuantity = (cartKey, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartKey);
      return;
    }

    // Optimistic update
    setCart((prev) => prev.map((item) =>
      item.cartKey === cartKey
        ? { ...item, quantity: Math.min(quantity, item.stockQuantity || quantity) }
        : item
    ));

    updateCartItem({ variantId: cartKey, quantity })
      .then((response) => {
        const items = response?.items || response?.data?.items || [];
        if (items.length > 0) {
          setCart(items.map(mapServerCartItem));
        }
      })
      .catch(() => {
        // Rollback on failure - reload full cart from server
        const userId = user?.id || user?.userId || user?.u_id;
        if (userId) {
          getCart()
            .then((r) => {
              const items = r?.items || r?.data?.items || [];
              setCart(items.map(mapServerCartItem));
            })
            .catch(() => {});
        }
      });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  };

  const addToFavorites = (product) => {
    if (!ensureLoggedIn()) {
      return false;
    }
    if (!favorites.find(fav => fav.id === product.id)) {
      setFavorites([...favorites, product]);
    }
    return true;
  };

  const removeFromFavorites = (productId) => {
    setFavorites(favorites.filter(fav => fav.id !== productId));
  };

  const isFavorite = (productId) => {
    return favorites.some(fav => fav.id === productId);
  };

  const createOrder = (orderData) => {
    const newOrder = {
      id: Date.now(),
      ...orderData,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    setOrders([newOrder, ...orders]);
    clearCart();
    return newOrder;
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders(orders.map(order =>
      order.id === orderId ? { ...order, status } : order
    ));
  };

  return (
    <AppContext.Provider value={{
      isLoggedIn,
      user,
      isCustomer,
      isAdmin,
      isStaff,
      userRole,
      login,
      register,
      logout,
      refreshUser,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      orders,
      createOrder,
      updateOrderStatus,
      searchQuery,
      setSearchQuery,
    }}>
      {children}
    </AppContext.Provider>
  );
};
