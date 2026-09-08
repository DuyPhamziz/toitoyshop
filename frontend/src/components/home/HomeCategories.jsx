import React from 'react';
import { ArrowRight } from 'lucide-react';


const CATEGORY_IMAGES = {
  figure: "/api/products/images/luffy-gear-5-op.jpg",
  nendoroid: "/api/products/images/nendoroid-anya-forger-spy-family.jpg",
  figma: "/api/products/images/figma-levi-ackerman-attack-on-titan.jpg",
  'model-kit': "/api/products/images/gundam-aerial-hg-144.jpg",
  manga: "/api/products/images/manga-spy-family-vol-01.jpg",
  merchandise: "/api/products/images/jjk-acrylic-stand-vol1.jpg",
  plush: "/api/products/images/plush-anya-28cm-sxf.jpg",
};

export default function HomeCategories({ categories = [] }) {
  const displayCats = categories.length > 0 ? categories : [
    { id: '1', slug: 'figure', name: 'Mô hình nhân vật', description: 'Scale figure cao cấp' },
    { id: '2', slug: 'nendoroid', name: 'Nendoroid chibi', description: 'Chibi siêu đáng yêu' },
    { id: '3', slug: 'figma', name: 'Figma khớp động', description: 'Tạo dáng linh hoạt' },
    { id: '4', slug: 'model-kit', name: 'Mô hình lắp ráp', description: 'Gunpla & Mecha' },
    { id: '5', slug: 'manga', name: 'Manga truyện tranh', description: 'Truyện bản quyền' },
    { id: '6', slug: 'merchandise', name: 'Phụ kiện Anime', description: 'Standee, poster, móc khóa' },
    { id: '7', slug: 'plush', name: 'Gấu bông nhân vật', description: 'Mềm mại & ôm êm' },
  ];

  return (
    <section className="py-12 md:py-16 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider text-indigo-600 bg-indigo-100/80 px-2.5 py-0.5 rounded-full">
              Khám phá
            </span>
            <h2 className="mt-2 text-2xl font-black text-slate-900 md:text-3xl tracking-tight">
              Danh Mục Sản Phẩm
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Chọn thế giới Anime yêu thích để săn ngay deal tốt
            </p>
          </div>
          <a
            href="/products"
            className="hidden items-center gap-1 text-xs sm:text-sm font-bold text-indigo-600 hover:text-indigo-700 hover:underline md:flex"
          >
            Tất cả danh mục <ArrowRight size={15} />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {displayCats.slice(0, 7).map((cat) => {
            const imgSrc = cat.imageUrl || CATEGORY_IMAGES[cat.slug] || "/api/products/images/luffy-gear-5-op.jpg";

            return (
              <a
                key={cat.id || cat.slug}
                href={`/products?categoryId=${cat.id || cat.slug}`}
                className="group flex flex-col items-center text-center p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 hover:border-indigo-200"
              >
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 p-2 mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                  <img
                    src={imgSrc}
                    alt={cat.name}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-indigo-900/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                  {cat.description || "Khám phá ngay"}
                </p>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
