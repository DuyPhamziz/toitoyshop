import React, { useState } from 'react';
import { ChatWindow } from './ChatWindow';

export const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {/* Chat Window Container */}
      {isOpen && (
        <div className="pointer-events-auto mb-3 w-[360px] sm:w-[380px] h-[520px] max-h-[80vh] animate-in fade-in slide-in-from-bottom-5 duration-300">
          <ChatWindow onClose={() => setIsOpen(false)} />
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto group relative flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-700 hover:to-pink-600 text-white rounded-full shadow-lg hover:shadow-indigo-500/30 transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="Mở trợ lý tư vấn"
      >
        <span className="text-xl group-hover:rotate-12 transition-transform duration-300">
          {isOpen ? '✕' : '💬'}
        </span>
        {!isOpen && (
          <span className="text-xs font-semibold tracking-wide pr-1 hidden sm:inline">
            Tư vấn AI
          </span>
        )}

        {/* Pulse indicator when closed */}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-500 border-2 border-white"></span>
          </span>
        )}
      </button>
    </div>
  );
};

export default ChatbotWidget;
