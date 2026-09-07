import React, { useEffect, useMemo, useState } from "react";
import {
  getAdminUsers,
  searchAdminUsers,
  lockAdminUser,
  unlockAdminUser,
  updateAdminUser,
} from "../../../features/admin/api/adminApi";

const ROLES = [
  { value: "admin", label: "Admin", color: "bg-purple-100 text-purple-700" },
  { value: "staff", label: "Staff", color: "bg-blue-100 text-blue-700" },
  { value: "customer", label: "Customer", color: "bg-gray-100 text-gray-600" },
];

const STATUS_CONFIG = {
  ACTIVE: { label: "Hoạt động", color: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  LOCKED: { label: "Bị khóa", color: "bg-red-50 text-red-700 border border-red-200" },
};

function RoleBadge({ role }) {
  const cfg = ROLES.find((r) => r.value === String(role || "").toLowerCase())
    || { label: role, color: "bg-gray-100 text-gray-600" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { label: status, color: "bg-gray-50 text-gray-500" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

export default function ManagerCustomer() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState({ username: "", email: "", status: "" });
  const [loading, setLoading] = useState(false);
  const [pendingRole, setPendingRole] = useState(null); // { userId, newRole }
  const [changingRoleId, setChangingRoleId] = useState(null);
  const [feedback, setFeedback] = useState(""); // temporary feedback message

  const showFeedback = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 3000);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      showFeedback("Không tải được danh sách người dùng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.username.trim()) params.username = search.username.trim();
      if (search.email.trim()) params.email = search.email.trim();
      if (search.status) params.status = search.status;
      const data = await searchAdminUsers(params);
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      showFeedback("Tìm kiếm thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const toggleLock = async (user) => {
    try {
      if (user.status === "LOCKED") {
        await unlockAdminUser(user.user_id);
      } else {
        await lockAdminUser(user.user_id);
      }
      await loadUsers();
      showFeedback(user.status === "LOCKED" ? "Đã mở khóa tài khoản." : "Đã khóa tài khoản.");
    } catch {
      showFeedback("Thao tác khóa/mở khóa thất bại.");
    }
  };

  const openRoleDialog = (user) => {
    setPendingRole({ userId: user.user_id, userName: user.username, currentRole: user.role, newRole: String(user.role || "").toLowerCase() });
  };

  const confirmRoleChange = async () => {
    if (!pendingRole || pendingRole.currentRole === pendingRole.newRole) {
      setPendingRole(null);
      return;
    }
    setChangingRoleId(pendingRole.userId);
    try {
      await updateAdminUser(pendingRole.userId, { role: pendingRole.newRole });
      setPendingRole(null);
      await loadUsers();
      const roleLabel = ROLES.find((r) => r.value === pendingRole.newRole)?.label || pendingRole.newRole;
      showFeedback(`Đã cập nhật quyền thành: ${roleLabel}`);
    } catch {
      showFeedback("Cập nhật quyền thất bại.");
    } finally {
      setChangingRoleId(null);
    }
  };

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((u) => u.status === "ACTIVE").length,
    locked: users.filter((u) => u.status === "LOCKED").length,
    admins: users.filter((u) => String(u.role || "").toLowerCase() === "admin").length,
    staff: users.filter((u) => String(u.role || "").toLowerCase() === "staff").length,
    customers: users.filter((u) => String(u.role || "").toLowerCase() === "customer").length,
  }), [users]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Quản lý người dùng</h1>
        <p className="text-gray-500 mt-1">Xem, cấp quyền, khóa/mở khóa tài khoản</p>
      </div>

      {/* Feedback toast */}
      {feedback && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-5 py-2.5 rounded-xl shadow-xl text-sm font-medium animate-fade-in">
          {feedback}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Tổng cộng", value: stats.total, color: "bg-white border-gray-200" },
          { label: "Hoạt động", value: stats.active, color: "bg-emerald-50 border-emerald-200" },
          { label: "Bị khóa", value: stats.locked, color: "bg-red-50 border-red-200" },
          { label: "Admin", value: stats.admins, color: "bg-purple-50 border-purple-200" },
          { label: "Staff", value: stats.staff, color: "bg-blue-50 border-blue-200" },
          { label: "Khách hàng", value: stats.customers, color: "bg-gray-50 border-gray-200" },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-xl border p-4 ${stat.color}`}>
            <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Tìm theo username..."
            value={search.username}
            onChange={(e) => setSearch({ ...search, username: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          />
          <input
            type="text"
            placeholder="Tìm theo email..."
            value={search.email}
            onChange={(e) => setSearch({ ...search, email: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          />
          <select
            value={search.status}
            onChange={(e) => setSearch({ ...search, status: e.target.value })}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Hoạt động</option>
            <option value="LOCKED">Bị khóa</option>
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white rounded-lg px-3 py-2 text-sm font-semibold hover:bg-primary-dark transition"
            >
              Tìm kiếm
            </button>
            <button
              onClick={() => { setSearch({ username: "", email: "", status: "" }); loadUsers(); }}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 transition"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead className="bg-slate-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">SĐT</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Vai trò</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Trạng thái</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Ngày tạo</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">Đang tải dữ liệu...</td>
                </tr>
              )}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">Không có người dùng nào.</td>
                </tr>
              )}
              {!loading && users.map((user) => (
                <tr key={user.user_id} className="hover:bg-slate-50/60 transition">
                  {/* User */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {(user.username || "U")[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate max-w-[140px]">{user.username || "—"}</p>
                        <p className="text-[10px] text-gray-400 font-mono truncate max-w-[140px]">{user.user_id}</p>
                      </div>
                    </div>
                  </td>
                  {/* Email */}
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-600 truncate max-w-[180px]">{user.email || "—"}</p>
                  </td>
                  {/* Phone */}
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-600">{user.phone || "—"}</p>
                  </td>
                  {/* Role */}
                  <td className="px-4 py-3">
                    <RoleBadge role={user.role} />
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3">
                    <StatusBadge status={user.status} />
                  </td>
                  {/* Created at */}
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-400 whitespace-nowrap">
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })
                        : "—"}
                    </p>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {/* Grant role button */}
                      <button
                        onClick={() => openRoleDialog(user)}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 transition flex items-center gap-1"
                        title="Cấp / thay đổi quyền"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                        </svg>
                        Phân quyền
                      </button>
                      {/* Lock / Unlock */}
                      <button
                        onClick={() => toggleLock(user)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition flex items-center gap-1 ${
                          user.status === "LOCKED"
                            ? "border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                            : "border-red-300 text-red-600 bg-red-50 hover:bg-red-100"
                        }`}
                        title={user.status === "LOCKED" ? "Mở khóa tài khoản" : "Khóa tài khoản"}
                      >
                        {user.status === "LOCKED" ? (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                          </svg>
                        ) : (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 019.9-1" />
                          </svg>
                        )}
                        {user.status === "LOCKED" ? "Mở khóa" : "Khóa"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role assignment dialog */}
      {pendingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setPendingRole(null)}
          />
          {/* Dialog */}
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fade-in">
            {/* Header */}
            <div className="mb-5">
              <h3 className="text-lg font-bold text-gray-900">Phân quyền người dùng</h3>
              <p className="text-sm text-gray-500 mt-1">
                Thay đổi vai trò cho tài khoản <span className="font-semibold text-gray-700">{pendingRole.userName}</span>
              </p>
            </div>

            {/* Role options */}
            <div className="space-y-2.5 mb-6">
              {ROLES.map((r) => {
                const isSelected = pendingRole.newRole === r.value;
                const isCurrent = pendingRole.currentRole === r.value;
                return (
                  <button
                    key={r.value}
                    onClick={() => setPendingRole({ ...pendingRole, newRole: r.value })}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    {/* Radio indicator */}
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${
                      isSelected ? "border-primary bg-primary" : "border-gray-300"
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-bold ${isSelected ? "text-primary" : "text-gray-700"}`}>
                        {r.label}
                        {isCurrent && <span className="ml-2 text-xs font-normal text-gray-400">(hiện tại)</span>}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {r.value === "admin" && "Toàn quyền quản trị hệ thống"}
                        {r.value === "staff" && "Quản lý đơn hàng, sản phẩm, khuyến mãi"}
                        {r.value === "customer" && "Mua hàng và xem đơn hàng cá nhân"}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.color}`}>
                      {r.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setPendingRole(null)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                Hủy
              </button>
              <button
                onClick={confirmRoleChange}
                disabled={changingRoleId !== null || pendingRole.currentRole === pendingRole.newRole}
                className="flex-1 px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary-dark transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {changingRoleId === pendingRole.userId ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Đang cập nhật...
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Xác nhận phân quyền
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
