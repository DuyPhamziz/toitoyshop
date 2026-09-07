import React from "react";
import { Star } from "lucide-react";

export default function ProductReviewSection({
  commentSummary,
  hasUserRated,
  isLoggedIn,
  isCustomer,
  commentRating,
  onSelectStar,
  onSubmitRating,
  ratingSubmitting,
  ratingError,
  ratings,
  currentUserId,
  onDeleteReview,
  onNavigateLogin,
  resolveApiUrl,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
          <Star size={20} className="text-amber-500 fill-amber-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Đánh giá sao</h3>
          <p className="text-sm text-slate-500">Cần đã nhận được hàng mới được đánh giá</p>
        </div>
      </div>

      {/* Rating summary + submit form */}
      <div className="grid gap-6 md:grid-cols-[auto_1fr] items-start">
        {/* Left: summary */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center min-w-[160px]">
          <p className="text-5xl font-black text-slate-900">
            {(commentSummary.averageRating || 0).toFixed(1)}
          </p>
          <div className="mt-1.5 flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={14}
                className={
                  star <= Math.round(commentSummary.averageRating || 0)
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }
              />
            ))}
          </div>
          <p className="mt-1 text-sm text-slate-500">{commentSummary.ratingCount} đánh giá</p>
        </div>

        {/* Right: rating form */}
        <div className="space-y-4">
          {hasUserRated ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white text-sm font-bold">
                ✓
              </div>
              <p className="text-sm font-semibold text-emerald-700">
                Bạn đã đánh giá sản phẩm này. Cảm ơn bạn!
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">
                  {isLoggedIn && isCustomer
                    ? "Chọn số sao để đánh giá sản phẩm:"
                    : "Đăng nhập để đánh giá sản phẩm"}
                </p>
                {!isLoggedIn && (
                  <button
                    type="button"
                    onClick={onNavigateLogin}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100"
                  >
                    Đăng nhập để đánh giá
                  </button>
                )}
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={`rating-star-${star}`}
                      type="button"
                      onClick={() =>
                        isLoggedIn && isCustomer ? onSelectStar(star) : onNavigateLogin()
                      }
                      disabled={!isLoggedIn || !isCustomer || ratingSubmitting}
                      className={`rounded-lg p-1 transition ${
                        !isLoggedIn || !isCustomer || ratingSubmitting
                          ? "cursor-not-allowed opacity-60"
                          : "hover:scale-110 cursor-pointer"
                      }`}
                    >
                      <Star
                        size={32}
                        className={
                          star <= commentRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    </button>
                  ))}
                  {commentRating > 0 && (
                    <span className="ml-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-sm font-semibold text-amber-700">
                      {commentRating} / 5 sao
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onSubmitRating(commentRating)}
                disabled={ratingSubmitting || commentRating === 0}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold transition ${
                  ratingSubmitting || commentRating === 0
                    ? "cursor-not-allowed bg-slate-200 text-slate-400"
                    : "bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                }`}
              >
                {ratingSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
              {ratingError && <p className="text-sm text-rose-500">{ratingError}</p>}
            </>
          )}
        </div>
      </div>

      {/* Rating list */}
      {ratings.length > 0 ? (
        <div className="mt-6 space-y-3">
          <h4 className="text-sm font-bold text-slate-600 uppercase tracking-wide">
            Danh sách đánh giá
          </h4>
          {ratings.map((rating) => (
            <div
              key={rating.id}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3"
            >
              {rating.userAvatar ? (
                <img
                  src={resolveApiUrl(rating.userAvatar)}
                  alt=""
                  className="h-9 w-9 rounded-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {(rating.userName || "U")[0]?.toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">
                    {rating.userName || "Khách hàng"}
                  </span>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={`${rating.id}-s-${i}`}
                        size={11}
                        className={
                          i < Number(rating.rating || 0)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">
                    {rating.createDate ? new Date(rating.createDate).toLocaleString("vi-VN") : ""}
                  </span>
                  {String(rating.userId) === String(currentUserId) && rating.canDelete && (
                    <button
                      type="button"
                      onClick={() => onDeleteReview(rating.id)}
                      className="text-xs font-semibold text-rose-400 hover:text-rose-600 ml-auto"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-center text-sm text-slate-400 py-4 border-t border-slate-100">
          Chưa có đánh giá sao nào cho sản phẩm này.
        </p>
      )}
    </div>
  );
}
