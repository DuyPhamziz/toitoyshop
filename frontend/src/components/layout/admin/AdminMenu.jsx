import { Link, useLocation } from "react-router-dom";
import { useApp } from "../../../app/providers/useApp";
import {
  LayoutDashboard,
  Package,
  Boxes,
  FolderTree,
  Users,
  ShoppingCart,
  BarChart,
  Settings,
  Image,
  BadgePercent,
  Receipt,
  Truck,
  LogOut,
  Brain,
  MessageSquareWarning,
  Monitor,
} from "lucide-react";

// ─── Admin menu ─────────────────────────────────────────────────────────────

const adminSections = [
  {
    label: "Tổng quan",
    items: [
      {
        title: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        path: "/admin/dashboard",
      },
      {
        title: "Thống kê",
        icon: <BarChart size={20} />,
        path: "/admin/analytics",
      },
    ],
  },
  {
    label: "Quản lý",
    items: [
      {
        title: "Quản lý người dùng",
        icon: <Users size={20} />,
        path: "/admin/users",
      },
      {
        title: "Quản lý Banner",
        icon: <Image size={20} />,
        path: "/admin/banners",
      },
      {
        title: "Nhà cung cấp",
        icon: <Truck size={20} />,
        path: "/admin/suppliers",
      },
    ],
  },
  {
    label: "Nghiệp vụ",
    items: [
      {
        title: "Quản lý đơn hàng",
        icon: <ShoppingCart size={20} />,
        path: "/admin/orders",
      },
      {
        title: "Duyệt bình luận",
        icon: <MessageSquareWarning size={20} />,
        path: "/admin/comments",
      },
      {
        title: "Gợi ý sản phẩm",
        icon: <Brain size={20} />,
        path: "/admin/recommendations",
      },
    ],
  },
  {
    label: "Hệ thống",
    items: [
      {
        title: "System Monitor",
        icon: <Monitor size={20} />,
        path: "/admin/system",
      },
      {
        title: "Payments",
        icon: <Receipt size={20} />,
        path: "/admin/payments",
      },
      {
        title: "Cài đặt",
        icon: <Settings size={20} />,
        path: "/admin/settings",
      },
    ],
  },
  {
    label: null,
    items: [
      {
        title: "Quay lại trang chủ",
        icon: <LogOut size={20} />,
        path: "/",
      },
    ],
  },
];

// ─── Staff menu ─────────────────────────────────────────────────────────────

const staffSections = [
  {
    label: "Tổng quan",
    items: [
      {
        title: "Tổng quan",
        icon: <LayoutDashboard size={20} />,
        path: "/staff/dashboard",
      },
    ],
  },
  {
    label: "Nghiệp vụ",
    items: [
      {
        title: "Sản phẩm",
        icon: <Package size={20} />,
        path: "/staff/products",
      },
      {
        title: "Danh mục",
        icon: <FolderTree size={20} />,
        path: "/staff/categories",
      },
      {
        title: "Đơn hàng",
        icon: <ShoppingCart size={20} />,
        path: "/staff/orders",
      },
      {
        title: "Banner",
        icon: <Image size={20} />,
        path: "/staff/banners",
      },
      {
        title: "Nhập kho",
        icon: <Boxes size={20} />,
        path: "/staff/receipts",
      },
      {
        title: "Nhà cung cấp",
        icon: <Truck size={20} />,
        path: "/staff/suppliers",
      },
      {
        title: "Khuyến mãi",
        icon: <BadgePercent size={20} />,
        path: "/staff/promotions",
      },
      {
        title: "Duyệt bình luận",
        icon: <MessageSquareWarning size={20} />,
        path: "/staff/comments",
      },
    ],
  },
  {
    label: null,
    items: [
      {
        title: "Quay lại trang chủ",
        icon: <LogOut size={20} />,
        path: "/",
      },
    ],
  },
];

function MenuSection({ section, location }) {
  return (
    <>
      {section.label && (
        <div className="px-4 pt-4 pb-1 text-xs font-bold uppercase tracking-widest text-[#64748B]">
          {section.label}
        </div>
      )}
      {section.items.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#2563EB] to-[#38BDF8] text-white shadow-[0_8px_18px_rgba(37,99,235,0.32)]"
                : "text-[#CBD5E1] hover:bg-[#1E293B] hover:text-[#38BDF8]"
            }`}
          >
            {item.icon}
            <span className="font-medium">{item.title}</span>
          </Link>
        );
      })}
    </>
  );
}

export default function AdminMenu() {
  const location = useLocation();
  const { isAdmin, isStaff } = useApp();

  const sections = isAdmin
    ? adminSections
    : isStaff
    ? staffSections
    : [];

  const title = isAdmin ? "Toy Toi Backoffice" : "Toy Toi Staff";

  return (
    <aside className="h-full w-64 shrink-0 overflow-y-auto border-r border-[#334155] bg-[#111827]/95">
      {/* Header */}
      <div className="border-b border-[#334155] px-4 py-5">
        <h1 className="text-lg font-bold tracking-tight text-white">{title}</h1>
      </div>

      {/* Navigation */}
      <nav className="space-y-1 p-3">
        {sections.map((section, i) => (
          <MenuSection key={i} section={section} location={location} />
        ))}
      </nav>
    </aside>
  );
}
