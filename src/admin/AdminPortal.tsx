import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  LayoutDashboard,
  Sliders,
  CreditCard,
  Coins,
  Users,
  Fingerprint,
  Radar,
  FileText,
  LogOut,
  RefreshCw,
  Clock,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminPlansTab } from './AdminPlansTab';
import { AdminCreditsTab } from './AdminCreditsTab';
import { AdminUsersTab } from './AdminUsersTab';
import { AdminGuestsTab } from './AdminGuestsTab';
import { AdminScansTab } from './AdminScansTab';
import { AdminThreatIntelTab } from './AdminThreatIntelTab';
import { AdminAuditLogsTab } from './AdminAuditLogsTab';
import {
  AdminMetrics,
  AdminSystemSetting,
  AdminUserItem,
  AdminScanItem,
  AdminAuditLogEntry,
  AdminGuestUsageItem,
  AdminThreatIntelProvider,
  User,
} from '@verifeye/shared-contracts';

interface AdminPortalProps {
  adminUser?: User | null;
  onExit?: () => void;
  onSessionRevoked?: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ adminUser, onExit, onSessionRevoked }) => {
  const { user: contextUser } = useAuth();
  const user = adminUser || (contextUser?.role === 'admin' ? contextUser : null);

  // Strict Perimeter Access Guard: If not an explicitly authorized administrator, return clean 404
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#080909] flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-3xl font-extrabold text-[#E8EAE5]">404 — Not Found</h1>
        <p className="text-sm text-[#A5AAA4] mt-2 max-w-sm">
          The requested resource does not exist on this server.
        </p>
      </div>
    );
  }

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'settings' | 'plans' | 'credits' | 'users' | 'guests' | 'scans' | 'threat_intel' | 'audit_logs'
  >('dashboard');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live UTC Clock
  const [utcTime, setUtcTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Admin Data State
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [settings, setSettings] = useState<AdminSystemSetting[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [showcaseMode, setShowcaseMode] = useState<boolean>(true);
  const [usersList, setUsersList] = useState<AdminUserItem[]>([]);
  const [guestsList, setGuestsList] = useState<AdminGuestUsageItem[]>([]);
  const [scansList, setScansList] = useState<AdminScanItem[]>([]);
  const [providers, setProviders] = useState<AdminThreatIntelProvider[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalBanner, setGlobalBanner] = useState<{ text: string; isError?: boolean } | null>(null);

  // Load all operational telemetry
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [
        mRes,
        sRes,
        pRes,
        uRes,
        gRes,
        scRes,
        tiRes,
        lRes,
      ] = await Promise.all([
        fetch('/api/v1/admin/metrics', { credentials: 'include' }),
        fetch('/api/v1/admin/settings', { credentials: 'include' }),
        fetch('/api/v1/admin/plans', { credentials: 'include' }),
        fetch('/api/v1/admin/users', { credentials: 'include' }),
        fetch('/api/v1/admin/guests', { credentials: 'include' }),
        fetch('/api/v1/admin/scans', { credentials: 'include' }),
        fetch('/api/v1/admin/threat-intel', { credentials: 'include' }),
        fetch('/api/v1/admin/audit-logs', { credentials: 'include' }),
      ]);

      if (mRes.ok) {
        const data = await mRes.json();
        setMetrics(data.metrics);
      }
      if (sRes.ok) {
        const data = await sRes.json();
        setSettings(data.settings || []);
      }
      if (pRes.ok) {
        const data = await pRes.json();
        setPlans(data.plans || []);
        setShowcaseMode(data.showcaseMode ?? true);
      }
      if (uRes.ok) {
        const data = await uRes.json();
        setUsersList(data.users || []);
      }
      if (gRes.ok) {
        const data = await gRes.json();
        setGuestsList(data.guests || []);
      }
      if (scRes.ok) {
        const data = await scRes.json();
        setScansList(data.scans || []);
      }
      if (tiRes.ok) {
        const data = await tiRes.json();
        setProviders(data.providers || []);
      }
      if (lRes.ok) {
        const data = await lRes.json();
        setAuditLogs(data.logs || []);
      }
    } catch (err: any) {
      setGlobalBanner({ text: `Telemetry synchronization failed: ${err.message}`, isError: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Action Handlers
  const handleSaveSetting = async (key: string, value: string, reason?: string) => {
    const res = await fetch(`/api/v1/admin/settings/${key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Save failed');
    loadAllData();
  };

  const handleToggleMaintenance = async () => {
    const current = settings.find((s) => s.key === 'maintenance_mode')?.value === 'true';
    const nextVal = current ? 'false' : 'true';
    await handleSaveSetting('maintenance_mode', nextVal, 'Toggled from admin operations dashboard');
  };

  const handleToggleShowcase = async () => {
    const nextVal = showcaseMode ? 'false' : 'true';
    await handleSaveSetting('showcase_mode', nextVal, 'Toggled showcase pricing configuration');
    setShowcaseMode(!showcaseMode);
  };

  const handleUpdatePlan = async (planId: string, updates: any) => {
    const res = await fetch(`/api/v1/admin/plans/${planId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Plan update failed');
  };

  const handleAdjustCredits = async (userId: string, delta: number, reason: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/adjust-credits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delta, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Adjustment failed');
    return data;
  };

  const handleAssignPlan = async (userId: string, planId: string, reason: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/plan`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planId, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Plan assignment failed');
    return data;
  };

  const handleGrantCredits = async (userId: string, amount: number, reason: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/grant-credits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Credit grant failed');
    return data;
  };

  const handleRevokeCredits = async (userId: string, amount: number, reason: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/revoke-credits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Credit revocation failed');
    return data;
  };

  const handleRefundScan = async (scanId: string, reason: string) => {
    const res = await fetch(`/api/v1/admin/scans/${scanId}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Refund failed');
    return data;
  };

  const handleUpdateStatus = async (userId: string, status: 'active' | 'suspended', reason?: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, reason }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Status update failed');
  };

  const handleUpdateRole = async (userId: string, role: 'admin' | 'user') => {
    const res = await fetch(`/api/v1/admin/users/${userId}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Role change failed');
  };

  const handleResetPassword = async (userId: string, newPassword?: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPassword }),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Reset failed');
    return data.temporaryPassword;
  };

  const handleRevokeSessions = async (userId: string) => {
    const res = await fetch(`/api/v1/admin/users/${userId}/revoke-sessions`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Session revocation failed');
  };

  const handleResetGuestQuota = async (guestId: string) => {
    const res = await fetch(`/api/v1/admin/guests/${guestId}/reset`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Guest quota reset failed');
  };

  const handleCancelScan = async (scanId: string) => {
    const res = await fetch(`/api/v1/admin/scans/${scanId}/cancel`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Cancel scan failed');
  };

  const handleRetryScan = async (scanId: string) => {
    const res = await fetch(`/api/v1/admin/scans/${scanId}/retry`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Retry scan failed');
  };

  const handleTestProvider = async (providerId: string) => {
    const res = await fetch(`/api/v1/admin/threat-intel/${providerId}/test`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Test probe failed');
    return data;
  };

  const handleUpdateProvider = async (providerId: string, updates: any) => {
    const res = await fetch(`/api/v1/admin/threat-intel/${providerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.title || 'Provider update failed');
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/v1/admin/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    if (onExit) onExit();
  };

  const navItems = [
    { id: 'dashboard', label: 'Command Overview', icon: LayoutDashboard },
    { id: 'settings', label: 'System Settings', icon: Sliders },
    { id: 'plans', label: 'Plans & Pricing', icon: CreditCard, tag: showcaseMode ? '₹0 FREE' : undefined },
    { id: 'credits', label: 'Credit Ledger', icon: Coins },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'guests', label: 'Guest Freemium', icon: Fingerprint },
    { id: 'scans', label: 'Scan Operations', icon: ShieldAlert },
    { id: 'threat_intel', label: 'Threat Feeds', icon: Radar },
    { id: 'audit_logs', label: 'Audit Trail', icon: FileText },
  ];

  const guestLimitSetting = Number(settings.find((s) => s.key === 'guest_scan_limit')?.value || 10);
  const guestScanningEnabled = settings.find((s) => s.key === 'guest_scanning_enabled')?.value !== 'false';

  return (
    <div className="min-h-screen bg-[#080909] text-[#E8EAE5] flex flex-col font-sans antialiased selection:bg-[#DFFF72] selection:text-[#080909]">
      {/* SecOps Top Bar */}
      <header className="sticky top-0 z-40 bg-[#111211]/95 backdrop-blur-md border-b border-[rgba(232,234,229,0.10)] px-4 lg:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] lg:hidden"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center font-bold text-sm shadow-sm">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-[#E8EAE5]">
                  BLACK SWAN <span className="text-[#DFFF72]">VERIFEYE</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                  SEC-OPS
                </span>
              </div>
              <span className="text-[10px] text-[#777D77] font-mono hidden sm:inline-block">
                ISOLATED GOVERNANCE PORTAL
              </span>
            </div>
          </div>
        </div>

        {/* Center / Right Telemetry Badges */}
        <div className="flex items-center gap-3">
          {/* Live UTC Clock */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-[#DFFF72]" />
            <span>{utcTime}</span>
          </div>

          {/* Showcase Mode Indicator */}
          {showcaseMode && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#DFFF72]" />
              <span>SHOWCASE (₹0)</span>
            </div>
          )}

          {/* Admin Identity Pill */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-xs">
            <div className="w-2 h-2 rounded-full bg-[#DFFF72] animate-pulse" />
            <span className="font-mono text-[#A5AAA4] hidden sm:inline">{user.email}</span>
            <span className="text-[10px] font-bold text-[#DFFF72] uppercase font-mono">ADMIN</span>
          </div>

          {/* Refresh Action */}
          <button
            onClick={loadAllData}
            disabled={loading}
            className="p-1.5 rounded-xl bg-[#1B1D1B] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors"
            title="Refresh telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#DFFF72]' : ''}`} />
          </button>

          {/* Exit Ops Portal */}
          {onExit && (
            <button
              onClick={handleAdminLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1D1B] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-xs font-semibold text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-[#777D77]" />
              <span className="hidden sm:inline">Exit Control</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Dedicated Admin Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-[#111211] border-r border-[rgba(232,234,229,0.10)] flex flex-col pt-16 lg:pt-0 transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="p-4 space-y-1">
            <div className="px-3 py-2 text-[11px] font-bold text-[#777D77] uppercase tracking-wider font-mono">
              Operational Consoles
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] shadow-sm'
                      : 'text-[#A5AAA4] hover:text-[#E8EAE5] hover:bg-[#1B1D1B]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#DFFF72]' : 'text-[#777D77]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.tag && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono bg-[rgba(223,255,114,0.15)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                      {item.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Security Assurance Stamp */}
          <div className="mt-auto p-4 border-t border-[rgba(232,234,229,0.06)] text-[11px] text-[#777D77] font-mono space-y-1">
            <div className="flex items-center gap-1.5 text-[#A5AAA4] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6EE7B7]" />
              <span>ISOLATION ACTIVE</span>
            </div>
            <p className="text-[10px] text-[#777D77] leading-tight">
              Route concealed from public discovery. Non-admin access rejected with HTTP 404.
            </p>
          </div>
        </aside>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {globalBanner && (
            <div className={`mb-6 p-4 rounded-xl border text-xs flex items-center justify-between ${
              globalBanner.isError
                ? 'bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.30)] text-[#F87171]'
                : 'bg-[rgba(110,231,183,0.12)] border border-[rgba(110,231,183,0.30)] text-[#6EE7B7]'
            }`}>
              <div className="flex items-center gap-2">
                {globalBanner.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{globalBanner.text}</span>
              </div>
              <button
                onClick={() => setGlobalBanner(null)}
                className="text-[#A5AAA4] hover:text-[#E8EAE5]"
              >
                ✕
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <AdminDashboardTab
              metrics={metrics}
              loading={loading}
              onRefresh={loadAllData}
              onToggleMaintenance={handleToggleMaintenance}
              onToggleShowcase={handleToggleShowcase}
              onNavigateTab={(tab) => setActiveTab(tab as any)}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettingsTab
              settings={settings}
              loading={loading}
              onSaveSetting={handleSaveSetting}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'plans' && (
            <AdminPlansTab
              plans={plans}
              showcaseMode={showcaseMode}
              loading={loading}
              onToggleShowcase={handleToggleShowcase}
              onUpdatePlan={handleUpdatePlan}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'credits' && (
            <AdminCreditsTab
              metrics={metrics}
              users={usersList}
              onAdjustCredits={handleAdjustCredits}
              onRefundScan={handleRefundScan}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab
              users={usersList}
              plans={plans}
              currentUserEmail={user.email}
              loading={loading}
              onUpdateStatus={handleUpdateStatus}
              onUpdateRole={handleUpdateRole}
              onResetPassword={handleResetPassword}
              onRevokeSessions={handleRevokeSessions}
              onAssignPlan={handleAssignPlan}
              onGrantCredits={handleGrantCredits}
              onRevokeCredits={handleRevokeCredits}
              onAdjustCredits={handleAdjustCredits}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'guests' && (
            <AdminGuestsTab
              guests={guestsList}
              guestLimit={guestLimitSetting}
              guestScanningEnabled={guestScanningEnabled}
              loading={loading}
              onResetGuestQuota={handleResetGuestQuota}
              onUpdateGuestLimit={(lim) => handleSaveSetting('guest_scan_limit', String(lim), 'Adjusted guest scan limit')}
              onToggleGuestScanning={() => handleSaveSetting('guest_scanning_enabled', guestScanningEnabled ? 'false' : 'true', 'Toggled guest scanning gate')}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'scans' && (
            <AdminScansTab
              scans={scansList}
              loading={loading}
              onCancelScan={handleCancelScan}
              onRetryScan={handleRetryScan}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'threat_intel' && (
            <AdminThreatIntelTab
              providers={providers}
              loading={loading}
              onTestProvider={handleTestProvider}
              onUpdateProvider={handleUpdateProvider}
              onRefresh={loadAllData}
            />
          )}

          {activeTab === 'audit_logs' && (
            <AdminAuditLogsTab
              logs={auditLogs}
              loading={loading}
              onRefresh={loadAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPortal;
