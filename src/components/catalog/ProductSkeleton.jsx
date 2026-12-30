import React from 'react';

export default function ProductSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-[#EAE5DF] overflow-hidden"
        >
          <div className="aspect-[3/4] skeleton-linen" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 w-20 rounded skeleton-linen" />
            <div className="h-4 w-3/4 rounded skeleton-linen" />
            <div className="h-4 w-1/3 rounded skeleton-linen" />
          </div>
        </div>
      ))}
    </div>
  );
}
