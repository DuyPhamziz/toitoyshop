import { Gavel, ScrollText, BadgeCheck, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const terms = [
  {
    title: "Dieu khoan chung",
    detail:
      "Khi su dung website, ban dong y tuan thu cac chinh sach va quy dinh mua sam cua chung toi.",
    icon: ScrollText,
  },
  {
    title: "Quy dinh dau gia",
    detail:
      "Nguoi tham gia dau gia can dam bao thong tin chinh xac, thanh toan dung han neu chien thang.",
    icon: Gavel,
  },
  {
    title: "Cam ket dich vu",
    detail:
      "Chung toi cam ket cung cap san pham chinh hang va ho tro khach hang nhanh chong.",
    icon: BadgeCheck,
  },
];

export default function TermsOfService() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-emerald-50 py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-amber-700"
        >
          <ArrowLeft size={16} /> Quay lai
        </button>

        <div className="mt-6">
          <span className="inline-block bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">
            Dieu khoan dich vu
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mt-4 mb-3">
            Quy dinh su dung va dau gia
          </h1>
          <p className="text-gray-600 max-w-2xl">
            Vui long doc ky cac dieu khoan duoi day de dam bao trai nghiem mua sam va dau gia minh bach.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {terms.map((item) => (
            <div key={item.title} className="bg-white border border-amber-100 rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <item.icon size={22} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-white border border-emerald-100 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Ho tro</h2>
          <p className="text-sm text-gray-600">
            Neu ban can tu van them ve dieu khoan, hay lien he hotline 1900 1234.
          </p>
        </div>
      </div>
    </div>
  );
}
