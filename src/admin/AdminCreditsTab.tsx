import React, { useState } from 'react';
import {
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Search,
  User,
  ShieldCheck,
  History,
  FileText
} from 'lucide-react';

interface AdminCreditsTabProps {
  metrics: any;
  users: any[];
  onAdjustCredits: (userId: string, delta: number, reason: string) => Promise<any>;
  onRefundScan: (scanId: string, reason: string) => Promise<any>;
  onRefresh: () => void;
}

export const AdminCreditsTab: React.FC<AdminCreditsTabProps> = ({
  metrics,
  users,
  onAdjustCredits,
  onRefundScan,
  onRefresh,
}) => {
  // Manual adjustment form state
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [delta, setDelta] = useState<number>(100);
  const [adjustReason, setAdjustReason] = useState<string>('');
  const [adjusting, setAdjusting] = useState<boolean>(false);
  const [adjustFeedback, setAdjustFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  // Scan refund form state
  const [refundScanId, setRefundScanId] = useState<string>('');
  const [refundReason, setRefundReason] = useState<string>('');
  const [refunding, setRefunding] = useState<boolean>(false);
  const [refundFeedback, setRefundFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const selectedUser = users.find((u) => u.id === selectedUserId);

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !adjustReason.trim() || adjustReason.trim().length < 5) {
      setAdjustFeedback({ text: 'Please select a user and provide an audit reason of at least 5 characters.', isError: true });
      return;
    }

    setAdjusting(true);
    setAdjustFeedback(null);

    try {
      const res = await onAdjustCredits(selectedUserId, Number(delta), adjustReason.trim());
      setAdjustFeedback({
        text: `Successfully applied adjustment of ${delta > 0 ? '+' : ''}${delta} credits. New balance: ${res.newBalance}`,
      });
      setAdjustReason('');
      onRefresh();
    } catch (err: any) {
      setAdjustFeedback({ text: err.message || 'Credit adjustment failed', isError: true });
    } finally {
      setAdjusting(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundScanId.trim() || !refundReason.trim() || refundReason.trim().length < 5) {
      setRefundFeedback({ text: 'Please enter a valid Scan ID and reason of at least 5 characters.', isError: true });
      return;
    }

    setRefunding(true);
    setRefundFeedback(null);

    try {
      const res = await onRefundScan(refundScanId.trim(), refundReason.trim());
      setRefundFeedback({
        text: `Successfully refunded ${res.refundedCredits} credits for scan ${refundScanId.trim()}.`,
      });
      setRefundScanId('');
      setRefundReason('');
      onRefresh();
    } catch (err: any) {
      setRefundFeedback({ text: err.message || 'Refund failed', isError: true });
    } finally {
      setRefunding(false);
    }
  };

  const c = metrics?.credits || { totalIssued: 0, totalConsumed: 0, totalRefunded: 0, netOutstanding: 0 };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
          <Coins className="w-5 h-5 text-[#DFFF72]" />
          Credit Governance & Transaction Ledger
        </h2>
        <p className="text-xs text-[#A5AAA4] mt-0.5">
          Atomic backend credit ledger operations. Concurrency-safe adjustments, overdraft prevention, and scan dispute refunds.
        </p>
      </div>

      {/* Credit Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-1">
          <div className="flex items-center justify-between text-[#A5AAA4] text-xs">
            <span>Cumulative Issued</span>
            <ArrowUpRight className="w-4 h-4 text-[#6EE7B7]" />
          </div>
          <div className="text-2xl font-bold text-[#E8EAE5] tabular-nums">{c.totalIssued}</div>
          <p className="text-[11px] text-[#777D77]">Plan quotas & administrator grants</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-1">
          <div className="flex items-center justify-between text-[#A5AAA4] text-xs">
            <span>Consumed in Scans</span>
            <ArrowDownLeft className="w-4 h-4 text-[#FB923C]" />
          </div>
          <div className="text-2xl font-bold text-[#FB923C] tabular-nums">{c.totalConsumed}</div>
          <p className="text-[11px] text-[#777D77]">Debited for deep scans & heuristics</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-1">
          <div className="flex items-center justify-between text-[#A5AAA4] text-xs">
            <span>Refunded to Users</span>
            <RotateCcw className="w-4 h-4 text-[#60A5FA]" />
          </div>
          <div className="text-2xl font-bold text-[#60A5FA] tabular-nums">{c.totalRefunded}</div>
          <p className="text-[11px] text-[#777D77]">From scan timeouts & cancellations</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-1">
          <div className="flex items-center justify-between text-[#A5AAA4] text-xs">
            <span>Net Active Balance</span>
            <Coins className="w-4 h-4 text-[#DFFF72]" />
          </div>
          <div className="text-2xl font-bold text-[#DFFF72] tabular-nums">{c.netOutstanding}</div>
          <p className="text-[11px] text-[#777D77]">Currently held across accounts</p>
        </div>
      </div>

      {/* Dual Tools: Manual User Adjustment + Scan Refund */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Credit Adjustment */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-6 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#DFFF72]" />
              Manual Account Balance Adjustment
            </h3>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Grant promotional credits or deduct balances. Overdraft is blocked by database constraint.
            </p>
          </div>

          {adjustFeedback && (
            <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              adjustFeedback.isError
                ? 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
                : 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
            }`}>
              {adjustFeedback.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{adjustFeedback.text}</span>
            </div>
          )}

          <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#A5AAA4] font-semibold">Target Account:</label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] outline-none focus:border-[#DFFF72]"
              >
                <option value="">-- Select an account --</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.email} (Current: {u.creditBalance ?? 0} credits) — {u.role}
                  </option>
                ))}
              </select>
            </div>

            {selectedUser && (
              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
                <span className="text-[#A5AAA4]">Current Balance:</span>
                <span className="text-[#E8EAE5] font-mono font-bold text-sm">{selectedUser.creditBalance ?? 0} credits</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[#A5AAA4] font-semibold">
                Adjustment Delta (+ to grant, - to deduct):
              </label>
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
                placeholder="e.g., 50 or -20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#A5AAA4] font-semibold">
                Mandatory Audit Reason (min 5 characters):
              </label>
              <input
                type="text"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="e.g., Enterprise customer pilot grant"
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] outline-none focus:border-[#DFFF72]"
              />
            </div>

            <button
              type="submit"
              disabled={adjusting || !selectedUserId || adjustReason.trim().length < 5}
              className="w-full py-2.5 px-4 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-[rgba(223,255,114,0.15)] cursor-pointer"
            >
              {adjusting ? 'Committing to Ledger...' : 'Commit Credit Adjustment'}
            </button>
          </form>
        </div>

        {/* Scan Refund Tool */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-6 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#DFFF72]" />
              Dispute Resolution & Scan Refund
            </h3>
            <p className="text-xs text-[#A5AAA4] mt-0.5">
              Refund credits to a user for a failed, aborted, or disputed scan run.
            </p>
          </div>

          {refundFeedback && (
            <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              refundFeedback.isError
                ? 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.28)] text-[#F87171]'
                : 'bg-[rgba(110,231,183,0.12)] border-[rgba(110,231,183,0.28)] text-[#6EE7B7]'
            }`}>
              {refundFeedback.isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{refundFeedback.text}</span>
            </div>
          )}

          <form onSubmit={handleRefundSubmit} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#A5AAA4] font-semibold">Scan UUID:</label>
              <input
                type="text"
                value={refundScanId}
                onChange={(e) => setRefundScanId(e.target.value)}
                placeholder="e.g., 88d6c8e3-050f-48d8-9be5-94f31c5ee965"
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] font-mono outline-none focus:border-[#DFFF72]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#A5AAA4] font-semibold">
                Mandatory Dispute Reason (min 5 characters):
              </label>
              <textarea
                rows={3}
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g., Upstream threat intel provider timed out during deep DOM heuristics"
                className="w-full px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] outline-none focus:border-[#DFFF72] resize-none"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[11px] text-[#A5AAA4] space-y-1">
              <p className="font-semibold text-[#E8EAE5]">Automatic Safety Controls:</p>
              <p>• Only scans with credit charges &gt; 0 are eligible for refunds.</p>
              <p>• Scans that have already been refunded are protected against duplicate refunds.</p>
              <p>• All refunds create an immutable credit ledger record tied to the target user.</p>
            </div>

            <button
              type="submit"
              disabled={refunding || !refundScanId.trim() || refundReason.trim().length < 5}
              className="w-full py-2.5 px-4 rounded-xl bg-[#DFFF72] hover:bg-[#ebff99] text-[#080909] font-extrabold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-[rgba(223,255,114,0.15)] cursor-pointer"
            >
              {refunding ? 'Processing Refund...' : 'Authorize Scan Refund'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
