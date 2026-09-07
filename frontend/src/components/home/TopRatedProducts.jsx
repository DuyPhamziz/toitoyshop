import ProductCard from "../../features/products/components/ProductCard";
import { Star } from "lucide-react";

const TopRatedProducts = ({ products = [] }) => {
  return (
    <section className="bg-[#F7F3EC] py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 text-center">
          <span className="chip chip-secondary inline-flex items-center gap-1">
            <Star size={13} fill="currentColor" /> Được yêu thích nhất
          </span>
          <h2 className="mt-3 text-3xl font-extrabold text-[#2F251C] md:text-4xl">Sản phẩm đánh giá cao</h2>
          <p className="mx-auto mt-2 max-w-2xl text-[#5C4C3E]">
            Những sản phẩm được khách hàng tin tưởng và đánh giá tốt nhất.
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E6D8C9] bg-white py-16 text-center md:py-24">
            <Star size={48} className="mb-4 text-[#D9A35A]" fill="currentColor" />
            <h3 className="text-xl font-bold text-[#2F251C] md:text-2xl">Chưa có đánh giá</h3>
            <p className="mt-2 max-w-md text-[#5C4C3E]">Dữ liệu đánh giá đang được cập nhật. Quay lại sau nhé!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default TopRatedProducts;
