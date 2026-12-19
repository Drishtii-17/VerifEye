import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => {
  return (
    <div className={`animate-pulse bg-[#252725] border border-[rgba(232,234,229,0.06)] rounded-md ${className}`} />
  );
};
