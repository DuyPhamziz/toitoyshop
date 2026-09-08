import React from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../../app/providers/useApp";
import LazyImage from "../../../shared/components/Media/LazyImage";
import { resolveProductImageUrl, getProductFallbackImage } from "../../../shared/utils/imageUtils";
import FavoritesRecommendations from "./FavoritesRecommendations";

export default function Favorites() {
  const { favorites, removeFromFavorites, addToCart, isLoggedIn } = useApp();
  const navigate = useNavigate();

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="neo-panel rounded-2xl p-12">
            <Heart size={64} className="mx-auto mb-6 text-rose-300" />
            <h2 className="mb-4 text-2xl font-bold text-slate-900">Vui lòng đăng nhập</h2>
            <p className="mb-8 text-slate-600">Bạn cần đăng nhập để xem danh sách yêu thích.</p>
            <button onClick={() => navigate("/login")} className="neo-btn px-8 py-3 text-sm uppercase tracking-wide">
              Đăng nhập
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="neo-panel rounded-2xl p-12">
            <Heart size={64} className="mx-auto mb-6 text-rose-300" />
            <h2 className="mb-4 text-2xl font-bold text-slate-900">Chưa có sản phẩm yêu thích</h2>
            <p className="mb-8 text-slate-600">Hãy thêm sản phẩm để lưu lại và mua nhanh hơn.</p>
            <button onClick={() => navigate("/products")} className="neo-btn px-8 py-3 text-sm uppercase tracking-wide">
              Khám phá sản phẩm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4">
        <h1 className="mb-8 text-3xl font-extrabold uppercase text-slate-900">Sản phẩm yêu thích</h1>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {favorites.map((product) => (
            <div key={product.id} className="neo-panel overflow-hidden rounded-2xl">
              <div className="relative aspect-square overflow-hidden bg-slate-100">
                <LazyImage
                  src={resolveProductImageUrl(product)}
                  alt={product.name}
                  placeholder={getProductFallbackImage(product)}
                  className="h-full w-full object-cover transition hover:scale-110"
                />
                <button
                  onClick={() => removeFromFavorites(product.id)}
                  className="absolute right-3 top-3 rounded-full border border-rose-300/50 bg-white/90 p-2 text-rose-500 transition hover:bg-rose-50"
                >
                  <Heart size={18} fill="currentColor" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="mb-2 line-clamp-2 font-semibold text-slate-900">{product.name}</h3>
                <p className="mb-4 text-lg font-bold text-emerald-600">{Number(product?.price || 0).toLocaleString("vi-VN")} đ</p>
                <button
                  onClick={() => addToCart(product)}
                  className="neo-btn flex w-full items-center justify-center gap-2 py-2.5 text-sm uppercase tracking-wide"
                >
                  <ShoppingBag size={18} />
                  Thêm vào giỏ
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <FavoritesRecommendations
            favoriteProductIds={favorites.map((product) => product.id).filter(Boolean)}
          />
        </div>
      </div>
    </div>
  );
}
