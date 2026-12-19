import React, { useState, useEffect } from 'react';
import { Clock, Plus, Play, Trash2, Power, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MonitoringTarget, Cadence } from '@verifeye/shared-contracts';

interface MonitoringViewProps {
  navigateToBilling: () => void;
  onSelectScan: (scanId: string) => void;
}

export const MonitoringView: React.FC<MonitoringViewProps> = ({ navigateToBilling, onSelectScan }) => {
  const { entitlements } = useAuth();
  const [targets, setTargets] = useState<MonitoringTarget[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetUrl, setTargetUrl] = useState('');
  const [cadence, setCadence] = useState<Cadence>('daily');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isPro = Boolean(entitlements?.features['monitoring:enabled']);

  const loadTargets = async () => {
    try {
      const res = await fetch('/api/v1/monitoring/targets', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setTargets(data.targets || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTargets();
  }, []);

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl.trim()) return;

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/v1/monitoring/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl: targetUrl.trim(), cadence }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.title || 'Failed to add target');
      }

      setTargetUrl('');
      loadTargets();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunCheck = async (targetId: string) => {
    try {
      const res = await fetch(`/api/v1/monitoring/targets/${targetId}/check`, {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        loadTargets();
        if (data.scan?.id) {
          onSelectScan(data.scan.id);
        }
      }
    } catch {
      // ignore
    }
  };

  const handleToggle = async (targetId: string, currentStatus: boolean) => {
    await fetch(`/api/v1/monitoring/targets/${targetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !currentStatus }),
      credentials: 'include',
    });
    loadTargets();
  };

  const handleDelete = async (targetId: string) => {
    await fetch(`/api/v1/monitoring/targets/${targetId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    loadTargets();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#E8EAE5]">Continuous Monitoring Watchlist</h1>
        <p className="text-xs text-[#A5AAA4] mt-1">
          Automated background surveillance that monitors changes in threat signals, deceptive patterns, and SSL configuration while your browser is closed.
        </p>
      </div>

      {!isPro && (
        <div className="p-5 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-[#DFFF72] shrink-0" />
            <div className="text-xs text-[#A5AAA4]">
              <span className="font-bold text-[#E8EAE5]">Pro Feature Required:</span> Continuous watchlist monitoring is available on VERIFEYE Pro with hourly or daily automated diff checking.
            </div>
          </div>
          <button
            onClick={navigateToBilling}
            className="px-4 py-2 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold text-xs shadow-sm transition-all"
          >
            Upgrade Plan
          </button>
        </div>
      )}

      {/* Add Target Card */}
      <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-sm">
        <h2 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider mb-3">
          Add Website to Watchlist
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.30)] text-[#F87171] text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleAddTarget} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            disabled={!isPro || submitting}
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://client-portal.com"
            className="flex-1 px-4 py-2.5 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-xl text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-none focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72] disabled:opacity-50"
          />

          <select
            disabled={!isPro || submitting}
            value={cadence}
            onChange={(e) => setCadence(e.target.value as Cadence)}
            className="px-3 py-2.5 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-xl text-xs font-semibold text-[#A5AAA4] focus:outline-none focus:border-[#DFFF72] disabled:opacity-50"
          >
            <option value="hourly">Hourly Checks</option>
            <option value="daily">Daily Checks</option>
            <option value="weekly">Weekly Checks</option>
          </select>

          <button
            type="submit"
            disabled={!isPro || submitting}
            className="py-2.5 px-6 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] disabled:opacity-50 text-[#080909] font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Target</span>
          </button>
        </form>
      </div>

      {/* Watchlist Table */}
      <div className="bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-3xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#777D77]">Loading monitoring targets...</div>
        ) : targets.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#777D77]">
            No active targets on watchlist. Add a domain to start continuous background change tracking.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#777D77] font-semibold">
                  <th className="py-3 px-4">Monitored Target</th>
                  <th className="py-3 px-4">Cadence</th>
                  <th className="py-3 px-4">State</th>
                  <th className="py-3 px-4">Last Checked</th>
                  <th className="py-3 px-4">Next Run</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
                {targets.map((t) => (
                  <tr key={t.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#E8EAE5]">
                      {t.domain}
                      <div className="text-[10px] text-[#777D77] font-normal truncate max-w-[200px]">{t.targetUrl}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold capitalize text-[#A5AAA4]">
                      {t.cadence}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.enabled
                          ? 'bg-[rgba(110,231,183,0.15)] text-[#6EE7B7]'
                          : 'bg-[#252725] text-[#777D77]'
                      }`}>
                        {t.enabled ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#777D77]">
                      {t.lastCheckedAt ? new Date(t.lastCheckedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
                    </td>
                    <td className="py-3.5 px-4 text-[#777D77]">
                      {new Date(t.nextRunAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleRunCheck(t.id)}
                          className="p-1.5 rounded-lg bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] hover:bg-[rgba(223,255,114,0.18)]"
                          title="Run check immediately"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggle(t.id, t.enabled)}
                          className="p-1.5 rounded-lg bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)] hover:text-[#E8EAE5]"
                          title={t.enabled ? 'Pause monitoring' : 'Resume monitoring'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-lg bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.30)] hover:bg-[rgba(248,113,113,0.20)]"
                          title="Delete target"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
