import React from 'react';
import { useNavigate } from 'react-router-dom';

const formatCurrency = (val) => {
  if (!val) return '0đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

export const ChatProductCard = ({ product, onSelect }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onSelect) onSelect();
    navigate(`/product/${product.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group"
    >
      <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
            ToyToi
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-semibold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
          {product.name}
        </h4>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <span className="text-xs font-bold text-red-500">
            {formatCurrency(product.salePrice || product.price)}
          </span>
          {product.salePrice && product.price && product.price > product.salePrice && (
            <span className="text-[10px] text-slate-400 line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        <span className="text-[10px] text-indigo-500 font-medium inline-block mt-0.5">
          Xem ngay →
        </span>
      </div>
    </div>
  );
};
