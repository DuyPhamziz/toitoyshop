import { Tag, Clock, TrendingDown, Zap } from "lucide-react";

/**
 * PromotionBadge - Hiển thị badge khuyến mãi nhỏ trên ProductCard
 * - Hiện badge khuyến mãi đang active
 * - Highlight nếu có khuyến mãi sắp mở lại
 */
export default function PromotionBadge({ promotions = [] }) {
  if (!promotions || promotions.length === 0) {
    return null;
  }

  // Sắp xếp: ACTIVE trước, sau đó UPCOMING, EXPIRED with plannedReopenAt, cuối cùng các cái khác
  const sorted = [...promotions].sort((a, b) => {
    const statusOrder = { ACTIVE: 0, UPCOMING: 1, EXPIRED: 2, INACTIVE: 3 };
    const aOrder = statusOrder[a.status] ?? 4;
    const bOrder = statusOrder[b.status] ?? 4;
    
    if (aOrder !== bOrder) return aOrder - bOrder;
    
    // Nếu cùng status, EXPIRED có plannedReopenAt đi lên trên
    const aHasReopen = a.status === "EXPIRED" && a.plannedReopenAt;
    const bHasReopen = b.status === "EXPIRED" && b.plannedReopenAt;
    return (bHasReopen ? 1 : 0) - (aHasReopen ? 1 : 0);
  });

  const activePromo = sorted.find(p => p.status === "ACTIVE");
  const upcomingPromo = sorted.find(p => p.status === "UPCOMING");
  const expiredWithReopenPromo = sorted.find(p => p.status === "EXPIRED" && p.plannedReopenAt);

  // Ưu tiên hiển thị: ACTIVE > UPCOMING > EXPIRED with plannedReopenAt
  const displayPromo = activePromo || upcomingPromo || expiredWithReopenPromo;

  if (!displayPromo) return null;

  const isActive = displayPromo.status === "ACTIVE";
  const isUpcoming = displayPromo.status === "UPCOMING";
  const isExpiredWithReopen = displayPromo.status === "EXPIRED" && displayPromo.plannedReopenAt;

  // Determine colors
  let bgColor = "bg-rose-100";
  let textColor = "text-rose-700";
  let iconColor = "text-rose-600";
  let icon = <TrendingDown size={12} />;
  let label = "";

  if (isActive) {
    bgColor = "bg-rose-100";
    textColor = "text-rose-700";
    iconColor = "text-rose-600";
    icon = <TrendingDown size={12} />;
    label = "Đang giảm";
  } else if (isUpcoming) {
    bgColor = "bg-amber-100";
    textColor = "text-amber-700";
    iconColor = "text-amber-600";
    icon = <Clock size={12} />;
    label = "Sắp tới";
  } else if (isExpiredWithReopen) {
    bgColor = "bg-emerald-100";
    textColor = "text-emerald-700";
    iconColor = "text-emerald-600";
    icon = <Clock size={12} />;
    label = "Sắp mở lại";
  }

  return (
    <div
      className={`absolute bottom-3 left-3 flex items-center gap-1 rounded-full ${bgColor} px-2 py-1 shadow-sm`}
      title={displayPromo.name || displayPromo.code}
    >
      <span className={`${iconColor}`}>{icon}</span>
      <span className={`text-[10px] font-bold ${textColor} uppercase leading-none`}>
        {label}
      </span>
      {displayPromo.type === "FREESHIP" && (
        <Zap size={10} className={iconColor} />
      )}
    </div>
  );
}
