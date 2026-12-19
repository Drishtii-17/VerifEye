import React, { useState } from 'react';
import {
  FileText,
  Search,
  Clock,
  Shield,
  Eye,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Lock,
  ArrowRight
} from 'lucide-react';
import { AdminAuditLogEntry } from '@verifeye/shared-contracts';

interface AdminAuditLogsTabProps {
  logs: AdminAuditLogEntry[];
  loading: boolean;
  onRefresh: () => void;
}

export const AdminAuditLogsTab: React.FC<AdminAuditLogsTabProps> = ({
  logs,
  loading,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<AdminAuditLogEntry | null>(null);

  const filteredLogs = logs.filter((l) => {
    const term = searchTerm.toLowerCase();
    return (
      l.action.toLowerCase().includes(term) ||
      (l.actorEmail && l.actorEmail.toLowerCase().includes(term)) ||
      (l.targetEntity && l.targetEntity.toLowerCase().includes(term)) ||
      (l.reason && l.reason.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#DFFF72]" />
            Immutable Administrative Audit Trail
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Cryptographically sealed and durable record of privileged changes. Log entries cannot be pruned or modified.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="self-start sm:self-center flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Audit Trail</span>
        </button>
      </div>

      {/* Immutability Banner */}
      <div className="p-3.5 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] flex items-center gap-3">
        <Lock className="w-4 h-4 text-[#DFFF72] shrink-0" />
        <span className="text-[11px] text-[#A5AAA4]">
          Compliance Guarantee: Every credit grant, policy change, suspension, showcase toggle, and provider reconfiguration records actor identity, IP address, and before/after state diffs.
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter audit trail by action, admin email, target entity, or reason..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs placeholder-[#777D77] outline-none focus:border-[#DFFF72]"
        />
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A5AAA4]">
            <thead className="bg-[#111211] text-[11px] font-semibold text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
              <tr>
                <th className="px-5 py-3">Timestamp (UTC)</th>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Target Entity</th>
                <th className="px-5 py-3">Audit Reason</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">State Diff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[#777D77] font-sans">
                    No audit records matching criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                    <td className="px-5 py-3.5 text-[#777D77] text-[11px] whitespace-nowrap">
                      {l.createdAt ? new Date(l.createdAt).toISOString().replace('T', ' ').slice(0, 19) : 'N/A'}
                    </td>

                    <td className="px-5 py-3.5 font-sans font-bold text-[#E8EAE5] whitespace-nowrap">
                      {l.actorEmail || 'SYSTEM'}
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#111211] text-[#DFFF72] border border-[rgba(232,234,229,0.10)]">
                        {l.action}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-[#A5AAA4] font-sans text-xs max-w-xs truncate" title={l.targetEntity}>
                      {l.targetEntity || '—'}
                    </td>

                    <td className="px-5 py-3.5 text-[#A5AAA4] font-sans text-xs max-w-sm truncate" title={l.reason || ''}>
                      {l.reason || '—'}
                    </td>

                    <td className="px-5 py-3.5 font-sans">
                      {l.status === 'success' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#6EE7B7] font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#F87171] font-bold">
                          <XCircle className="w-3.5 h-3.5" /> Error
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right font-sans">
                      {(l.beforeStateJson || l.afterStateJson) ? (
                        <button
                          onClick={() => setSelectedLog(l)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111211] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors text-[11px] cursor-pointer"
                        >
                          <Eye className="w-3 h-3 text-[#DFFF72]" />
                          <span>Inspect</span>
                        </button>
                      ) : (
                        <span className="text-[#777D77] text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* State Diff Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-sm animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-2xl p-6 max-w-2xl w-full space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#DFFF72]" />
                <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider">
                  Audit State Diff: <span className="text-[#DFFF72]">{selectedLog.action}</span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-[#A5AAA4] hover:text-[#E8EAE5] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-[#A5AAA4] space-y-1">
              <p>Actor: <strong className="text-[#E8EAE5]">{selectedLog.actorEmail}</strong> (IP: {selectedLog.ipAddress || 'internal'})</p>
              <p>Target: <span className="font-mono text-[#E8EAE5]">{selectedLog.targetEntity}</span></p>
              <p>Reason: <span className="text-[#A5AAA4] italic">{selectedLog.reason}</span></p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#F87171] uppercase tracking-wider">
                  Previous State (Before):
                </span>
                <pre className="p-3 rounded-xl bg-[#111211] border border-[rgba(248,113,113,0.28)] text-[11px] font-mono text-[#F87171] whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {selectedLog.beforeStateJson ? selectedLog.beforeStateJson : 'None / Null'}
                </pre>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-[#6EE7B7] uppercase tracking-wider">
                  Updated State (After):
                </span>
                <pre className="p-3 rounded-xl bg-[#111211] border border-[rgba(110,231,183,0.28)] text-[11px] font-mono text-[#6EE7B7] whitespace-pre-wrap max-h-64 overflow-y-auto">
                  {selectedLog.afterStateJson ? selectedLog.afterStateJson : 'None / Null'}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-[#111211] hover:bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[#E8EAE5] text-xs font-semibold cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
