import React from "react";
import { MessageSquareText, AlertCircle, Send } from "lucide-react";

export default function ProductCommentSection({
  comments,
  commentText,
  onCommentTextChange,
  onSubmitComment,
  commentSubmitting,
  commentError,
  isLoggedIn,
  isCustomer,
  currentUserId,
  onDeleteComment,
  onNavigateLogin,
  resolveApiUrl,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
          <MessageSquareText size={20} className="text-blue-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Bình luận</h3>
          <p className="text-sm text-slate-500">Không cần mua hàng — bình luận thoải mái</p>
        </div>
      </div>

      {/* Comment Form */}
      <div className="space-y-3">
        <textarea
          value={commentText}
          onChange={(e) => onCommentTextChange(e.target.value)}
          rows={3}
          placeholder={
            isLoggedIn && isCustomer
              ? "Chia sẻ cảm nhận, câu hỏi hoặc góp ý của bạn..."
              : "Đăng nhập để viết bình luận"
          }
          disabled={!isLoggedIn || !isCustomer || commentSubmitting}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition resize-none"
        />
        {!isLoggedIn && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
            <p className="text-xs text-blue-800">
              Bạn cần đăng nhập để gửi bình luận.
            </p>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="mt-2 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              Đăng nhập để bình luận
            </button>
          </div>
        )}
        {commentError && (
          <p className="text-sm text-rose-500 flex items-center gap-1">
            <AlertCircle size={14} /> {commentError}
          </p>
        )}
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Bình luận không giới hạn — ai cũng có thể bình luận.
          </p>
          <button
            onClick={onSubmitComment}
            disabled={commentSubmitting || !commentText.trim()}
            className={`rounded-xl px-5 py-2 text-sm font-bold transition flex items-center gap-2 ${
              commentSubmitting || !commentText.trim()
                ? "cursor-not-allowed bg-slate-200 text-slate-400"
                : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            }`}
          >
            <Send size={15} />
            {commentSubmitting ? "Đang gửi..." : "Gửi bình luận"}
          </button>
        </div>
      </div>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="mt-8 space-y-4">
          <h4 className="text-sm font-bold text-slate-600 uppercase tracking-wide">
            Tất cả bình luận ({comments.length})
          </h4>
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {comment.userAvatar ? (
                    <img
                      src={resolveApiUrl(comment.userAvatar)}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {(comment.userName || "U")[0]?.toUpperCase()}
                    </div>
                  )}
                  <div>
                    <span className="text-sm font-semibold text-slate-800">
                      {comment.userName || "Khách hàng"}
                    </span>
                    <span className="ml-2 text-xs text-slate-400">
                      {comment.createDate
                        ? new Date(comment.createDate).toLocaleString("vi-VN")
                        : ""}
                    </span>
                  </div>
                </div>
                {String(comment.userId) === String(currentUserId) && comment.canDelete && (
                  <button
                    type="button"
                    onClick={() => onDeleteComment(comment.id)}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-600"
                  >
                    Xóa
                  </button>
                )}
              </div>
              <p className="text-sm text-slate-700 pl-11 leading-relaxed">{comment.content}</p>

              {/* Staff Reply */}
              {comment.staffReply && (
                <div className="ml-11 mt-2 rounded-lg border border-blue-100 bg-blue-50/70 p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-bold text-blue-700">ToyToiShop</span>
                    <span className="rounded bg-blue-600 px-1 py-0.2 text-[9px] font-bold text-white uppercase tracking-wider">
                      Shop
                    </span>
                    {comment.staffRepliedAt && (
                      <span className="text-[10px] text-slate-400">
                        {new Date(comment.staffRepliedAt).toLocaleString("vi-VN")}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{comment.staffReply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-center text-sm text-slate-400 py-4 border-t border-slate-100">
          Chưa có bình luận nào. Hãy là người đầu tiên đặt câu hỏi hoặc cảm nhận!
        </p>
      )}
    </div>
  );
}
