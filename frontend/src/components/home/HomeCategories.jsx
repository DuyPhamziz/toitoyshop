import React from 'react';

export default function HomeCategories({ categories }) {
  return (
    <section className="bg-white py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-content-primary md:text-3xl">
            Danh mục sản phẩm
          </h2>
          <p className="mt-1 text-content-tertiary">
            Khám phá các bộ sưu tập theo chủ đề
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.length > 0 ? (
            categories.slice(0, 4).map((cat) => (
              <a
                key={cat.id}
                href={`/products?categoryId=${cat.id}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl"
              >
                <img
                  src={cat.imageUrl || "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=400"}
                  alt={cat.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-sm text-white/80 line-clamp-1">{cat.description}</p>
                  )}
                </div>
              </a>
            ))
          ) : (
            <p className="col-span-4 text-center text-content-tertiary py-8">Chưa có danh mục nào</p>
          )}
        </div>
      </div>
    </section>
  );
}
