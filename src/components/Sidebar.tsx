import React from 'react';
import {
  LayoutDashboard,
  ShieldPlus,
  History,
  LineChart,
  Radio,
  Coins,
  KeyRound,
  Settings,
  LogOut,
  ShieldCheck,
  ChevronRight,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentView: string;
  navigateTo: (view: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, navigateTo, isOpen = true, onClose }) => {
  const { user, creditBalance, logout } = useAuth();

  const navigationGroups = [
    {
      label: 'Overview',
      items: [
        { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'scans', label: 'Scan History', icon: <History className="w-4 h-4" /> },
        { id: 'analytics', label: 'Risk Analytics', icon: <LineChart className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Security & Scans',
      items: [
        { id: 'new_scan', label: 'Website Scanner', icon: <ShieldPlus className="w-4 h-4" /> },
        { id: 'monitoring', label: 'Continuous Monitoring', icon: <Radio className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Workspace',
      items: [
        { id: 'billing', label: 'Credits & Billing', icon: <Coins className="w-4 h-4" /> },
        { id: 'api_keys', label: 'API Keys', icon: <KeyRound className="w-4 h-4" /> },
        { id: 'settings', label: 'Account & Security', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 w-64 glass-sidebar border-r border-[rgba(232,234,229,0.08)] bg-[#111211]/95 flex flex-col transition-transform duration-250 ease-out will-change-transform lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[rgba(232,234,229,0.08)]">
        <div
          onClick={() => navigateTo('overview')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-[#DFFF72] text-[#080909] flex items-center justify-center font-bold shadow-md shadow-[#DFFF72]/20 group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-[#E8EAE5]">VERIFEYE</span>
            </div>
            <span className="text-[10px] text-[#A5AAA4] font-medium uppercase tracking-wider">SecOps Dashboard</span>
          </div>
        </div>
      </div>

      {/* Credit Summary Card in Sidebar */}
      <div className="p-4">
        <div className="p-3.5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#A5AAA4] font-medium flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-[#DFFF72]" />
              Scan Credits
            </span>
            <span className="font-bold tabular-nums text-[#E8EAE5] text-sm">
              {creditBalance.toLocaleString()}
            </span>
          </div>
          <button
            onClick={() => navigateTo('billing')}
            className="w-full mt-2 py-1.5 text-[11px] font-semibold text-[#080909] hover:bg-[#ebff99] flex items-center justify-center gap-1 bg-[#DFFF72] rounded-lg shadow-sm transition-colors"
          >
            <span>Top Up / Manage</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 space-y-4 overflow-y-auto">
        {navigationGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
              {group.label}
            </div>

            {group.items.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigateTo(item.id);
                    if (onClose) onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-[background-color,border-color,color] duration-150 ease-out ${
                    isActive
                      ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] font-semibold shadow-xs'
                      : 'text-[#A5AAA4] hover:bg-[#1B1D1B] hover:text-[#E8EAE5] border border-transparent font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-[#DFFF72]' : 'text-[#777D77] group-hover:text-[#E8EAE5]'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#DFFF72] shadow-[0_0_6px_#DFFF72]" />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Profile & Logout */}
      <div className="p-3 border-t border-[rgba(232,234,229,0.08)]">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)]">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#252725] text-[#DFFF72] border border-[#DFFF72]/20 flex items-center justify-center font-bold text-xs shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#E8EAE5] truncate">
                {user?.email}
              </p>
              <p className="text-[10px] text-[#A5AAA4] capitalize">
                {user?.role === 'admin' ? 'Administrator' : 'Verified User'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 text-[#777D77] hover:text-rose-400 rounded-lg hover:bg-[#252725] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
