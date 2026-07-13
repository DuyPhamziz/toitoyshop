import React from "react";
import { Gift, Zap, Heart, Shield } from "lucide-react";

/**
 * Registration benefits section component
 * Displays the advantages of creating an account
 */
export default function RegistrationBenefits() {
  const benefits = [
    {
      icon: Gift,
      title: "Ưu đãi độc quyền",
      description: "Nhận mã giảm giá đặc biệt cho thành viên mới",
      color: "text-[#17305b]",
      bgColor: "bg-white/65",
    },
    {
      icon: Zap,
      title: "Giao dịch nhanh chóng",
      description: "Thanh toán một chạm, giao hàng tận tay",
      color: "text-[#17305b]",
      bgColor: "bg-white/60",
    },
    {
      icon: Heart,
      title: "Yêu thích & Theo dõi",
      description: "Lưu sản phẩm ưa thích, cập nhật giá mới nhất",
      color: "text-[#17305b]",
      bgColor: "bg-white/65",
    },
    {
      icon: Shield,
      title: "Bảo mật tối đa",
      description: "Thông tin được mã hóa và bảo vệ tuyệt đối",
      color: "text-[#17305b]",
      bgColor: "bg-white/70",
    },
  ];

  return (
    <div className="mt-12">
      <h3 className="mb-6 text-center text-xl font-semibold text-[#17305b]">
        Thanh vien benefits
      </h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <div
              key={index}
              className={`rounded-lg border border-white/80 p-4 shadow-sm transition hover:shadow-md ${benefit.bgColor}`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`${benefit.color} flex-shrink-0`} size={24} />
                <div>
                  <h4 className={`font-semibold ${benefit.color} mb-1`}>
                    {benefit.title}
                  </h4>
                  <p className="text-sm text-[#27426f]">{benefit.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
