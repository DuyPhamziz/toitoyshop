import React from 'react';
import { useNavigate } from 'react-router-dom';
import { resolveProductImageUrl, handleImageError } from '../../../shared/utils/imageUtils';

const formatCurrency = (val) => {
  if (!val) return '0đ';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

export const ChatProductCard = ({ product, onSelect }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onSelect) onSelect();
    navigate(`/products/${product.id}`);
  };

  const imageSrc = resolveProductImageUrl(product);

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer group"
    >
      <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
        <img
          src={imageSrc}
          alt={product.name}
          onError={(e) => handleImageError(e, product)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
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
