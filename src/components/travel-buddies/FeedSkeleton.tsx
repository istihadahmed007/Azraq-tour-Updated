import React from 'react';

export const FeedSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 w-full">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="bg-white border border-line rounded-3xl overflow-hidden shadow-studio animate-pulse"
        >
          {/* Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-mist" />
              <div className="space-y-2">
                <div className="w-24 h-3 bg-mist rounded" />
                <div className="w-16 h-2.5 bg-mist rounded" />
              </div>
            </div>
            <div className="w-6 h-6 rounded-full bg-mist" />
          </div>

          {/* Media Skeleton */}
          <div className="w-full aspect-[16/10] bg-mist" />

          {/* Action Bar */}
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex gap-4">
                <div className="w-12 h-6 bg-mist rounded-full" />
                <div className="w-12 h-6 bg-mist rounded-full" />
                <div className="w-8 h-6 bg-mist rounded-full" />
              </div>
              <div className="w-6 h-6 bg-mist rounded-full" />
            </div>
            <div className="h-3 bg-mist rounded w-4/5" />
            <div className="h-3 bg-mist rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
};
