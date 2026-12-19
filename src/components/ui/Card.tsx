import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  variant?: 'glass' | 'elevated' | 'plain';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = false,
  variant = 'glass',
}) => {
  const variantStyles = {
    glass: 'glass-panel text-[#E8EAE5]',
    elevated: 'glass-card-elevated text-[#E8EAE5] rounded-2xl',
    plain: 'bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-2xl text-[#E8EAE5]',
  };

  return (
    <div
      className={`${variantStyles[variant]} p-5 sm:p-6 ${
        hoverEffect ? 'hover:border-[rgba(223,255,114,0.3)] hover:shadow-lg hover:shadow-[rgba(223,255,114,0.06)] hover:-translate-y-0.5 transition-all duration-200' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  action,
  className = '',
}) => {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h3 className="font-semibold text-base sm:text-lg text-[#E8EAE5] tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-[#A5AAA4] mt-1 leading-relaxed">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
