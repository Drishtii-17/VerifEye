import React, { useState } from 'react';
import {
  Sliders,
  AlertTriangle,
  Save,
  CheckCircle2,
  Lock,
  Globe,
  Gauge,
  Flag,
  RotateCcw,
  Info,
  ShieldAlert
} from 'lucide-react';
import { AdminSystemSetting } from '@verifeye/shared-contracts';

interface AdminSettingsTabProps {
  settings: AdminSystemSetting[];
  loading: boolean;
  onSaveSetting: (key: string, value: string, reason?: string) => Promise<void>;
  onRefresh: () => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  loading,
  onSaveSetting,
  onRefresh,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'general' | 'scanning' | 'security' | 'features'>('all');
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ key: string; message: string; isError?: boolean } | null>(null);

  // Critical setting confirmation dialog
  const [pendingConfirm, setPendingConfirm] = useState<{ key: string; value: string; label: string } | null>(null);
  const [confirmReason, setConfirmReason] = useState('');

  // Extract settings into a lookup map
  const getSetting = (key: string) => settings.find((s) => s.key === key);

  const getEffectiveValue = (key: string) => {
    if (editValues[key] !== undefined) return editValues[key];
    const s = getSetting(key);
    return s ? s.value : '';
  };

  const handleInputChange = (key: string, val: string) => {
    setEditValues((prev) => ({ ...prev, [key]: val }));
    setFeedback(null);
  };

  const handleToggle = async (key: string, currentVal: string) => {
    const nextVal = currentVal === 'true' ? 'false' : 'true';
    if (key === 'maintenance_mode') {
      setPendingConfirm({
        key,
        value: nextVal,
        label: nextVal === 'true' ? 'Activate Platform Maintenance Mode' : 'Deactivate Platform Maintenance Mode',
      });
      return;
    }
    await executeSave(key, nextVal, 'Toggled from admin settings tab');
  };

  const executeSave = async (key: string, value: string, reason?: string) => {
    setSavingKey(key);
    setFeedback(null);
    try {
      await onSaveSetting(key, value, reason);
      setFeedback({ key, message: 'Setting saved and applied live.' });
      setEditValues((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    } catch (err: any) {
      setFeedback({ key, message: err.message || 'Save failed', isError: true });
    } finally {
      setSavingKey(null);
    }
  };

  const categories = [
    { id: 'all', label: 'All Settings' },
    { id: 'general', label: 'General & Access' },
    { id: 'scanning', label: 'Scanning & Limits' },
    { id: 'security', label: 'Security & Telemetry' },
    { id: 'features', label: 'Feature Toggles' },
  ];

  const filteredSettings = settings.filter((s) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'general') return ['maintenance_mode', 'registration_enabled', 'app_name'].includes(s.key);
    if (activeCategory === 'scanning') return ['guest_scanning_enabled', 'guest_scan_limit', 'max_concurrent_scans', 'default_scan_profile'].includes(s.key);
    if (activeCategory === 'security') return ['rate_limit_per_minute', 'data_retention_days'].includes(s.key);
    if (activeCategory === 'features') return ['feature_flags', 'threat_intel_config'].includes(s.key);
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#DFFF72]" />
            Global Platform Configuration
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Dynamic, database-backed parameters governing scan quotas, guest allowances, rate limits, and access gates.
          </p>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-1.5 p-1 bg-[#111211] border border-[rgba(232,234,229,0.10)] rounded-xl overflow-x-auto">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === c.id
                  ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
                  : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Global alert if maintenance is active */}
      {getEffectiveValue('maintenance_mode') === 'true' && (
        <div className="p-4 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.28)] text-[#F87171] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold uppercase tracking-wider">Warning: Maintenance Mode is Enabled</p>
            <p className="text-[#F87171]/80">
              Non-admin users and guest scans are currently blocked with HTTP 503 Service Unavailable. Only authorized administrators can perform operations.
            </p>
          </div>
        </div>
      )}

      {/* Settings Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Maintenance Mode */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#F87171]" />
                Maintenance Mode
              </span>
              <p className="text-xs text-[#A5AAA4] leading-relaxed">
                When active, all non-admin scan submissions and user actions receive HTTP 503.
              </p>
            </div>
            <button
              onClick={() => handleToggle('maintenance_mode', getEffectiveValue('maintenance_mode'))}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                getEffectiveValue('maintenance_mode') === 'true'
                  ? 'bg-[#F87171] text-white shadow-lg shadow-[rgba(248,113,113,0.30)]'
                  : 'bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              {getEffectiveValue('maintenance_mode') === 'true' ? 'ACTIVE' : 'DISABLED'}
            </button>
          </div>
          <div className="text-[11px] text-[#777D77] font-mono">
            Key: <span className="text-[#A5AAA4]">maintenance_mode</span>
          </div>
        </div>

        {/* Public Registration */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#DFFF72]" />
                User Registration Gate
              </span>
              <p className="text-xs text-[#A5AAA4] leading-relaxed">
                Permit new account self-registration. When disabled, only admins can provision accounts.
              </p>
            </div>
            <button
              onClick={() => handleToggle('registration_enabled', getEffectiveValue('registration_enabled'))}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                getEffectiveValue('registration_enabled') === 'true'
                  ? 'bg-[#DFFF72] text-[#080909] font-extrabold shadow-lg shadow-[rgba(223,255,114,0.20)]'
                  : 'bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              {getEffectiveValue('registration_enabled') === 'true' ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
          <div className="text-[11px] text-[#777D77] font-mono">
            Key: <span className="text-[#A5AAA4]">registration_enabled</span>
          </div>
        </div>

        {/* Guest Scanning Gate */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#DFFF72]" />
                Guest Scanning Availability
              </span>
              <p className="text-xs text-[#A5AAA4] leading-relaxed">
                Allow unauthenticated visitors and extension users to submit light/standard scans without login.
              </p>
            </div>
            <button
              onClick={() => handleToggle('guest_scanning_enabled', getEffectiveValue('guest_scanning_enabled'))}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                getEffectiveValue('guest_scanning_enabled') === 'true'
                  ? 'bg-[#DFFF72] text-[#080909] font-extrabold shadow-lg shadow-[rgba(223,255,114,0.20)]'
                  : 'bg-[#111211] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              {getEffectiveValue('guest_scanning_enabled') === 'true' ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
          <div className="text-[11px] text-[#777D77] font-mono">
            Key: <span className="text-[#A5AAA4]">guest_scanning_enabled</span>
          </div>
        </div>

        {/* Guest Scan Limit */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#DFFF72]" />
              Guest Free Scan Allowance
            </span>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              Number of free scans allocated to each guest ID before requiring account creation (default 10).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="100"
              value={getEffectiveValue('guest_scan_limit')}
              onChange={(e) => handleInputChange('guest_scan_limit', e.target.value)}
              className="w-24 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs font-mono focus:border-[#DFFF72] outline-none"
            />
            <button
              onClick={() => executeSave('guest_scan_limit', getEffectiveValue('guest_scan_limit'))}
              disabled={savingKey === 'guest_scan_limit'}
              className="px-3 py-1.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {savingKey === 'guest_scan_limit' ? 'Saving...' : 'Save'}
            </button>
            {feedback?.key === 'guest_scan_limit' && (
              <span className={`text-[11px] ${feedback.isError ? 'text-[#F87171]' : 'text-[#6EE7B7]'}`}>
                {feedback.message}
              </span>
            )}
          </div>
        </div>

        {/* Rate Limit Per Minute */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-[#DFFF72]" />
              API Rate Limit (Req/min)
            </span>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              Default rate limit sliding window per IP address for standard API interactions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="10"
              max="1000"
              value={getEffectiveValue('rate_limit_per_minute')}
              onChange={(e) => handleInputChange('rate_limit_per_minute', e.target.value)}
              className="w-24 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs font-mono focus:border-[#DFFF72] outline-none"
            />
            <button
              onClick={() => executeSave('rate_limit_per_minute', getEffectiveValue('rate_limit_per_minute'))}
              disabled={savingKey === 'rate_limit_per_minute'}
              className="px-3 py-1.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {savingKey === 'rate_limit_per_minute' ? 'Saving...' : 'Save'}
            </button>
            {feedback?.key === 'rate_limit_per_minute' && (
              <span className={`text-[11px] ${feedback.isError ? 'text-[#F87171]' : 'text-[#6EE7B7]'}`}>
                {feedback.message}
              </span>
            )}
          </div>
        </div>

        {/* Max Concurrent Scans */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#DFFF72]" />
              Max Concurrent Scans Per Node
            </span>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              Maximum asynchronous scan threads executing threat heuristics simultaneously.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="50"
              value={getEffectiveValue('max_concurrent_scans')}
              onChange={(e) => handleInputChange('max_concurrent_scans', e.target.value)}
              className="w-24 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs font-mono focus:border-[#DFFF72] outline-none"
            />
            <button
              onClick={() => executeSave('max_concurrent_scans', getEffectiveValue('max_concurrent_scans'))}
              disabled={savingKey === 'max_concurrent_scans'}
              className="px-3 py-1.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {savingKey === 'max_concurrent_scans' ? 'Saving...' : 'Save'}
            </button>
            {feedback?.key === 'max_concurrent_scans' && (
              <span className={`text-[11px] ${feedback.isError ? 'text-[#F87171]' : 'text-[#6EE7B7]'}`}>
                {feedback.message}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Critical Action */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-sm animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(248,113,113,0.35)] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#F87171]">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#E8EAE5]">Critical Setting Confirmation</h3>
            </div>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              You are about to change <strong className="text-[#F87171]">{pendingConfirm.label}</strong>. This takes immediate effect across all incoming API traffic.
            </p>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#A5AAA4]">Mandatory Audit Reason (min 5 chars):</label>
              <input
                type="text"
                placeholder="e.g., Scheduled core database migration"
                value={confirmReason}
                onChange={(e) => setConfirmReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs outline-none focus:border-[#F87171]"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setPendingConfirm(null);
                  setConfirmReason('');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#111211] hover:bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] hover:text-[#E8EAE5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={confirmReason.trim().length < 5}
                onClick={async () => {
                  const target = pendingConfirm;
                  setPendingConfirm(null);
                  await executeSave(target.key, target.value, confirmReason.trim());
                  setConfirmReason('');
                }}
                className="px-4 py-1.5 rounded-xl bg-[#F87171] hover:bg-[#ef4444] text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
