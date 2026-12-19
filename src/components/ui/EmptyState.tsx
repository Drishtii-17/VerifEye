import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div className={`p-8 sm:p-12 text-center rounded-2xl border border-dashed border-[rgba(232,234,229,0.15)] bg-[#111211]/50 ${className}`}>
      <div className="w-12 h-12 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)] text-[#A5AAA4] flex items-center justify-center mx-auto mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-bold text-[#E8EAE5] tracking-tight">{title}</h3>
      <p className="text-xs text-[#777D77] max-w-sm mx-auto mt-1 mb-4">{description}</p>
      {actionText && onAction && (
        <Button size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};
