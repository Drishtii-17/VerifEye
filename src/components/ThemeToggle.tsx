import React from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';
import { useTheme, ThemeMode } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, setTheme } = useTheme();

  const options: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
    { mode: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
    { mode: 'system', label: 'Device', icon: <Laptop className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className={`inline-flex items-center p-0.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] backdrop-blur-md shadow-inner ${className}`}>
      {options.map((opt) => {
        const isActive = theme === opt.mode;
        return (
          <button
            key={opt.mode}
            onClick={() => setTheme(opt.mode)}
            title={`Theme: ${opt.label}`}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition-all duration-150 ${
              isActive
                ? 'bg-[#DFFF72] text-[#080909] shadow-xs'
                : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
            }`}
          >
            {opt.icon}
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
