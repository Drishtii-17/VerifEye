import React, { useState } from 'react';
import {
  Radar,
  Activity,
  CheckCircle2,
  XCircle,
  KeyRound,
  Shield,
  Clock,
  Gauge,
  Zap,
  AlertTriangle,
  RefreshCw,
  Server,
  Database
} from 'lucide-react';
import { AdminThreatIntelProvider } from '@verifeye/shared-contracts';

interface AdminThreatIntelTabProps {
  providers: AdminThreatIntelProvider[];
  loading: boolean;
  onTestProvider: (providerId: string) => Promise<{ status: string; latencyMs: number }>;
  onUpdateProvider: (providerId: string, updates: any) => Promise<void>;
  onRefresh: () => void;
}

export const AdminThreatIntelTab: React.FC<AdminThreatIntelTabProps> = ({
  providers,
  loading,
  onTestProvider,
  onUpdateProvider,
  onRefresh,
}) => {
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { status: string; latencyMs: number; error?: string }>>({});
  const [editingProvider, setEditingProvider] = useState<AdminThreatIntelProvider | null>(null);
  const [editTimeout, setEditTimeout] = useState<number>(3000);
  const [editRateLimit, setEditRateLimit] = useState<number>(60);
  const [editEnabled, setEditEnabled] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);

  const handleRunTest = async (providerId: string) => {
    setTestingId(providerId);
    try {
      const res = await onTestProvider(providerId);
      setTestResults((prev) => ({
        ...prev,
        [providerId]: { status: res.status, latencyMs: res.latencyMs },
      }));
    } catch (err: any) {
      setTestResults((prev) => ({
        ...prev,
        [providerId]: { status: 'failed', latencyMs: 0, error: err.message },
      }));
    } finally {
      setTestingId(null);
    }
  };

  const startEdit = (p: AdminThreatIntelProvider) => {
    setEditingProvider(p);
    setEditTimeout(p.timeoutMs);
    setEditRateLimit(p.rateLimitRpm);
    setEditEnabled(p.enabled);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider) return;
    setSaving(true);
    try {
      await onUpdateProvider(editingProvider.id, {
        timeoutMs: Number(editTimeout),
        rateLimitRpm: Number(editRateLimit),
        enabled: editEnabled,
      });
      setEditingProvider(null);
      onRefresh();
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <Radar className="w-5 h-5 text-[#DFFF72]" />
            Threat Intelligence Mesh & Service Health
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Coordinate multi-source threat feeds, inspect credential masking, test provider latencies, and govern timeouts.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Feeds</span>
        </button>
      </div>

      {/* Safety Notice regarding OTX false positives */}
      <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] flex items-start gap-3">
        <Shield className="w-4 h-4 text-[#DFFF72] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold uppercase tracking-wider text-[11px] text-[#E8EAE5]">
            Cryptographic Integrity & False-Positive Safeguards
          </p>
          <p className="text-[#A5AAA4] leading-relaxed text-[11px]">
            The scanner enforces AlienVault OTX false-positive corrections. Reputable benign infrastructure (e.g. OpenAI, Instagram) is protected from pulse spam, while genuine threats remain detectable without simulation shortcuts.
          </p>
        </div>
      </div>

      {/* Infrastructure Health Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Primary Store</span>
            <div className="text-sm font-bold text-[#E8EAE5] flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
              SQLite / WAL Mode
            </div>
            <span className="text-[10px] text-[#777D77] font-mono">Status: Connected (Sync)</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[rgba(223,255,114,0.10)] text-[#DFFF72] flex items-center justify-center shrink-0">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Feed Mesh</span>
            <div className="text-sm font-bold text-[#E8EAE5] flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#DFFF72]" />
              {providers.length} Feeds Active
            </div>
            <span className="text-[10px] text-[#777D77] font-mono">Consensus threshold: 0.65</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-[#E8EAE5] flex items-center justify-center shrink-0">
            <Server className="w-5 h-5 text-[#DFFF72]" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider">Risk Engine</span>
            <div className="text-sm font-bold text-[#E8EAE5] flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
              Multi-Stage Rules v1.2.0
            </div>
            <span className="text-[10px] text-[#777D77] font-mono">105 verification rules</span>
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {providers.map((p) => {
          const test = testResults[p.id];
          const isTesting = testingId === p.id;

          return (
            <div
              key={p.id}
              className={`rounded-2xl border p-5 space-y-4 transition-all ${
                p.enabled
                  ? 'bg-[#1B1D1B] border-[rgba(232,234,229,0.10)] hover:border-[rgba(232,234,229,0.20)]'
                  : 'bg-[#111211] border-[rgba(232,234,229,0.06)] opacity-60'
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#E8EAE5] flex items-center gap-2">
                    {p.name}
                  </h3>
                  <span className="text-[10px] text-[#777D77] font-mono uppercase">
                    Provider: {p.id}
                  </span>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  p.enabled
                    ? 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.28)]'
                    : 'bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.10)]'
                }`}>
                  {p.enabled ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>

              {/* Masked Secret & Status */}
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between text-[#A5AAA4]">
                  <span className="text-[#777D77] font-sans">API Key:</span>
                  <span className="text-[#E8EAE5] font-semibold">{p.credentialMasked}</span>
                </div>

                <div className="flex items-center justify-between text-[#A5AAA4]">
                  <span className="text-[#777D77] font-sans">Timeout:</span>
                  <span className="text-[#E8EAE5]">{p.timeoutMs} ms</span>
                </div>

                <div className="flex items-center justify-between text-[#A5AAA4]">
                  <span className="text-[#777D77] font-sans">Rate Limit:</span>
                  <span className="text-[#E8EAE5]">{p.rateLimitRpm} req/min</span>
                </div>
              </div>

              {/* Test Connection Result */}
              {test && (
                <div className={`p-2.5 rounded-xl border text-[11px] font-mono flex items-center justify-between ${
                  test.status === 'reachable'
                    ? 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
                    : 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
                }`}>
                  <span>{test.status === 'reachable' ? 'Probe: 200 OK' : 'Probe: Timeout/Err'}</span>
                  <span>{test.latencyMs}ms</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 font-sans">
                <button
                  disabled={isTesting}
                  onClick={() => handleRunTest(p.id)}
                  className="flex-1 py-1.5 px-3 rounded-xl bg-[rgba(223,255,114,0.10)] hover:bg-[rgba(223,255,114,0.20)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] text-xs font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Pinging...' : 'Test Probe'}</span>
                </button>

                <button
                  onClick={() => startEdit(p)}
                  className="py-1.5 px-3 rounded-xl bg-[#111211] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Config
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Provider Modal */}
      {editingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-sm animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.06)] pb-3">
              <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                <Radar className="w-4 h-4 text-[#DFFF72]" />
                Configure Feed: {editingProvider.name}
              </h3>
              <button
                onClick={() => setEditingProvider(null)}
                className="text-[#A5AAA4] hover:text-[#E8EAE5] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[#A5AAA4] font-semibold">Request Timeout (ms):</label>
                <input
                  type="number"
                  min="500"
                  max="15000"
                  value={editTimeout}
                  onChange={(e) => setEditTimeout(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[#A5AAA4] font-semibold">Rate Limit (req/min):</label>
                <input
                  type="number"
                  min="1"
                  max="300"
                  value={editRateLimit}
                  onChange={(e) => setEditRateLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="providerEnabled"
                  checked={editEnabled}
                  onChange={(e) => setEditEnabled(e.target.checked)}
                  className="rounded bg-[#111211] border-[rgba(232,234,229,0.20)] accent-[#DFFF72] focus:ring-0"
                />
                <label htmlFor="providerEnabled" className="text-[#A5AAA4] font-medium">
                  Enable feed in scan consensus pipeline
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[rgba(232,234,229,0.06)]">
                <button
                  type="button"
                  onClick={() => setEditingProvider(null)}
                  className="px-3.5 py-2 rounded-xl border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Feed Parameters'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
