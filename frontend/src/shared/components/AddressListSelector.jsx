import { useState } from "react";
import { Plus, MapPin, Check, ChevronRight, Loader2 } from "lucide-react";
import { formatFullAddress } from "../constants/vietnamDivisions";
import AddressForm from "./AddressForm";

/**
 * AddressListSelector - Cho phép chọn địa chỉ có sẵn hoặc tạo mới
 * Props:
 *   - addresses: Array of address objects
 *   - selectedId: UUID of selected address
 *   - onSelect: (addressId) => void
 *   - onAddressChange: () => void - callback khi danh sách thay đổi
 *   - loading: boolean
 */
export default function AddressListSelector({
  addresses = [],
  selectedId = null,
  onSelect = () => {},
  onAddressChange = () => {},
  loading = false,
}) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-content-primary">Chọn địa chỉ giao hàng</h3>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:opacity-80"
        >
          <Plus size={16} />
          Thêm mới
        </button>
      </div>

      {/* Address list */}
      {loading ? (
        <div className="py-6 text-center text-content-tertiary flex items-center justify-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Đang tải…
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-300 py-8 text-center">
          <MapPin size={32} className="mx-auto mb-2 text-slate-300" />
          <p className="text-sm text-slate-500">Chưa có địa chỉ nào</p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:opacity-80"
          >
            <Plus size={14} />
            Tạo địa chỉ đầu tiên
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {addresses.map((addr) => (
            <button
              key={addr.id}
              onClick={() => onSelect(addr.id)}
              className={`w-full text-left rounded-xl border-2 px-4 py-3 transition ${
                selectedId === addr.id
                  ? 'border-primary bg-primary/5'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <div
                  className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 transition ${
                    selectedId === addr.id
                      ? 'border-primary bg-primary'
                      : 'border-slate-300'
                  }`}
                >
                  {selectedId === addr.id && <Check size={14} className="text-white" />}
                </div>

                {/* Address info */}
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <p className="font-semibold text-content-primary truncate">
                      {addr.recipientName}
                    </p>
                    {addr.isDefault && (
                      <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                        Mặc định
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{addr.phone}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatFullAddress(addr.province, addr.district, addr.ward, addr.street)}
                  </p>
                </div>

                {/* Chevron */}
                {selectedId === addr.id && (
                  <ChevronRight size={20} className="mt-0.5 flex-shrink-0 text-primary" />
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <AddressForm
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            onAddressChange();
          }}
        />
      )}
    </div>
  );
}
