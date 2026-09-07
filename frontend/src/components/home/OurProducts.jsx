import ProductCard from "../../features/products/components/ProductCard";
import { Package } from "lucide-react";
import { useNavigate } from "react-router-dom";

const OurProducts = ({ products = [] }) => {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-10 text-center">
          <span className="chip chip-primary">Bộ sưu tập</span>
          <h2 className="mt-3 text-3xl font-extrabold text-[#2F251C] md:text-4xl">Sản phẩm của chúng tôi</h2>
          <p className="mx-auto mt-2 max-w-2xl text-[#5C4C3E]">
            Bộ sưu tập đồ chơi phong phú, đa dạng cho mọi lứa tuổi và sở thích.
          </p>
        </div>

        {products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>

            {products.length > 8 && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => navigate("/products")}
                  className="btn-outline px-8 py-3 text-sm"
                >
                  Xem thêm sản phẩm
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E6D8C9] bg-[#F7F3EC] py-16 text-center md:py-24">
            <Package size={48} className="mb-4 text-[#87776A]" />
            <h3 className="text-xl font-bold text-[#2F251C] md:text-2xl">Chưa có sản phẩm</h3>
            <p className="mt-2 max-w-md text-[#5C4C3E]">Chúng tôi đang chuẩn bị thêm sản phẩm mới. Hãy quay lại sớm nhé!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default OurProducts;
