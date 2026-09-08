import React from 'react';

export default function LoadingSkeleton({count = 6}){
  const items = Array.from({length: count});
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {items.map((_, i) => (
        <div key={i} className="animate-pulse p-4 bg-white rounded-lg shadow">
          <div className="bg-gray-200 h-40 rounded mb-3" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
