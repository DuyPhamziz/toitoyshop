import { useState } from "react";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-emerald-50 py-12">
      <div className="max-w-xl mx-auto px-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-amber-600"
        >
          <ArrowLeft size={16} /> Quay lai
        </button>

        <div className="mt-6 bg-white rounded-3xl shadow-xl border border-amber-100 p-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Khôi phục mật khẩu</h1>
          <p className="text-gray-600 mb-6">
            Nhập email để nhận hướng dẫn khôi phục. Nếu bạn không nhận được mail, hãy kiểm tra hộp thư rác.
          </p>

          {submitted ? (
            <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-xl">
              <CheckCircle size={20} />
              <div>
                <p className="font-semibold">Đã gửi hướng dẫn</p>
                <p className="text-sm">Vui lòng kiểm tra email {email}.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="text-sm font-semibold text-gray-700">Email</span>
                <div className="relative mt-2">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="ban@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    required
                  />
                </div>
              </label>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold py-3 rounded-xl hover:shadow-lg transition"
              >
                Gửi email khôi phục
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
