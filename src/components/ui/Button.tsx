import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'neon' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold tracking-tight transition-[background-color,border-color,color,box-shadow,transform] duration-180 ease-out focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#DFFF72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080909] disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variantStyles: Record<ButtonVariant, string> = {
    primary: 'bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-bold shadow-md shadow-[#DFFF72]/20 border border-[#DFFF72]/40',
    neon: 'bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-bold shadow-lg shadow-[#DFFF72]/30 border border-[#DFFF72]/50',
    secondary: 'bg-[#1B1D1B] hover:bg-[#252725] text-[#E8EAE5] border border-[rgba(232,234,229,0.10)] font-medium hover:border-[rgba(232,234,229,0.20)]',
    outline: 'border border-[rgba(232,234,229,0.16)] hover:bg-[rgba(232,234,229,0.06)] text-[#E8EAE5] font-medium hover:border-[rgba(232,234,229,0.25)]',
    ghost: 'hover:bg-[rgba(232,234,229,0.06)] text-[#A5AAA4] hover:text-[#E8EAE5] font-medium',
    danger: 'bg-[rgba(248,113,113,0.14)] hover:bg-[rgba(248,113,113,0.24)] text-[#F87171] border border-[rgba(248,113,113,0.35)] font-semibold shadow-xs',
  };

  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
    md: 'h-10 px-4 text-xs sm:text-sm gap-2 rounded-xl',
    lg: 'h-11 sm:h-12 px-5 sm:px-6 text-sm sm:text-base gap-2.5 rounded-xl',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : icon}
      <span>{children}</span>
    </button>
  );
};
