import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Coins, Activity, CheckCircle2, History, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminView: React.FC = () => {
  const { user } = useAuth();

  // Perimeter Guard: Conceal admin view completely if not authenticated as admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-28 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)] text-[#F87171] flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#E8EAE5]">404 — Not Found</h2>
        <p className="text-sm text-[#777D77] mt-2">
          The requested route does not exist or requires elevated administrative authorization.
        </p>
      </div>
    );
  }

  const [metrics, setMetrics] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Manual Adjustment State
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [delta, setDelta] = useState<number>(100);
  const [reason, setReason] = useState<string>('');
  const [adjusting, setAdjusting] = useState(false);
  const [adjustMessage, setAdjustMessage] = useState<string | null>(null);

  const loadAdminData = async () => {
    try {
      const [mRes, uRes, lRes] = await Promise.all([
        fetch('/api/v1/admin/metrics', { credentials: 'include' }),
        fetch('/api/v1/admin/users', { credentials: 'include' }),
        fetch('/api/v1/admin/audit-logs', { credentials: 'include' }),
      ]);

      if (mRes.ok) {
        const mData = await mRes.json();
        setMetrics(mData.metrics);
      }
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsersList(uData.users || []);
      }
      if (lRes.ok) {
        const lData = await lRes.json();
        setAuditLogs(lData.logs || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !reason.trim()) return;

    setAdjusting(true);
    setAdjustMessage(null);

    try {
      const res = await fetch(`/api/v1/admin/users/${selectedUser.id}/adjust-credits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta, reason: reason.trim() }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Credit adjustment failed');
      }

      setAdjustMessage(`Successfully granted ${delta} credits to ${selectedUser.email}. New balance: ${data.newBalance}`);
      setReason('');
      setSelectedUser(null);
      loadAdminData();
    } catch (err: any) {
      setAdjustMessage(`Error: ${err.message}`);
    } finally {
      setAdjusting(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center text-xs text-[#F87171]">
        Access Denied. Administrator privileges required.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-[#F87171]" />
          <h1 className="text-2xl font-extrabold text-[#E8EAE5]">VERIFEYE Governance & Admin Console</h1>
        </div>
        <p className="text-xs text-[#777D77] mt-1">
          Server-enforced administrative controls, system health metrics, controlled credit adjustments, and immutable audit logs.
        </p>
      </div>

      {adjustMessage && (
        <div className="p-3.5 rounded-2xl bg-[#111211] border border-[rgba(223,255,114,0.20)] text-xs font-semibold text-[#E8EAE5]">
          {adjustMessage}
        </div>
      )}

      {/* Metrics Row */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <span className="text-xs font-semibold text-[#777D77]">Registered Users</span>
            <div className="text-2xl font-bold text-[#E8EAE5] mt-1">{metrics.totalUsers}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <span className="text-xs font-semibold text-[#777D77]">Total Scans Run</span>
            <div className="text-2xl font-bold text-[#E8EAE5] mt-1">{metrics.totalScans}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <span className="text-xs font-semibold text-[#777D77]">Critical Detections</span>
            <div className="text-2xl font-bold text-[#F87171] mt-1">{metrics.criticalFindingsDetected}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <span className="text-xs font-semibold text-[#777D77]">Credits Consumed</span>
            <div className="text-2xl font-bold text-[#DFFF72] mt-1">{metrics.totalCreditsConsumed}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <span className="text-xs font-semibold text-[#777D77]">Active Monitored</span>
            <div className="text-2xl font-bold text-[#6EE7B7] mt-1">{metrics.activeMonitoredTargets}</div>
          </div>
        </div>
      )}

      {/* Users Management Table */}
      <div className="bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-3xl overflow-hidden shadow-xs space-y-2 p-6">
        <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#DFFF72]" />
          <span>User Accounts & Credit Balances</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[rgba(232,234,229,0.06)] text-[#777D77] font-semibold">
                <th className="py-3 px-3">User Email</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Active Plan</th>
                <th className="py-3 px-3">Credit Balance</th>
                <th className="py-3 px-3">Scans</th>
                <th className="py-3 px-3 text-right">Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-[#252725]/40 transition-colors">
                  <td className="py-3 px-3 font-semibold text-[#E8EAE5]">{u.email}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.role === 'admin'
                        ? 'bg-[rgba(248,113,113,0.15)] text-[#F87171] border border-[rgba(248,113,113,0.30)]'
                        : 'bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.08)]'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[#A5AAA4] capitalize">{u.plan_name || 'Community Free'}</td>
                  <td className="py-3 px-3 font-bold text-[#DFFF72]">{u.credit_balance}</td>
                  <td className="py-3 px-3 text-[#777D77]">{u.scan_count}</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="px-2.5 py-1 rounded-lg bg-[#252725] hover:bg-[#DFFF72] hover:text-[#080909] text-[#DFFF72] font-semibold border border-[rgba(223,255,114,0.25)] transition-colors"
                    >
                      Adjust Credits
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Credit Adjustment Modal / Form */}
      {selectedUser && (
        <div className="p-6 rounded-3xl bg-[#252725] border border-[rgba(223,255,114,0.28)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#E8EAE5]">
              Controlled Credit Adjustment for: <span className="text-[#DFFF72]">{selectedUser.email}</span>
            </h3>
            <button
              onClick={() => setSelectedUser(null)}
              className="text-xs text-[#777D77] hover:text-[#E8EAE5]"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAdjustSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Credit Delta (+ or -)
                </label>
                <input
                  type="number"
                  required
                  value={delta}
                  onChange={(e) => setDelta(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl text-xs font-mono outline-none focus:border-[#DFFF72]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Mandatory Audit Reason (min 5 characters)
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. VIP Enterprise Pilot Trial Grant"
                  className="w-full px-3 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] rounded-xl text-xs outline-none focus:border-[#DFFF72]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={adjusting || reason.trim().length < 5}
              className="py-2 px-5 bg-[#DFFF72] hover:bg-[#ebff99] disabled:opacity-50 text-[#080909] font-extrabold text-xs rounded-xl shadow-xs transition-all"
            >
              {adjusting ? 'Recording in Ledger...' : 'Commit Transaction to Ledger'}
            </button>
          </form>
        </div>
      )}

      {/* Immutable Audit Trail */}
      <div className="bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-3xl p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
          <History className="w-5 h-5 text-[#777D77]" />
          <span>Immutable Audit Log</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="border-b border-[rgba(232,234,229,0.06)] text-[#777D77] font-semibold font-sans">
                <th className="py-2.5 px-3">Actor Role</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Target Entity</th>
                <th className="py-2.5 px-3">Audit Reason</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 px-3 font-sans capitalize font-bold text-[#DFFF72]">
                    {log.actor_role}
                  </td>
                  <td className="py-2.5 px-3 text-[#E8EAE5]">{log.action}</td>
                  <td className="py-2.5 px-3 text-[#777D77]">{log.target_entity}</td>
                  <td className="py-2.5 px-3 font-sans text-[#A5AAA4]">{log.reason}</td>
                  <td className="py-2.5 px-3 text-right font-sans text-[#777D77]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
