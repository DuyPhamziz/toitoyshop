import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../api/chatbotApi';
import { ChatProductCard } from './ChatProductCard';

const QUICK_ACTIONS = [
  '🔥 Gundam hot tuần này',
  '🎁 Chính sách giao hàng',
  '📦 Tra cứu đơn hàng',
  '✨ Figure One Piece'
];

export const ChatWindow = ({ onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Konnichiwa! Em là ToiToi Chan - Trợ lý anime & mô hình của ToyToiShop. Em có thể tư vấn mô hình hoặc giải đáp chính sách giúp anh/chị ạ! ✨',
      suggestions: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (messageText) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendChatMessage(textToSend);
      const botReply = res?.data || res;
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: botReply.reply || 'Dạ em đã nhận được tin nhắn!',
          suggestions: botReply.suggestions || []
        }
      ]);
    } catch (err) {
      console.error('Chatbot error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: 'Rất tiếc, đường truyền đang gián đoạn một chút. Bạn thử gửi lại câu hỏi giúp ToiToi Chan nhé! 🙇‍♂️',
          suggestions: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl overflow-hidden shadow-2xl border border-indigo-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 p-3.5 text-white flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-lg shadow-inner">
            🤖
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
              ToiToi Chan <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
            </h3>
            <p className="text-[11px] text-indigo-100 opacity-90">Trợ lý mô hình AI 24/7</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors text-white/80 hover:text-white"
          aria-label="Đóng chat"
        >
          ✕
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-tr-none shadow-sm'
                  : 'bg-white text-slate-700 rounded-tl-none border border-slate-200/70 shadow-sm whitespace-pre-line'
              }`}
            >
              {msg.text}
            </div>

            {/* Product Suggestions */}
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className="mt-2 space-y-1.5 w-[90%]">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider pl-1">
                  Gợi ý cho bạn:
                </span>
                {msg.suggestions.map((p) => (
                  <ChatProductCard key={p.id} product={p} onSelect={onClose} />
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-1.5 p-2 bg-white rounded-2xl border border-slate-200/70 w-fit text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-bounce [animation-delay:0.4s]"></span>
            <span className="text-[11px] ml-1 text-slate-500">ToiToi đang gõ...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick query chips */}
      <div className="px-3 py-2 bg-white/60 backdrop-blur border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            disabled={loading}
            onClick={() => handleSend(action)}
            className="flex-shrink-0 text-[11px] px-2.5 py-1 bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-full border border-slate-200 transition-colors shadow-2xs font-medium"
          >
            {action}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi hoặc tên figure..."
          className="flex-1 text-xs px-3.5 py-2 bg-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:bg-white text-slate-800 transition-all placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
        >
          Gửi
        </button>
      </form>
    </div>
  );
};
