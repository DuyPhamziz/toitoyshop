import { Minus, Plus, Trash2 } from "lucide-react";
import { resolveProductImageUrl, handleImageError } from "../../../shared/utils/imageUtils";

export default function CartItems({ cart, onDecrease, onIncrease, onRemove }) {
  return (
    <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
      <div className="space-y-4">
        {cart.map((item) => (
          <div
            key={item.cartKey || item.variantId || item.id}
            className="flex gap-4 rounded-xl border border-gray-100 p-3 transition hover:border-gray-200 hover:bg-gray-50"
          >
            <img
              src={resolveProductImageUrl(item)}
              alt={item.name}
              onError={(e) => handleImageError(e, item)}
              className="h-24 w-24 rounded-xl object-cover"
            />
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="mt-1 text-sm font-bold text-blue-600">{item.price?.toLocaleString("vi-VN")} đ</p>
                <p className="mt-1 text-xs text-gray-500">Tồn kho: {item.stockQuantity ?? "--"}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="inline-flex items-center rounded-xl border border-gray-200 bg-gray-50">
                  <button onClick={() => onDecrease(item)} className="p-2 text-gray-500 hover:text-blue-600">
                    <Minus size={16} />
                  </button>
                  <span className="min-w-[38px] text-center text-sm font-bold text-gray-900">{item.quantity}</span>
                  <button onClick={() => onIncrease(item)} className="p-2 text-gray-500 hover:text-blue-600">
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  onClick={() => onRemove(item.cartKey || item.variantId || item.id)}
                  className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
