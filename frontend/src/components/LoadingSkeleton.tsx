'use client';

import React from 'react';

export function StatCardSkeleton() {
  return (
    <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm animate-pulse">
      <div className="h-3 w-20 bg-zinc-800 rounded mb-3" />
      <div className="h-6 w-14 bg-zinc-800 rounded mb-1" />
      <div className="h-3 w-32 bg-zinc-900 rounded" />
    </div>
  );
}

export function HeatmapSkeleton() {
  return (
    <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-zinc-800 rounded" />
          <div className="h-3 w-48 bg-zinc-900 rounded" />
        </div>
        <div className="h-10 w-24 bg-zinc-850 rounded-lg" />
      </div>
      <div className="h-20 bg-zinc-900/60 rounded-lg w-full" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden animate-pulse">
      <div className="p-4 bg-zinc-900 border-b border-zinc-950 flex items-center justify-between">
        <div className="h-4 w-28 bg-zinc-800 rounded" />
        <div className="h-8 w-20 bg-zinc-800 rounded-lg" />
      </div>
      <div className="p-4 space-y-4">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="flex items-center justify-between border-b border-zinc-900/50 pb-4 last:border-0 last:pb-0">
            <div className="space-y-2">
              <div className="h-4 w-40 bg-zinc-800 rounded" />
              <div className="h-3 w-24 bg-zinc-900 rounded" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 w-16 bg-zinc-800 rounded-full" />
              <div className="h-6 w-16 bg-zinc-800 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
