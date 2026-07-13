import { Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const THEME_KEY = "toytoi-theme";
const NIGHT_THEME = "pastel-night";

const moods = [
  { face: "(^_^)", line: "Hello senpai, săn deal chưa?" },
  { face: "(o_o)", line: "Có item mới nè, xem thử đi!" },
  { face: "(>_<)", line: "Best seller đang hot đó!" },
  { face: "(UwU)", line: "Thêm vào giỏ luôn cho nóng!" },
];

const actionLines = {
  add_cart: "Yay! Đã thêm vào giỏ nè!",
  add_favorite: "Woa, gu xịn! Đã lưu yêu thích.",
  remove_favorite: "Oke, bỏ yêu thích rồi nha.",
  checkout: "Chuẩn bị thanh toán, cố lên!",
};

export default function AnimeMascot({ className = "" }) {
  const [moodIndex, setMoodIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const [actionText, setActionText] = useState("");

  const mood = useMemo(() => moods[moodIndex], [moodIndex]);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    const isNightMode = savedTheme === NIGHT_THEME;
    if (isNightMode) {
      document.documentElement.setAttribute("data-theme", NIGHT_THEME);
    }

    const timer = setInterval(() => {
      setMoodIndex((prev) => (prev + 1) % moods.length);
    }, 6000);

    const handleMascotAction = (event) => {
      const action = event?.detail?.type;
      if (!action || !actionLines[action]) return;
      setActionText(actionLines[action]);
      setOpen(true);
      setTimeout(() => setActionText(""), 2400);
    };

    window.addEventListener("toytoi-mascot-action", handleMascotAction);

    return () => {
      clearInterval(timer);
      window.removeEventListener("toytoi-mascot-action", handleMascotAction);
    };
  }, []);

  return (
    <div className={`fixed bottom-4 right-4 z-[90] sm:bottom-5 sm:right-5 ${className}`}>
      {open && (
        <div className="mascot-bubble mb-2 w-48 rounded-2xl px-3 py-2 text-[11px] text-[#2F251C] sm:w-56 sm:text-xs">
          <p className="font-semibold text-[#5C4C3E]">{actionText || mood.line}</p>
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setOpen((prev) => !prev);
            setMoodIndex((prev) => (prev + 1) % moods.length);
          }}
          className="mascot-float mascot-react relative inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6D8C9] bg-gradient-to-br from-[#C8743A] to-[#5F7A4C] text-white shadow-[0_14px_34px_rgba(92,76,62,0.35)] transition hover:scale-105"
          title="Anime assistant"
        >
          <span className="absolute left-1.5 top-1.5 text-[#D9A35A]">
            <Sparkles size={10} />
          </span>
          <span className="text-xs font-extrabold">{mood.face}</span>
        </button>
      </div>
    </div>
  );
}
