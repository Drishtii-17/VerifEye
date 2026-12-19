import React from 'react';

export type BadgeVariant = 'clean' | 'low' | 'medium' | 'high' | 'critical' | 'info' | 'neutral' | 'indigo' | 'lime';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
  size = 'md',
}) => {
  const variantStyles: Record<BadgeVariant, string> = {
    clean: 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)]',
    low: 'bg-[rgba(96,165,250,0.12)] text-[#60A5FA] border border-[rgba(96,165,250,0.3)]',
    medium: 'bg-[rgba(250,204,21,0.12)] text-[#FACC15] border border-[rgba(250,204,21,0.3)]',
    high: 'bg-[rgba(251,146,60,0.12)] text-[#FB923C] border border-[rgba(251,146,60,0.3)]',
    critical: 'bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.3)] shadow-[0_0_12px_rgba(248,113,113,0.2)]',
    info: 'bg-[rgba(223,255,114,0.12)] text-[#DFFF72] border border-[rgba(223,255,114,0.3)]',
    lime: 'bg-[rgba(223,255,114,0.14)] text-[#DFFF72] border border-[rgba(223,255,114,0.35)] shadow-[0_0_12px_rgba(223,255,114,0.15)]',
    indigo: 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.25)]',
    neutral: 'bg-[rgba(232,234,229,0.06)] text-[#A5AAA4] border border-[rgba(232,234,229,0.12)]',
  };

  const sizeStyles = size === 'sm' ? 'h-5 px-2 text-[10px] leading-none rounded-md' : 'h-6 px-2.5 text-[11px] sm:text-xs leading-none rounded-lg';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold ${variantStyles[variant]} ${sizeStyles} ${className}`}
    >
      {children}
    </span>
  );
};
