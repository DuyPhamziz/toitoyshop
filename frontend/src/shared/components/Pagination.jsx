import React from 'react';

export default function Pagination({page=0, size=12, total=0, onChange}){
  const totalPages = Math.max(1, Math.ceil(total / size));
  const current = Math.max(0, page);
  if (totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(0, current - 2);
  const end = Math.min(totalPages -1, start + 4);
  for(let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onChange(Math.max(0, current-1))}
        className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1 text-[#CBD5E1] transition hover:border-[#38BDF8] hover:text-[#38BDF8] disabled:opacity-40"
        disabled={current===0}
      >Prev</button>
      {pages.map(p => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`rounded-lg px-3 py-1 transition ${p===current ? 'bg-[#2563EB] text-white font-bold shadow-[0_0_16px_rgba(37,99,235,0.35)]' : 'border border-[#334155] bg-[#1E293B] text-[#CBD5E1] hover:border-[#38BDF8] hover:text-[#38BDF8]'}`}>
          {p+1}
        </button>
      ))}
      <button
        onClick={() => onChange(Math.min(totalPages-1, current+1))}
        className="rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-1 text-[#CBD5E1] transition hover:border-[#38BDF8] hover:text-[#38BDF8] disabled:opacity-40"
        disabled={current>= totalPages-1}
      >Next</button>
    </div>
  );
}

