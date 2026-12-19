import React, { useState } from 'react';
import {
  Fingerprint,
  RotateCcw,
  ShieldCheck,
  Globe,
  Sliders,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Lock
} from 'lucide-react';
import { AdminGuestUsageItem } from '@verifeye/shared-contracts';

interface AdminGuestsTabProps {
  guests: AdminGuestUsageItem[];
  guestLimit: number;
  guestScanningEnabled: boolean;
  loading: boolean;
  onResetGuestQuota: (guestId: string) => Promise<void>;
  onUpdateGuestLimit: (limit: number) => Promise<void>;
  onToggleGuestScanning: () => Promise<void>;
  onRefresh: () => void;
}

export const AdminGuestsTab: React.FC<AdminGuestsTabProps> = ({
  guests,
  guestLimit,
  guestScanningEnabled,
  loading,
  onResetGuestQuota,
  onUpdateGuestLimit,
  onToggleGuestScanning,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [newLimit, setNewLimit] = useState<number>(guestLimit);
  const [updatingLimit, setUpdatingLimit] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const filteredGuests = guests.filter((g) =>
    g.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLimitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingLimit(true);
    setFeedback(null);
    try {
      await onUpdateGuestLimit(Number(newLimit));
      setFeedback({ text: `Global guest scan limit updated to ${newLimit} scans.` });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to update limit', isError: true });
    } finally {
      setUpdatingLimit(false);
    }
  };

  const handleReset = async (guestId: string) => {
    setFeedback(null);
    try {
      await onResetGuestQuota(guestId);
      setFeedback({ text: `Reset scan quota for guest identifier ${guestId}.` });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to reset quota', isError: true });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-[#DFFF72]" />
            Guest Freemium Telemetry & Quota Governance
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Monitor unregistered guest activity, adjust default 10-scan allowances, and reset individual quotas.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {feedback && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
          feedback.isError
            ? 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
            : 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
        }`}>
          {feedback.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Control Banner: Global Allowance & Switch */}
      <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#DFFF72]" />
              Guest Scanning Gate
            </span>
            <button
              onClick={onToggleGuestScanning}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                guestScanningEnabled
                  ? 'bg-[rgba(110,231,183,0.15)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)]'
                  : 'bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              {guestScanningEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            When disabled, all guest scans from the web app or browser extension are rejected with an account-creation prompt.
          </p>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#DFFF72]" />
            Global Free Allowance Quota
          </span>
          <form onSubmit={handleLimitSubmit} className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="100"
              value={newLimit}
              onChange={(e) => setNewLimit(Number(e.target.value))}
              className="w-24 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs font-mono outline-none focus:border-[#DFFF72]"
            />
            <span className="text-xs text-[#A5AAA4]">scans per guest</span>
            <button
              type="submit"
              disabled={updatingLimit || newLimit === guestLimit}
              className="px-3.5 py-1.5 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] text-xs font-extrabold transition-all disabled:opacity-40 cursor-pointer"
            >
              {updatingLimit ? 'Saving...' : 'Update Quota'}
            </button>
          </form>
          <p className="text-[11px] text-[#777D77]">
            Active server enforcement: <strong className="text-[#E8EAE5] font-mono">{guestLimit} scans</strong>.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter guest identifiers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs placeholder-[#777D77] outline-none focus:border-[#DFFF72]"
        />
      </div>

      {/* Guest Table */}
      <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] overflow-hidden shadow-xl">
        <div className="p-4 border-b border-[rgba(232,234,229,0.06)] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-[#DFFF72]" />
              Active Tracked Guest Device Identifiers ({filteredGuests.length})
            </h3>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Device tokens submitted via <code className="text-[#DFFF72]">X-Guest-Id</code> headers.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A5AAA4]">
            <thead className="bg-[#111211] text-[11px] font-semibold text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
              <tr>
                <th className="px-5 py-3">Guest Token (UUID/Fingerprint)</th>
                <th className="px-5 py-3">Scans Used</th>
                <th className="px-5 py-3">Allowance Remaining</th>
                <th className="px-5 py-3">First Seen</th>
                <th className="px-5 py-3">Last Active</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[#777D77] font-sans">
                    No guest activity recorded yet.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((g) => {
                  const remaining = g.remaining ?? Math.max(0, (g.scansLimit || guestLimit) - g.scansUsed);
                  const isDepleted = remaining <= 0;

                  return (
                    <tr key={g.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                      <td className="px-5 py-3.5 text-[#E8EAE5]">
                        <span className="text-[#E8EAE5] font-semibold">{g.id}</span>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-bold text-[#E8EAE5]">{g.scansUsed}</span>
                        <span className="text-[#777D77]"> / {g.scansLimit || guestLimit}</span>
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {isDepleted ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#F87171] font-bold">
                            <Lock className="w-3 h-3" /> Depleted (0)
                          </span>
                        ) : (
                          <span className="text-[#6EE7B7] font-semibold">
                            {remaining} remaining
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-[#A5AAA4] text-[11px]">
                        {g.createdAt ? new Date(g.createdAt).toISOString().split('T')[0] : 'N/A'}
                      </td>

                      <td className="px-5 py-3.5 text-[#A5AAA4] text-[11px]">
                        {g.updatedAt ? new Date(g.updatedAt).toISOString().replace('T', ' ').slice(0, 16) : 'N/A'}
                      </td>

                      <td className="px-5 py-3.5 text-right font-sans">
                        <button
                          onClick={() => handleReset(g.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111211] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors text-[11px] cursor-pointer"
                          title="Reset guest scan count back to 0"
                        >
                          <RotateCcw className="w-3 h-3 text-[#DFFF72]" />
                          <span>Reset Quota</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
