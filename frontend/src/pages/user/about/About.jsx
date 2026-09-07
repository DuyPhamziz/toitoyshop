import { Award, Heart, Target, Users } from "lucide-react";

const features = [
  {
    icon: <Users size={34} />,
    title: "Đội ngũ chuyên nghiệp",
    description: "Chúng tôi có đội ngũ tư vấn nhiệt tình, am hiểu về đồ chơi trẻ em.",
  },
  {
    icon: <Target size={34} />,
    title: "Sản phẩm chất lượng",
    description: "100% sản phẩm chính hãng, an toàn cho sức khỏe trẻ em.",
  },
  {
    icon: <Award size={34} />,
    title: "Uy tín hàng đầu",
    description: "Được hàng nghìn gia đình tin tưởng và lựa chọn.",
  },
  {
    icon: <Heart size={34} />,
    title: "Tận tâm phục vụ",
    description: "Chúng tôi luôn đặt sự hài lòng của khách hàng lên hàng đầu.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen text-slate-700">
      <section className="relative overflow-hidden border-b border-cyan-300/20 py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-10 left-12 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute right-6 top-8 h-72 w-72 rounded-full bg-emerald-400/18 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center md:px-6">
          <span className="neo-chip">Về ToyToi</span>
          <h1 className="mt-4 text-4xl font-extrabold uppercase text-slate-900 md:text-5xl">Về ToyToi Shop</h1>
          <p className="mx-auto mt-4 max-w-3xl text-lg text-slate-600">
            Nơi mang đến niềm vui và sự phát triển cho trẻ em qua những món đồ chơi chất lượng.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 md:grid-cols-2 md:px-6">
          <div className="neo-panel rounded-3xl p-8 md:p-10">
            <h2 className="text-3xl font-extrabold uppercase text-slate-900 md:text-4xl">Câu chuyện của chúng tôi</h2>
            <div className="mt-5 space-y-4 leading-relaxed text-slate-600">
              <p>
                ToyToi Shop được thành lập với sứ mệnh mang đến những sản phẩm đồ chơi chất lượng cao,
                an toàn và bổ ích cho sự phát triển của trẻ em.
              </p>
              <p>
                Chúng tôi tin rằng đồ chơi không chỉ là phương tiện giải trí mà còn là công cụ giúp trẻ
                phát triển tư duy, sáng tạo và kỹ năng xã hội.
              </p>
              <p>
                Với hơn 10 năm kinh nghiệm trong lĩnh vực đồ chơi trẻ em, chúng tôi tự hào là đối tác
                tin cậy của hàng nghìn gia đình Việt Nam.
              </p>
            </div>
          </div>

          <div className="neo-panel relative overflow-hidden rounded-3xl p-8 md:p-10">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/10 via-transparent to-emerald-400/15" />
            <div className="relative">
              <p className="text-xs uppercase tracking-[0.24em] text-cyan-700">Thẻ sứ mệnh</p>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">Đồng hành cùng gia đình</h3>
              <p className="mt-4 text-slate-600">
                Không chỉ bán sản phẩm, chúng tôi xây dựng trải nghiệm mua sắm rõ ràng, đáng tin cậy và
                giàu cảm hứng cho phụ huynh và trẻ nhỏ.
              </p>
              <div className="mt-6 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-5">
                <p className="text-sm text-cyan-800">10+ năm kinh nghiệm | 5000+ khách hàng | 99% hài lòng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-10 text-center">
            <span className="neo-chip">Tại sao chúng tôi</span>
            <h2 className="mt-4 text-3xl font-extrabold uppercase text-slate-900 md:text-4xl">Tại sao chọn chúng tôi?</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="neo-panel rounded-2xl p-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 md:px-6 md:pb-24">
        <div className="neo-panel mx-auto grid max-w-7xl grid-cols-2 gap-6 rounded-3xl p-8 text-center md:grid-cols-4 md:p-10">
          <div>
            <p className="text-4xl font-extrabold text-cyan-700 md:text-5xl">10+</p>
            <p className="mt-2 text-sm text-slate-600">Năm kinh nghiệm</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-cyan-700 md:text-5xl">5000+</p>
            <p className="mt-2 text-sm text-slate-600">Khách hàng</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-cyan-700 md:text-5xl">1000+</p>
            <p className="mt-2 text-sm text-slate-600">Sản phẩm</p>
          </div>
          <div>
            <p className="text-4xl font-extrabold text-cyan-700 md:text-5xl">99%</p>
            <p className="mt-2 text-sm text-slate-600">Hài lòng</p>
          </div>
        </div>
      </section>
    </div>
  );
}
