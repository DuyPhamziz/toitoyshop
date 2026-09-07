import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCheck, MessageSquareWarning, Trash2, RefreshCw } from "lucide-react";
import {
  deleteComment,
  getModerationComments,
  getUnreadCommentCount,
  markCommentAsRead,
  replyToComment,
} from "../../../api/communityApi";
import { useApp } from "../../../app/providers/useApp";

export default function CommentModeration() {
  const { user } = useApp();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [submittingReplyId, setSubmittingReplyId] = useState("");

  const userId = user?.id || user?.userId || user?.u_id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [pageData, countData] = await Promise.all([
        getModerationComments({ unreadOnly, page, size: 20 }),
        getUnreadCommentCount(),
      ]);

      setItems(Array.isArray(pageData?.content) ? pageData.content : []);
      setTotalPages(Math.max(Number(pageData?.totalPages || 1), 1));
      setUnreadCount(Number(countData || 0));
    } catch (err) {
      setError(err?.response?.data?.message || "Không tải được danh sách bình luận.");
      setItems([]);
      setUnreadCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, unreadOnly]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pageLabel = useMemo(() => `${page + 1}/${totalPages}`, [page, totalPages]);

  const handleMarkRead = async (commentId) => {
    await markCommentAsRead(commentId);
    await fetchData();
  };

  const handleDelete = async (commentId) => {
    await deleteComment({ commentId, userId });
    await fetchData();
  };

  const handleChangeReply = (commentId, value) => {
    setReplyDrafts((prev) => ({ ...prev, [commentId]: value }));
  };

  const handleReply = async (commentId) => {
    const reply = (replyDrafts[commentId] || "").trim();
    if (!reply) {
      return;
    }

    try {
      setSubmittingReplyId(commentId);
      await replyToComment({ commentId, reply });
      setReplyDrafts((prev) => ({ ...prev, [commentId]: "" }));
      await fetchData();
    } catch (err) {
      setError(err?.response?.data?.message || "Không gửi được phản hồi cho bình luận.");
    } finally {
      setSubmittingReplyId("");
    }
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] p-6 text-[#0F172A]">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-semibold text-[#0369A1]">
                <MessageSquareWarning size={14} /> Kiểm duyệt bình luận
              </p>
              <h1 className="mt-2 text-2xl font-black text-[#0F172A]">Bình luận cần xử lý</h1>
              <p className="mt-1 text-sm text-[#334155]">Bạn có {unreadCount} bình luận chưa đọc cần duyệt.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUnreadOnly((prev) => !prev)}
                className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:border-[#0284C7]"
              >
                {unreadOnly ? "Đang lọc: Chưa đọc" : "Đang lọc: Tất cả"}
              </button>
              <button
                type="button"
                onClick={fetchData}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369A1]"
              >
                <RefreshCw size={14} /> Làm mới
              </button>
            </div>
          </div>
        </header>

        {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        <section className="space-y-3">
          {loading && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center text-[#475569]">
              Đang tải bình luận...
            </div>
          )}

          {!loading && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-6 text-center text-[#475569]">
              Không có bình luận nào trong danh sách hiện tại.
            </div>
          )}

          {!loading && items.map((comment) => (
            <article key={comment.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">{comment.userName || "Người dùng"}</p>
                  <p className="text-xs text-[#334155]">Sản phẩm: {comment.productName || "-"}</p>
                  <p className="text-xs text-[#64748B]">{comment.createDate ? new Date(comment.createDate).toLocaleString("vi-VN") : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!comment.isReadByStaff && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(comment.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                    >
                      <CheckCheck size={14} /> Đánh dấu đã đọc
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(comment.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#1E293B]">{comment.content}</p>

              {comment.staffReply && (
                <div className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2">
                  <p className="text-xs font-semibold text-[#1D4ED8]">
                    Phản hồi staff {comment.staffRepliedBy ? `(${comment.staffRepliedBy})` : ""}
                  </p>
                  <p className="mt-1 text-sm text-[#1E3A8A]">{comment.staffReply}</p>
                </div>
              )}

              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={replyDrafts[comment.id] ?? ""}
                  onChange={(e) => handleChangeReply(comment.id, e.target.value)}
                  placeholder="Nhập phản hồi cho bình luận này..."
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={submittingReplyId === comment.id || !(replyDrafts[comment.id] || "").trim()}
                  onClick={() => handleReply(comment.id)}
                  className="rounded-lg bg-[#0EA5E9] px-3 py-2 text-sm font-semibold text-white hover:bg-[#0284C7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingReplyId === comment.id ? "Đang gửi..." : comment.staffReply ? "Cập nhật phản hồi" : "Phản hồi"}
                </button>
              </div>
            </article>
          ))}
        </section>

        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Trước
          </button>
          <span className="text-sm text-[#475569]">Trang {pageLabel}</span>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sau
          </button>
        </footer>
      </div>
    </div>
  );
}
