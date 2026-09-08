import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import { ChevronLeft, ChevronRight, Star, Flame } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import ProductModal from "../../features/products/components/ProductModal";
import { resolveProductImageUrl, handleImageError } from "../../shared/utils/imageUtils";
import "swiper/css";
import "swiper/css/navigation";

export default function ProductSwiper({ products = [] }) {
  const [activeProduct, setActiveProduct] = useState(null);

  if (products.length === 0) {
    return (
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl rounded-2xl border border-[#334155] bg-[#1E293B] px-4 py-8 text-center text-[#CBD5E1] shadow-card md:px-6">
          Chưa có sản phẩm nổi bật.
        </div>
      </section>
    );
  }

  return (
    <section className="bg-transparent py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 text-center">
          <span className="chip chip-secondary inline-flex items-center gap-1.5">
            <Flame size={13} /> Best Seller
          </span>
          <h2 className="font-anime mt-3 text-3xl font-extrabold text-[#F1F5F9] md:text-4xl">Sản phẩm bán chạy</h2>
          <p className="mt-2 text-[#CBD5E1]">Top item được fan anime lựa chọn nhiều nhất trong tuần này.</p>
        </div>

        <Swiper
          modules={[Navigation, Autoplay]}
          navigation={{ prevEl: ".swiper-button-prev-custom", nextEl: ".swiper-button-next-custom" }}
          autoplay={{ delay: 4200, disableOnInteraction: false }}
          spaceBetween={18}
          breakpoints={{ 0: { slidesPerView: 1 }, 640: { slidesPerView: 2 }, 1024: { slidesPerView: 4 } }}
          className="relative"
        >
          {products.map((item, index) => (
            <SwiperSlide key={item.id || item.slug || `${item.name}-${index}`}>
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2 }}
                onClick={() => setActiveProduct(item)}
                className="group h-full cursor-pointer overflow-hidden rounded-2xl border border-[#334155] bg-[#1E293B]/95 shadow-[0_8px_18px_rgba(2,8,23,0.24)] backdrop-blur-sm"
              >
                <div className="h-56 overflow-hidden bg-[#0F172A]">
                  <img
                    src={resolveProductImageUrl(item)}
                    alt={item.name}
                    loading="lazy"
                    onError={(e) => handleImageError(e, item)}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                  />
                </div>
                <div className="p-4 md:p-5">
                  <h3 className="line-clamp-2 font-bold text-[#F1F5F9]">{item.name}</h3>
                  <div className="mt-2 flex items-center gap-1 text-xs text-[#CBD5E1]">
                    <Star size={12} className="fill-[#1E40AF] text-[#1E40AF]" />
                    {Number(item.reviewCount || item.rating || 0).toFixed(1)} đánh giá
                  </div>
                  <p className="mb-4 mt-2 text-lg font-extrabold text-[#2563EB]">
                    {Number(item.costPrice || item.price || 0).toLocaleString("vi-VN")} đ
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProduct(item);
                    }}
                    className="btn-primary w-full py-2.5 text-sm"
                  >
                    Xem chi tiết
                  </button>
                </div>
              </motion.article>
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="mt-8 flex justify-center gap-3">
          <button className="swiper-button-prev-custom rounded-lg border border-[#334155] bg-[#1E293B]/90 p-2.5 text-[#CBD5E1] backdrop-blur-sm transition hover:border-[#38BDF8] hover:text-[#38BDF8]">
            <ChevronLeft size={20} />
          </button>
          <button className="swiper-button-next-custom rounded-lg border border-[#334155] bg-[#1E293B]/90 p-2.5 text-[#CBD5E1] backdrop-blur-sm transition hover:border-[#38BDF8] hover:text-[#38BDF8]">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
        />
      )}
    </section>
  );
}



