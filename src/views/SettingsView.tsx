import React, { useState } from 'react';
import {
  User,
  Shield,
  Key,
  Bell,
  Sliders,
  Check,
  Smartphone,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Save,
  Laptop,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const SettingsView: React.FC<{ navigateTo: (v: string) => void }> = ({ navigateTo }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'account' | 'security' | 'notifications' | 'scanning'>('account');

  // Form states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  // Notification toggles
  const [emailOnCritical, setEmailOnCritical] = useState(true);
  const [emailOnMonitoringDrift, setEmailOnMonitoringDrift] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  // Scanning preferences
  const [scanDepth, setScanDepth] = useState<'standard' | 'deep'>('standard');
  const [detectDarkPatterns, setDetectDarkPatterns] = useState(true);
  const [passiveHeuristicsOnly, setPassiveHeuristicsOnly] = useState(true);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!newPassword || newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match or are empty.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters in length.');
      return;
    }

    setPasswordSubmitting(true);
    try {
      const res = await fetch('/api/v1/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.title || 'Failed to update password');
      }

      setSaveSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setPasswordSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#E8EAE5] tracking-tight">
          Account & Security Settings
        </h1>
        <p className="text-xs text-[#A5AAA4] mt-1">
          Manage your identity credentials, multi-factor authentication, security alert policies, and scanning engine parameters.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[rgba(232,234,229,0.10)] pb-2">
        <button
          onClick={() => setActiveTab('account')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'account'
              ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
              : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Account Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'security'
              ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
              : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Security & 2FA</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'notifications'
              ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
              : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Alerts & Notifications</span>
        </button>

        <button
          onClick={() => setActiveTab('scanning')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'scanning'
              ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
              : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Scanner Engine</span>
        </button>
      </div>

      {/* Tab: Account Profile */}
      {activeTab === 'account' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 md:col-span-2 space-y-5">
            <h2 className="text-sm font-semibold text-[#E8EAE5]">Profile Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  Primary Email Address
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full h-10 px-3.5 rounded-xl border border-[rgba(232,234,229,0.10)] bg-[#111211] text-xs text-[#E8EAE5] font-medium"
                  />
                  <Badge variant="clean">Verified</Badge>
                </div>
                <p className="text-[11px] text-[#777D77] mt-1.5">
                  Email addresses are strictly protected. Used for sign in and cryptographic OTP verification.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  Account Identifier
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.id || 'usr_anonymous'}
                  className="w-full h-10 px-3.5 rounded-xl border border-[rgba(232,234,229,0.10)] bg-[#111211] text-xs text-[#A5AAA4] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  Assigned Role
                </label>
                <div className="flex items-center gap-2">
                  <Badge variant={user?.role === 'admin' ? 'critical' : 'lime'}>
                    {user?.role === 'admin' ? 'System Administrator' : 'Standard Security Operator'}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#E8EAE5]">Active Plan</h2>
            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(223,255,114,0.28)]">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#DFFF72]">
                Subscription Tier
              </span>
              <div className="text-lg font-bold text-[#E8EAE5] mt-0.5">
                {user?.role === 'admin' ? 'Enterprise / Admin' : 'VERIFEYE Pro'}
              </div>
              <p className="text-xs text-[#A5AAA4] mt-1 leading-relaxed">
                Full access to all 6 detectors, continuous monitoring, and automated report exports.
              </p>
            </div>
            <Button variant="outline" size="sm" className="w-full h-10" onClick={() => navigateTo('billing')}>
              Manage Subscription & Credits
            </Button>
          </Card>
        </div>
      )}

      {/* Tab: Security & 2FA */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-[#E8EAE5] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#DFFF72]" />
                Change Account Password
              </h2>
              <p className="text-xs text-[#A5AAA4] mt-0.5">
                Update your password. Requires your current password to authorize.
              </p>
            </div>

            {saveSuccess && (
              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(110,231,183,0.3)] text-xs text-[#6EE7B7] flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Password updated securely.</span>
              </div>
            )}

            {passwordError && (
              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(248,113,113,0.3)] text-xs text-[#F87171] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0" />
                  <span>{passwordError}</span>
                </div>
                <button type="button" onClick={() => setPasswordError(null)} className="text-[#F87171] hover:text-white font-bold ml-2">✕</button>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
                  placeholder="••••••••••••"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
                  placeholder="Minimum 8 characters"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-[rgba(232,234,229,0.14)] bg-[#111211] text-xs text-[#E8EAE5] placeholder-[#777D77] focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
                  placeholder="••••••••••••"
                />
              </div>

              <Button type="submit" size="sm" className="h-10 px-5" loading={passwordSubmitting} disabled={passwordSubmitting}>
                <Save className="w-3.5 h-3.5 mr-1.5" />
                {passwordSubmitting ? 'Updating Password...' : 'Update Password'}
              </Button>
            </form>
          </Card>

          {/* 2FA Card */}
          <Card className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#E8EAE5] flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#DFFF72]" />
                  Two-Factor Authentication (TOTP)
                </h2>
                <p className="text-xs text-[#A5AAA4] mt-1 max-w-xl leading-relaxed">
                  Require a dynamic 6-digit TOTP code from Google Authenticator, Authy, or 1Password when creating API keys, rotating secrets, or logging in from unfamiliar networks.
                </p>
              </div>
              <Badge variant="lime">RFC 6238</Badge>
            </div>

            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#1B1D1B] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#E8EAE5]">
                    Authenticator App
                  </div>
                  <div className="text-[11px] text-[#777D77]">
                    Protects API Key generation & sensitive account changes
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" className="h-10 px-4" onClick={() => navigateTo('api_keys')}>
                Configure 2FA
              </Button>
            </div>
          </Card>

          {/* Active Sessions */}
          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#E8EAE5] flex items-center gap-2">
              <Laptop className="w-4 h-4 text-[#777D77]" />
              Active Browser Sessions
            </h2>
            <div className="divide-y divide-[rgba(232,234,229,0.06)] text-xs">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-[#E8EAE5]">Current Chrome Session</p>
                  <p className="text-[11px] text-[#777D77]">HTTP-Only Cookie • Last active: Just now</p>
                </div>
                <Badge variant="clean">Active Now</Badge>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab: Alerts & Notifications */}
      {activeTab === 'notifications' && (
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-[#E8EAE5]">Security Alerts & Email Dispatch</h2>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Choose which findings trigger real-time SMTP emails to your registered address.
            </p>
          </div>

          <div className="space-y-4 divide-y divide-[rgba(232,234,229,0.06)]">
            <div className="pt-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E8EAE5]">
                  Critical Threat Alert
                </p>
                <p className="text-[11px] text-[#777D77]">
                  Notify immediately if a scan detects Phishing or Active Bait-and-Switch traps.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailOnCritical}
                onChange={(e) => setEmailOnCritical(e.target.checked)}
                className="rounded border-[rgba(232,234,229,0.2)] bg-[#111211] text-[#DFFF72] focus:ring-[#DFFF72] accent-[#DFFF72]"
              />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E8EAE5]">
                  Continuous Monitoring Drift Alert
                </p>
                <p className="text-[11px] text-[#777D77]">
                  Notify when a scheduled verification detects new security vulnerabilities on monitored targets.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailOnMonitoringDrift}
                onChange={(e) => setEmailOnMonitoringDrift(e.target.checked)}
                className="rounded border-[rgba(232,234,229,0.2)] bg-[#111211] text-[#DFFF72] focus:ring-[#DFFF72] accent-[#DFFF72]"
              />
            </div>

            <div className="pt-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E8EAE5]">
                  Weekly Threat & Credit Digest
                </p>
                <p className="text-[11px] text-[#777D77]">
                  Summary of all domains scanned and remaining credits sent every Monday morning.
                </p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(e) => setWeeklyDigest(e.target.checked)}
                className="rounded border-[rgba(232,234,229,0.2)] bg-[#111211] text-[#DFFF72] focus:ring-[#DFFF72] accent-[#DFFF72]"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Tab: Scanner Engine */}
      {activeTab === 'scanning' && (
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-[#E8EAE5]">Heuristic Scanning Engine Configuration</h2>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Fine-tune the behavior of passive checks and dark pattern detection engines.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] mb-1.5">
                Default Scan Profile
              </label>
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <button
                  type="button"
                  onClick={() => setScanDepth('standard')}
                  className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                    scanDepth === 'standard'
                      ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.10)] text-[#DFFF72] font-semibold'
                      : 'border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#A5AAA4]'
                  }`}
                >
                  <div className="text-[#E8EAE5] font-semibold">Standard Heuristics</div>
                  <div className="text-[10px] text-[#777D77] font-normal mt-0.5">1 credit • 1-2 sec execution</div>
                </button>

                <button
                  type="button"
                  onClick={() => setScanDepth('deep')}
                  className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                    scanDepth === 'deep'
                      ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.10)] text-[#DFFF72] font-semibold'
                      : 'border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#A5AAA4]'
                  }`}
                >
                  <div className="text-[#E8EAE5] font-semibold">Deep Behavioral Analysis</div>
                  <div className="text-[10px] text-[#777D77] font-normal mt-0.5">3 credits • DOM mutation checks</div>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={detectDarkPatterns}
                  onChange={(e) => setDetectDarkPatterns(e.target.checked)}
                  className="rounded border-[rgba(232,234,229,0.2)] bg-[#111211] text-[#DFFF72] focus:ring-[#DFFF72] accent-[#DFFF72]"
                />
                <span className="text-xs font-semibold text-[#E8EAE5]">
                  Enable Dark Pattern & Deceptive Countdown Detection
                </span>
              </label>
              <p className="text-[11px] text-[#777D77] ml-6 mt-0.5">
                Detect artificial urgency, fake scarcity, and confirm-shaming prompts.
              </p>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={passiveHeuristicsOnly}
                  onChange={(e) => setPassiveHeuristicsOnly(e.target.checked)}
                  className="rounded border-[rgba(232,234,229,0.2)] bg-[#111211] text-[#DFFF72] focus:ring-[#DFFF72] accent-[#DFFF72]"
                />
                <span className="text-xs font-semibold text-[#E8EAE5]">
                  Enforce Strictly Passive Scanning (Zero-Intrusion Guarantee)
                </span>
              </label>
              <p className="text-[11px] text-[#777D77] ml-6 mt-0.5">
                Never submit active attack payloads. Complies with ethical web transparency guidelines.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
