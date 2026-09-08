import { ShieldCheck, Eye, Lock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const sections = [
  {
    title: "Thong tin thu thap",
    description:
      "Chung toi thu thap thong tin co ban nhu ho ten, email, so dien thoai va dia chi giao hang de hoan tat don hang.",
    icon: ShieldCheck,
  },
  {
    title: "Cach su dung",
    description:
      "Thong tin duoc su dung de xu ly don hang, ho tro khach hang va ca nhan hoa trai nghiem mua sam.",
    icon: Eye,
  },
  {
    title: "Bao mat",
    description:
      "Du lieu duoc ma hoa va luu tru an toan. Chung toi khong chia se thong tin voi ben thu ba khong lien quan.",
    icon: Lock,
  },
];

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-emerald-50 to-amber-50 py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-emerald-700"
        >
          <ArrowLeft size={16} /> Quay lai
        </button>

        <div className="mt-6">
          <span className="inline-block bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
            Chinh sach bao mat
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mt-4 mb-3">
            Bao ve thong tin cua ban
          </h1>
          <p className="text-gray-600 max-w-2xl">
            Chung toi luon uu tien su an toan va minh bach trong moi giao dich. Duoi day la nhung cam ket chinh.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {sections.map((item) => (
            <div key={item.title} className="bg-white border border-emerald-100 rounded-2xl p-6 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <item.icon size={22} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-white border border-amber-100 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Lien he</h2>
          <p className="text-sm text-gray-600">
            Neu can ho tro ve chinh sach bao mat, vui long lien he qua email contact@toytoishop.com.
          </p>
        </div>
      </div>
    </div>
  );
}
