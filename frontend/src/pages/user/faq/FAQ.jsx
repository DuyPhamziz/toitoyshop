import React, { useState } from "react";
import { BookOpen, ChevronDown, Clock3, Headphones, Mail, Phone, ShieldCheck } from "lucide-react";

const faqs = [
  {
    id: 1,
    question: "Làm cách nào để đặt hàng?",
    answer:
      "Quy trình rất đơn giản: chọn sản phẩm, thêm vào giỏ hàng, điền thông tin giao hàng và chọn phương thức thanh toán. Sau khi hoàn tất, bạn sẽ nhận được email xác nhận đơn hàng ngay lập tức.",
  },
  {
    id: 2,
    question: "Thời gian giao hàng là bao lâu?",
    answer:
      "Thông thường từ 2 đến 5 ngày làm việc. Khu vực nội thành TP. Hồ Chí Minh và Hà Nội thường mất 1 đến 2 ngày. Các tỉnh thành khác sẽ từ 3 đến 5 ngày tùy đơn vị vận chuyển.",
  },
  {
    id: 3,
    question: "Chính sách đổi trả như thế nào?",
    answer:
      "Chúng tôi hỗ trợ đổi trả trong vòng 30 ngày nếu sản phẩm còn nguyên tem mác. Miễn phí đổi trả 100% nếu lỗi đến từ nhà sản xuất hoặc trong quá trình vận chuyển.",
  },
  {
    id: 4,
    question: "Sản phẩm có chính hãng không?",
    answer:
      "Cam kết 100% chính hãng. Mỗi sản phẩm bán ra đều đi kèm tem chống hàng giả, hóa đơn VAT và phiếu bảo hành đầy đủ từ hãng.",
  },
  {
    id: 5,
    question: "Phí vận chuyển được tính ra sao?",
    answer:
      "Miễn phí vận chuyển cho mọi đơn hàng từ 500.000 đ. Đơn hàng nhỏ hơn có phí ship đồng giá 25.000 đ trên toàn quốc.",
  },
  {
    id: 6,
    question: "Tôi cần hỗ trợ sau khi mua hàng thì liên hệ ở đâu?",
    answer:
      "Bạn có thể liên hệ qua email hỗ trợ hoặc hotline trong giờ làm việc. Đội ngũ chăm sóc khách hàng sẽ phản hồi sớm nhất có thể.",
  },
];

const FAQItem = ({ item, isOpen, onClick }) => {
  return (
    <div className="border-b border-slate-200/80 last:border-0">
      <button
        onClick={onClick}
        aria-expanded={isOpen}
        className="group flex w-full items-center justify-between gap-4 py-5 text-left focus:outline-none"
      >
        <span className={`text-lg font-semibold leading-snug transition ${isOpen ? "text-cyan-700" : "text-slate-800 group-hover:text-cyan-700"}`}>
          {item.question}
        </span>
        <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border transition ${isOpen ? "rotate-180 border-cyan-300 bg-cyan-100 text-cyan-700" : "border-slate-200 bg-white text-slate-500 group-hover:border-cyan-200 group-hover:bg-cyan-50 group-hover:text-cyan-700"}`}>
          <ChevronDown size={18} className="text-cyan-700" />
        </span>
      </button>

      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] pb-5 opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="pr-10 leading-relaxed text-slate-600">{item.answer}</p>
        </div>
      </div>
    </div>
  );
};

const supportPoints = [
  {
    icon: <Clock3 size={18} />,
    title: "Phản hồi trong giờ làm việc",
    description: "08:30 - 18:00, từ Thứ Hai đến Thứ Bảy.",
  },
  {
    icon: <ShieldCheck size={18} />,
    title: "Hỗ trợ rõ ràng",
    description: "Xử lý đơn hàng, đổi trả và bảo hành theo quy trình.",
  },
  {
    icon: <Headphones size={18} />,
    title: "Liên hệ trực tiếp",
    description: "Không dùng chatbot. Bạn sẽ gặp nhân sự thật.",
  },
];

export default function FAQ() {
  const [openId, setOpenId] = useState(1);

  const handleToggle = (id) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.10),transparent_30%),radial-gradient(circle_at_right,rgba(6,182,212,0.10),transparent_28%),linear-gradient(180deg,#f8fafc_0%,#ffffff_100%)] px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <section className="neo-panel relative overflow-hidden rounded-[2rem] border border-cyan-200/40 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] sm:p-10">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-16 top-0 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
            <div className="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl" />
          </div>

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <div className="neo-chip inline-flex items-center gap-2">
                <BookOpen size={16} /> Trung tâm trợ giúp
              </div>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Câu hỏi thường gặp
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Tổng hợp những câu hỏi phổ biến nhất về đặt hàng, giao nhận, đổi
                trả và hỗ trợ sau mua. Giao diện này được rút gọn để bạn tìm
                thông tin nhanh hơn, không có phần chatbot.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {supportPoints.map((point) => (
                  <div
                    key={point.title}
                    className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
                      {point.icon}
                    </div>
                    <h2 className="mt-3 text-sm font-bold text-slate-900">
                      {point.title}
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {point.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-6 text-white shadow-2xl sm:p-8">
              <p className="text-xs uppercase tracking-[0.24em] text-cyan-300">
                Liên hệ hỗ trợ
              </p>
              <h2 className="mt-3 text-2xl font-bold text-slate-300">
                Cần hỗ trợ nhanh?
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Chúng tôi ưu tiên hỗ trợ trực tiếp qua email và điện thoại để
                đảm bảo câu trả lời rõ ràng, chính xác.
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
                  <Mail size={16} className="text-cyan-300" />
                  <span>support@toytoishop.vn</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
                  <Phone size={16} className="text-cyan-300" />
                  <span>1900 2026</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
                  <Clock3 size={16} className="text-cyan-300" />
                  <span>08:30 - 18:00, Thứ Hai đến Thứ Bảy</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="neo-panel rounded-[1.75rem] p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs uppercase tracking-[0.24em] text-cyan-700">
                Giải đáp nhanh
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Những câu hỏi phổ biến
              </h2>
            </div>

            {faqs.map((faq) => (
              <FAQItem
                key={faq.id}
                item={faq}
                isOpen={openId === faq.id}
                onClick={() => handleToggle(faq.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
