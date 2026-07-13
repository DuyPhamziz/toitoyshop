import React from "react";
import { Bell, Settings, User, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../../app/providers/useApp";
import { getUnreadCommentCount } from "../../../api/communityApi";

export default function AdminHeader() {
  const { user, isAdmin, isStaff } = useApp();
  const [unreadCount, setUnreadCount] = React.useState(0);
  const displayName = user?.username || user?.name || "Tài khoản";
  const roleLabel = isAdmin ? "Quản trị viên" : isStaff ? "Nhân viên" : "Backoffice";

  React.useEffect(() => {
    let mounted = true;

    getUnreadCommentCount()
      .then((count) => {
        if (!mounted) return;
        setUnreadCount(Number(count || 0));
      })
      .catch(() => {
        if (!mounted) return;
        setUnreadCount(0);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const moderationPath = isAdmin ? "/admin/comments" : "/staff/comments";

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#334155] bg-[#0F172A]/95 shadow-[0_6px_22px_rgba(2,8,23,0.28)] backdrop-blur-md">
      <div className="px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="lg:hidden rounded-lg p-2 transition hover:bg-[#1E293B]">
            <Menu size={20} className="text-[#94A3B8]" />
          </button>
          <h1 className="text-xl font-black text-[#F1F5F9]">Toy Toi Backoffice</h1>
        </div>

        <div className="flex items-center gap-4">
          <Link to={moderationPath} className="relative rounded-lg p-2 transition hover:bg-[#1E293B]">
            <Bell size={20} className="text-[#94A3B8]" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#38BDF8] px-1.5 text-center text-[10px] font-bold text-[#0F172A]">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
          
          <button className="rounded-lg p-2 transition hover:bg-[#1E293B]">
            <Settings size={20} className="text-[#94A3B8]" />
          </button>

          <div className="flex items-center gap-2 border-l border-[#334155] pl-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8]">
              <User size={16} className="text-white" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-[#F1F5F9]">
                {displayName}
              </p>
              <p className="text-xs text-[#94A3B8]">{roleLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
