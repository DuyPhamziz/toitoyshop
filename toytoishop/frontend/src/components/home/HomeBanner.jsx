import { useEffect, useState, useMemo } from "react";
import { ArrowRight, Sparkles, Star, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCoverflow, Navigation, Pagination } from "swiper/modules";
import { useNavigate } from "react-router-dom";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import "swiper/css/navigation";

// Fallback slides — removed. Real banners come from the database via the API.
// If no banners exist, the hero section simply does not render.

// Banner PERKS kept for future use
// const PERKS = [
//   { icon: <Truck size={14} />, text: "Freeship đơn từ 500K" },
//   { icon: <ShieldCheck size={14} />, text: "Cam kết hàng chính hãng" },
//   { icon: <Star size={14} fill="currentColor" />, text: "4.9/5 từ khách hàng" },
// ];

// Countdown timer component
function Countdown({ endTime }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!endTime) return;

    const calc = () => {
      const diff = new Date(endTime) - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  const parts = [
    { label: "Ngày", value: timeLeft.days },
    { label: "Giờ", value: timeLeft.hours },
    { label: "Phút", value: timeLeft.minutes },
    { label: "Giây", value: timeLeft.seconds },
  ];

  return (
    <div className="flex items-center gap-2">
      {parts.map((p) => (
        <div key={p.label} className="flex flex-col items-center">
          <div className="bg-white/20 backdrop-blur-sm rounded px-2 py-1 min-w-[36px] text-center">
            <span className="text-white font-bold text-sm">{String(p.value).padStart(2, "0")}</span>
          </div>
          <span className="text-[10px] text-white/70 mt-0.5">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

// Hero Banner Slide
function HeroSlide({ banner }) {
  const navigate = useNavigate();
  const link = banner.ctaLink || banner.linkUrl || "/products";

  const handleClick = () => {
    if (link.startsWith("http") || link.startsWith("//")) {
      window.open(link, "_blank");
    } else {
      navigate(link);
    }
  };

  return (
    <div className="relative w-full h-[480px] md:h-[520px] lg:h-[580px] overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e3a5f] to-[#0c4a6e]">
      {/* Background image */}
      <img
        src={banner.imageUrl}
        alt={banner.title}
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 md:px-8 w-full">
          <div className="max-w-xl space-y-4">
            {banner.subtitle && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/90 px-4 py-1.5 text-sm font-semibold text-white shadow-lg">
                <Sparkles size={14} />
                {banner.subtitle}
              </span>
            )}

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
              {banner.title}
            </h2>

            {banner.description && (
              <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-md">
                {banner.description}
              </p>
            )}

            {/* Countdown */}
            {banner.endTime && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-white/80 text-sm">
                  <Clock size={14} />
                  <span>Kết thúc sau:</span>
                </div>
                <Countdown endTime={banner.endTime} />
              </div>
            )}

            {/* CTA Button */}
            {(banner.ctaText || banner.linkUrl) && (
              <button
                onClick={handleClick}
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-300 px-8 py-3.5 font-bold text-slate-900 shadow-xl transition-all hover:scale-105 hover:bg-amber-200 hover:shadow-2xl"
              >
                {banner.ctaText || "Xem ngay"}
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Grid Banner Card
function GridBannerCard({ banner }) {
  const navigate = useNavigate();
  const link = banner.ctaLink || banner.linkUrl || "/products";

  const handleClick = () => {
    if (link.startsWith("http") || link.startsWith("//")) {
      window.open(link, "_blank");
    } else {
      navigate(link);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="relative group cursor-pointer overflow-hidden rounded-2xl h-52 md:h-64 shadow-lg bg-gradient-to-br from-[#1e3a5f] to-[#0c4a6e]"
    >
      <img
        src={banner.imageUrl}
        alt={banner.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        loading="lazy"
        onError={(e) => { e.target.style.display = 'none'; }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Content overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-5">
        {banner.subtitle && (
          <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">
            {banner.subtitle}
          </p>
        )}
        <h3 className="text-white font-bold text-lg leading-tight line-clamp-2 mb-2">
          {banner.title}
        </h3>
        {banner.ctaText && (
          <span className="inline-flex items-center gap-1.5 text-white text-sm font-semibold">
            {banner.ctaText} <ArrowRight size={14} />
          </span>
        )}
      </div>

      {/* Hover CTA overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="bg-white text-gray-900 font-bold px-6 py-2.5 rounded-full shadow-xl">
          {banner.ctaText || "Xem ngay"}
        </span>
      </div>
    </div>
  );
}

// Section Banner (horizontal strip)
function SectionBanner({ banner }) {
  const navigate = useNavigate();
  const link = banner.ctaLink || banner.linkUrl || "/products";

  const handleClick = () => {
    if (link.startsWith("http") || link.startsWith("//")) {
      window.open(link, "_blank");
    } else {
      navigate(link);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="relative cursor-pointer overflow-hidden rounded-2xl h-40 md:h-48 group bg-gradient-to-r from-[#1e3a5f] to-[#0c4a6e]"
    >
      <img
        src={banner.imageUrl}
        alt={banner.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
        onError={(e) => { e.target.style.display = 'none'; }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
      <div className="relative z-10 h-full flex items-center pl-8 pr-12">
        <div>
          {banner.subtitle && (
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">
              {banner.subtitle}
            </p>
          )}
          <h3 className="text-white font-bold text-xl md:text-2xl leading-tight line-clamp-2 mb-2">
            {banner.title}
          </h3>
          {banner.ctaText && (
            <span className="inline-flex items-center gap-1.5 text-white/80 text-sm font-semibold group-hover:text-white transition-colors">
              {banner.ctaText} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Main HomeBanner component
export default function HomeBanner({ banners = [], products = [] }) {
  const navigate = useNavigate();

  // Separate banners by position
  const heroBanners = useMemo(() => {
    return banners.filter((b) => b.position === "hero" || !b.position);
  }, [banners]);

  const sectionBanners = useMemo(() => banners.filter((b) => b.position === "section"), [banners]);

  const gridBanners = useMemo(() => banners.filter((b) => b.position === "grid"), [banners]);

  const hasBanners = banners.length > 0;

  return (
    <div className="space-y-8">
      {/* ===== HERO BANNER (Full-width carousel) ===== */}
      {heroBanners.length > 0 && (
      <section className="relative">
        <Swiper
          modules={[Autoplay, Navigation, Pagination, EffectCoverflow]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          grabCursor
          slidesPerView={1}
          loop={heroBanners.length >= 2}
          speed={1000}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          pagination={{
            clickable: true,
            bulletClass: "swiper-pagination-bullet !bg-white/60 !opacity-100 !w-3 !h-3 !rounded-full",
            bulletActiveClass: "!bg-primary !w-6 !opacity-100",
          }}
          navigation={{
            nextEl: ".hero-next",
            prevEl: ".hero-prev",
          }}
          className="!pb-0"
        >
          {heroBanners.map((banner) => (
            <SwiperSlide key={banner.id}>
              <HeroSlide banner={banner} />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Navigation arrows */}
        <button className="hero-prev absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full items-center justify-center text-white transition-all shadow-lg">
          <ChevronLeft size={20} />
        </button>
        <button className="hero-next absolute right-4 top-1/2 -translate-y-1/2 z-20 hidden md:flex w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full items-center justify-center text-white transition-all shadow-lg">
          <ChevronRight size={20} />
        </button>
      </section>
      )}

      {/* ===== GRID BANNERS (2-3 banner) ===== */}
      {gridBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6">
          <div className={`grid gap-4 ${
            gridBanners.length === 1 ? "grid-cols-1" :
            gridBanners.length === 2 ? "grid-cols-1 md:grid-cols-2" :
            "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          }`}>
            {gridBanners.map((banner) => (
              <GridBannerCard key={banner.id} banner={banner} />
            ))}
          </div>
        </section>
      )}

      {/* ===== SECTION BANNERS (Dải ngang) ===== */}
      {sectionBanners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 space-y-4">
          {sectionBanners.map((banner) => (
            <SectionBanner key={banner.id} banner={banner} />
          ))}
        </section>
      )}

      {/* ===== NO BANNERS: Product fallback carousel ===== */}
      {!hasBanners && products.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-content-primary">Sản phẩm nổi bật</h2>
              <p className="text-content-tertiary text-sm mt-1">Ưu đãi hấp dẫn đang chờ bạn</p>
            </div>
            <button
              onClick={() => navigate("/products")}
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Xem tất cả <ArrowRight size={16} />
            </button>
          </div>

          <Swiper
            modules={[Autoplay, Navigation]}
            grabCursor
            slidesPerView={1.5}
            centeredSlides={false}
            loop={products.length >= 4}
            speed={800}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            navigation
            breakpoints={{ 640: { slidesPerView: 2.5 }, 1024: { slidesPerView: 4 } }}
            className="!pb-10"
          >
            {products.slice(0, 8).map((product) => (
              <SwiperSlide key={product.id}>
                <div
                  onClick={() => navigate(`/products?productId=${product.id}`)}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={product.imageUrl || product.image || "https://via.placeholder.com/300"}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                      <Star size={10} fill="currentColor" />
                      Nổi bật
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-content-tertiary">
                      {product.category?.name || "ToyToi"}
                    </p>
                    <h3 className="line-clamp-1 text-sm font-bold text-content-primary mt-1">
                      {product.name}
                    </h3>
                    <p className="text-primary font-bold text-base mt-1">
                      {Number(product.price || 0).toLocaleString("vi-VN")} đ
                    </p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}
    </div>
  );
}
