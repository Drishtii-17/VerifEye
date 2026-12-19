import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Clock,
  Sparkles,
  Lock,
  QrCode,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Info,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ApiKeyItem, TwoFactorStatus, TwoFactorSetupResponse } from '@verifeye/shared-contracts';

export const ApiKeysView: React.FC<{ navigateTo: (v: string) => void }> = ({ navigateTo }) => {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [planIncludesApiKeys, setPlanIncludesApiKeys] = useState<boolean>(true);
  const [loadingKeys, setLoadingKeys] = useState<boolean>(true);
  const [twoFactorStatus, setTwoFactorStatus] = useState<TwoFactorStatus>({ enabled: false });

  // Creation modal & form state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['scans:read', 'scans:write']);
  const [totpCodeInput, setTotpCodeInput] = useState('');
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [copied, setCopied] = useState(false);

  // 2FA Enrollment modal state
  const [isTwoFactorModalOpen, setIsTwoFactorModalOpen] = useState(false);
  const [twoFactorSetupData, setTwoFactorSetupData] = useState<TwoFactorSetupResponse | null>(null);
  const [setupCodeInput, setSetupCodeInput] = useState('');
  const [setupError, setSetupError] = useState<string | null>(null);
  const [settingUp2fa, setSettingUp2fa] = useState(false);

  // Rotation / Revocation modal state
  const [targetKeyForAction, setTargetKeyForAction] = useState<{ id: string; name: string; type: 'revoke' | 'rotate' } | null>(null);
  const [actionTotpCode, setActionTotpCode] = useState('');

  const availableScopes = [
    { id: 'scans:read', label: 'scans:read', desc: 'Query scan records, risk scores, and findings telemetry' },
    { id: 'scans:write', label: 'scans:write', desc: 'Dispatch active security scans (deducts subscription credits)' },
    { id: 'reports:export', label: 'reports:export', desc: 'Download JSON, CSV, HTML, and XLSX compliance reports' },
    { id: 'monitoring:write', label: 'monitoring:write', desc: 'Configure continuous monitoring target URLs' },
  ];

  // 1. Fetch Keys and 2FA status on mount
  useEffect(() => {
    fetchKeys();
    fetchTwoFactorStatus();
  }, []);

  const fetchKeys = async () => {
    try {
      setLoadingKeys(true);
      const res = await fetch('/api/v1/account/api-keys', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setKeys(data.keys || []);
        setPlanIncludesApiKeys(data.planIncludesApiKeys ?? true);
      }
    } catch {
      // ignore
    } finally {
      setLoadingKeys(false);
    }
  };

  const fetchTwoFactorStatus = async () => {
    try {
      const res = await fetch('/api/v1/account/2fa/status', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setTwoFactorStatus(data);
      }
    } catch {
      // ignore
    }
  };

  const toggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((s) => s !== scopeId) : [...prev, scopeId]
    );
  };

  // 2. 2FA Enrollment Handlers
  const handleStart2faSetup = async () => {
    setSetupError(null);
    setSettingUp2fa(true);
    try {
      const res = await fetch('/api/v1/account/2fa/setup', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to initiate 2FA setup');
      setTwoFactorSetupData(data);
      setIsTwoFactorModalOpen(true);
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setSettingUp2fa(false);
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupCodeInput.trim()) return;
    setSetupError(null);
    setSettingUp2fa(true);

    try {
      const res = await fetch('/api/v1/account/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: setupCodeInput.trim() }),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Invalid 2FA verification code');

      setTwoFactorStatus({ enabled: true, verifiedAt: new Date().toISOString() });
      setIsTwoFactorModalOpen(false);
      setSetupCodeInput('');
      setTwoFactorSetupData(null);
    } catch (err: any) {
      setSetupError(err.message);
    } finally {
      setSettingUp2fa(false);
    }
  };

  // 3. API Key Creation (Gated by 2FA)
  const handleOpenCreateModal = () => {
    setActionError(null);
    setCreatedSecret(null);
    setTotpCodeInput('');
    setNewKeyName('');

    if (!twoFactorStatus.enabled) {
      // Guide user through 2FA setup first
      handleStart2faSetup();
      return;
    }

    setIsCreateModalOpen(true);
  };

  const handleSubmitCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim() || !totpCodeInput.trim()) return;
    setActionError(null);
    setSubmittingAction(true);

    try {
      const res = await fetch('/api/v1/account/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newKeyName.trim(),
          scopes: selectedScopes,
          totpCode: totpCodeInput.trim(),
        }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.title || 'Failed to create API key');
      }

      setCreatedSecret(data.secret);
      fetchKeys();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  // 4. API Key Rotation (Gated by 2FA)
  const handleConfirmRotate = async () => {
    if (!targetKeyForAction || !actionTotpCode.trim()) return;
    setActionError(null);
    setSubmittingAction(true);

    try {
      const res = await fetch(`/api/v1/account/api-keys/${targetKeyForAction.id}/rotate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ totpCode: actionTotpCode.trim() }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Rotation failed');

      setCreatedSecret(data.newSecret);
      setTargetKeyForAction(null);
      setActionTotpCode('');
      fetchKeys();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  // 5. API Key Revocation (Gated by 2FA)
  const handleConfirmRevoke = async () => {
    if (!targetKeyForAction || !actionTotpCode.trim()) return;
    setActionError(null);
    setSubmittingAction(true);

    try {
      const res = await fetch(`/api/v1/account/api-keys/${targetKeyForAction.id}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ totpCode: actionTotpCode.trim() }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Revocation failed');

      setTargetKeyForAction(null);
      setActionTotpCode('');
      fetchKeys();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setSubmittingAction(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#E8EAE5] tracking-tight">
              API Keys & Developer Credentials
            </h1>
            <Badge variant="lime">REST v1</Badge>
          </div>
          <p className="text-xs text-[#777D77] mt-1">
            Programmatically trigger security scans, query threat telemetry, and export compliance reports from your CI/CD pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 px-3.5" onClick={() => navigateTo('docs')}>
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            API Documentation
          </Button>
          <Button
            size="sm"
            className="h-9 px-4"
            disabled={!planIncludesApiKeys}
            onClick={handleOpenCreateModal}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Create API Key
          </Button>
        </div>
      </div>

      {/* Plan Entitlement Warning if Free/Community */}
      {!planIncludesApiKeys && (
        <div className="p-4 rounded-2xl bg-[#111211] border border-[rgba(250,204,21,0.25)] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
          <div className="text-xs text-[#E8EAE5] space-y-1">
            <p className="font-semibold text-[#FACC15]">API Key Access Requires a Pro or Enterprise Subscription</p>
            <p className="text-[#A5AAA4] leading-relaxed">
              Your current account tier is Community Free. Upgrade your subscription to generate scoped API keys for CI/CD automation and scripts.
            </p>
            <button
              onClick={() => navigateTo('billing')}
              className="mt-1 font-semibold text-[#DFFF72] underline block"
            >
              Upgrade Plan on Billing Page &rarr;
            </button>
          </div>
        </div>
      )}

      {/* 2FA Status & Security Guidance Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.08)] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#DFFF72] shrink-0 mt-0.5" />
          <div className="text-xs text-[#A5AAA4] space-y-1">
            <p className="font-semibold text-[#E8EAE5]">
              Cryptographic Hashing & 2FA Enforcement
            </p>
            <p className="leading-relaxed">
              VERIFEYE stores only cryptographically salted SHA-256 hashes of your API keys. Raw tokens are never logged or stored. In compliance with security standards, all key issuance, rotation, and revocation operations strictly require Two-Factor Authentication (TOTP).
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.08)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#777D77]">Two-Factor Authentication</span>
            <span
              className={`text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                twoFactorStatus.enabled
                  ? 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.25)]'
                  : 'bg-[rgba(250,204,21,0.12)] text-[#FACC15] border border-[rgba(250,204,21,0.25)]'
              }`}
            >
              {twoFactorStatus.enabled ? 'Enforced' : 'Not Configured'}
            </span>
          </div>
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-[#A5AAA4]">
              {twoFactorStatus.enabled ? 'TOTP Authenticator Active' : 'Setup required before key issuance'}
            </span>
            {!twoFactorStatus.enabled && (
              <Button size="sm" variant="outline" className="h-8 px-3 text-xs" onClick={handleStart2faSetup} disabled={settingUp2fa}>
                Configure 2FA
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Active Keys Table Card */}
      <Card>
        <div className="p-5 border-b border-[rgba(232,234,229,0.06)] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#E8EAE5]">Customer API Credentials</h2>
            <p className="text-xs text-[#777D77] mt-0.5">
              Authoritative server records. Raw keys are never stored on the server.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#A5AAA4] tabular-nums">
            {keys.filter((k) => k.status === 'active').length} Active
          </span>
        </div>

        {loadingKeys ? (
          <div className="p-8 text-center text-xs text-[#777D77]">Loading registered API keys...</div>
        ) : keys.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <KeyRound className="w-8 h-8 text-[#777D77] mx-auto opacity-70" />
            <p className="text-xs font-semibold text-[#E8EAE5]">No API Keys Generated</p>
            <p className="text-[11px] text-[#777D77] max-w-sm mx-auto">
              Create an API key to dispatch scans and ingest results directly into your automated pipelines.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#A5AAA4]">
              <thead className="bg-[#1B1D1B] text-[11px] font-semibold uppercase tracking-wider text-[#777D77] border-b border-[rgba(232,234,229,0.06)]">
                <tr>
                  <th className="px-5 py-3">Key Label</th>
                  <th className="px-5 py-3">Key Prefix (Hashed)</th>
                  <th className="px-5 py-3">Authorized Scopes</th>
                  <th className="px-5 py-3">Created</th>
                  <th className="px-5 py-3">Last Activity</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
                {keys.map((key) => (
                  <tr key={key.id} className="hover:bg-[#1B1D1B]/40 transition-colors">
                    <td className="px-5 py-4 font-semibold text-[#E8EAE5]">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-[#DFFF72] shrink-0" />
                        <span>{key.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-[#777D77]">
                      {key.keyPrefix}••••••••
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {key.scopes.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-[#252725] text-[10px] font-mono text-[#E8EAE5] border border-[rgba(232,234,229,0.08)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#777D77] tabular-nums">
                      {new Date(key.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 text-[#777D77] tabular-nums">
                      {key.lastUsedAt ? (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#777D77]" />
                          {new Date(key.lastUsedAt).toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[#777D77] italic">Never used</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={key.status === 'active' ? 'clean' : 'neutral'}>
                        {key.status === 'active' ? 'Active' : 'Revoked'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {key.status === 'active' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setActionError(null);
                              setActionTotpCode('');
                              setTargetKeyForAction({ id: key.id, name: key.name, type: 'rotate' });
                            }}
                            className="p-1 text-[#A5AAA4] hover:text-[#DFFF72] transition-colors"
                            title="Rotate Key Secret (Requires 2FA)"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setActionError(null);
                              setActionTotpCode('');
                              setTargetKeyForAction({ id: key.id, name: key.name, type: 'revoke' });
                            }}
                            className="p-1 text-[#A5AAA4] hover:text-[#F87171] transition-colors"
                            title="Revoke Key (Requires 2FA)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[#777D77] italic text-[11px]">Revoked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Newly Created or Rotated Key Secret Modal */}
      {createdSecret && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#6EE7B7]">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="text-lg font-bold text-[#E8EAE5]">API Key Generated Successfully</h3>
            </div>

            <div className="p-3 rounded-xl bg-[rgba(250,204,21,0.10)] border border-[rgba(250,204,21,0.25)] text-xs text-[#E8EAE5]">
              <strong className="text-[#FACC15]">Save your secret key immediately:</strong> This key will never be shown again. If you lose it, you will need to rotate or generate a new key using Two-Factor Authentication.
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#777D77] uppercase tracking-wider">Secret Token</label>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] font-mono text-xs text-[#E8EAE5] break-all select-all">
                <span className="flex-1">{createdSecret}</span>
                <button
                  onClick={() => copyToClipboard(createdSecret)}
                  className="p-1.5 rounded-lg bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-bold shrink-0 transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={() => {
                setCreatedSecret(null);
                setIsCreateModalOpen(false);
              }}
            >
              I Have Securely Copied This Key
            </Button>
          </div>
        </div>
      )}

      {/* 2FA Enrollment Modal */}
      {isTwoFactorModalOpen && twoFactorSetupData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-[#DFFF72]">
              <Lock className="w-6 h-6" />
              <h3 className="text-lg font-bold text-[#E8EAE5]">Configure Two-Factor Authentication</h3>
            </div>
            <p className="text-xs text-[#777D77]">
              Scan this secret URI into Google Authenticator, 1Password, or Authy, then enter the 6-digit code.
            </p>

            {setupError && (
              <div className="p-2.5 rounded-xl bg-[rgba(248,113,113,0.10)] border border-[rgba(248,113,113,0.25)] text-xs text-[#F87171]">
                {setupError}
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#777D77]">Manual Entry Key</div>
              <div className="font-mono text-xs font-bold text-[#DFFF72] break-all select-all">
                {twoFactorSetupData.secret}
              </div>
              <div className="text-[10px] text-[#777D77]">
                Account: <strong className="text-[#E8EAE5]">VERIFEYE Security</strong>
              </div>
            </div>

            {/* Backup Codes */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#777D77]">Recovery Codes</span>
              <div className="grid grid-cols-2 gap-1 p-2 rounded-xl bg-[#111211] font-mono text-[10px] text-[#A5AAA4] border border-[rgba(232,234,229,0.06)]">
                {twoFactorSetupData.backupCodes.map((code) => (
                  <span key={code}>{code}</span>
                ))}
              </div>
            </div>

            {/* Verification Code Form */}
            <form onSubmit={handleVerify2fa} className="space-y-3 pt-1">
              <div>
                <label className="text-[11px] font-bold text-[#777D77] uppercase">Enter 6-Digit TOTP Code</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={setupCodeInput}
                  onChange={(e) => setSetupCodeInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full mt-1 px-3 py-2 text-center text-lg tracking-widest font-mono bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl outline-none focus:border-[#DFFF72]"
                />
              </div>

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setIsTwoFactorModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={settingUp2fa || setupCodeInput.length !== 6}>
                  {settingUp2fa ? 'Verifying...' : 'Enable 2FA'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Key Modal (Gated by 2FA) */}
      {isCreateModalOpen && !createdSecret && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[#E8EAE5]">Create New API Key</h3>
            <p className="text-xs text-[#777D77]">
              Specify a friendly label, select least-privilege scopes, and confirm with your 2FA code.
            </p>

            {actionError && (
              <div className="p-2.5 rounded-xl bg-[rgba(248,113,113,0.10)] border border-[rgba(248,113,113,0.25)] text-xs text-[#F87171]">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSubmitCreateKey} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4]">Key Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GitHub Actions CI/CD"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className="w-full h-10 px-3.5 text-xs bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl outline-none focus:border-[#DFFF72]"
                />
              </div>

              {/* Scopes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4]">Authorized Scopes</label>
                <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                  {availableScopes.map((scope) => (
                    <label
                      key={scope.id}
                      className="flex items-start gap-2 p-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.08)] text-xs cursor-pointer hover:border-[rgba(232,234,229,0.15)] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedScopes.includes(scope.id)}
                        onChange={() => toggleScope(scope.id)}
                        className="mt-0.5 accent-[#DFFF72]"
                      />
                      <div>
                        <span className="font-mono font-semibold block text-[#E8EAE5]">{scope.label}</span>
                        <span className="text-[10px] text-[#777D77]">{scope.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* 2FA Confirmation Code */}
              <div className="space-y-1 pt-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#DFFF72]" />
                  <span>Two-Factor Authentication Code</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit TOTP code"
                  value={totpCodeInput}
                  onChange={(e) => setTotpCodeInput(e.target.value.trim())}
                  className="w-full h-10 px-3.5 text-xs font-mono bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl outline-none focus:border-[#DFFF72]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button type="button" variant="outline" className="flex-1 h-10" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 h-10" disabled={submittingAction || !newKeyName.trim() || !totpCodeInput.trim()}>
                  {submittingAction ? 'Issuing Key...' : 'Issue API Key'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rotate or Revoke Confirmation Modal (Gated by 2FA) */}
      {targetKeyForAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-md animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[#E8EAE5] capitalize">
              {targetKeyForAction.type === 'rotate' ? 'Rotate API Key' : 'Revoke API Key'}
            </h3>
            <p className="text-xs text-[#777D77] leading-relaxed">
              Target key: <strong className="text-[#E8EAE5]">{targetKeyForAction.name}</strong>
              <br />
              {targetKeyForAction.type === 'rotate'
                ? 'Rotating will immediately invalidate the previous secret and generate a new key.'
                : 'Revoking will immediately disable all automated pipelines using this credential.'}
            </p>

            {actionError && (
              <div className="p-2.5 rounded-xl bg-[rgba(248,113,113,0.10)] border border-[rgba(248,113,113,0.25)] text-xs text-[#F87171]">
                {actionError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#A5AAA4] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#DFFF72]" />
                <span>Confirm with 2FA Code</span>
              </label>
              <input
                type="text"
                required
                placeholder="Enter 6-digit TOTP code"
                value={actionTotpCode}
                onChange={(e) => setActionTotpCode(e.target.value.trim())}
                className="w-full h-10 px-3.5 text-xs font-mono bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl outline-none focus:border-[#DFFF72]"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1 h-10" onClick={() => setTargetKeyForAction(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant={targetKeyForAction.type === 'revoke' ? 'danger' : 'primary'}
                className="flex-1 h-10"
                disabled={submittingAction || !actionTotpCode.trim()}
                onClick={targetKeyForAction.type === 'rotate' ? handleConfirmRotate : handleConfirmRevoke}
              >
                {submittingAction ? 'Processing...' : targetKeyForAction.type === 'rotate' ? 'Confirm Rotation' : 'Confirm Revocation'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
