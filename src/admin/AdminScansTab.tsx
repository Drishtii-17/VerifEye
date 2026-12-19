import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  StopCircle,
  Eye,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Coins
} from 'lucide-react';
import { AdminScanItem } from '@verifeye/shared-contracts';

interface AdminScansTabProps {
  scans: AdminScanItem[];
  loading: boolean;
  onCancelScan: (scanId: string) => Promise<void>;
  onRetryScan: (scanId: string) => Promise<void>;
  onRefresh: () => void;
}

export const AdminScansTab: React.FC<AdminScansTabProps> = ({
  scans,
  loading,
  onCancelScan,
  onRetryScan,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'failed' | 'running' | 'queued'>('all');
  const [verdictFilter, setVerdictFilter] = useState<'all' | 'clean' | 'suspicious' | 'malicious'>('all');
  const [selectedScan, setSelectedScan] = useState<AdminScanItem | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const filteredScans = scans.filter((s) => {
    const target = (s.submittedUrl || s.hostname || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      target.includes(query) ||
      s.id.toLowerCase().includes(query) ||
      (s.userId && s.userId.toLowerCase().includes(query));

    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const vLower = (s.riskLabel ? String(s.riskLabel).toLowerCase() : '');
    const matchesVerdict = verdictFilter === 'all' || vLower.includes(verdictFilter);
    return matchesSearch && matchesStatus && matchesVerdict;
  });

  const handleCancel = async (scanId: string) => {
    setActionLoading(scanId);
    setFeedback(null);
    try {
      await onCancelScan(scanId);
      setFeedback({ text: `Scan ${scanId} cancelled successfully.` });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to cancel scan', isError: true });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetry = async (scanId: string) => {
    setActionLoading(scanId);
    setFeedback(null);
    try {
      await onRetryScan(scanId);
      setFeedback({ text: `Scan ${scanId} queued for retry.` });
      onRefresh();
    } catch (err: any) {
      setFeedback({ text: err.message || 'Failed to retry scan', isError: true });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#DFFF72]" />
            Scan Operations & Diagnostic Telemetry
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-0.5">
            Real-time inspection of scan workloads, runtime error signatures, credit deductions, and abort/retry controls.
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

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by URL, Hostname, Scan UUID, or User ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#E8EAE5] text-xs placeholder-[#777D77] outline-none focus:border-[#DFFF72]"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#A5AAA4] text-xs outline-none focus:border-[#DFFF72]"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="running">Running</option>
            <option value="queued">Queued</option>
          </select>

          <select
            value={verdictFilter}
            onChange={(e) => setVerdictFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.14)] text-[#A5AAA4] text-xs outline-none focus:border-[#DFFF72]"
          >
            <option value="all">All Verdicts</option>
            <option value="clean">Clean</option>
            <option value="suspicious">Suspicious</option>
            <option value="malicious">Malicious</option>
          </select>
        </div>
      </div>

      {/* Scans Table */}
      <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#A5AAA4]">
            <thead className="bg-[#111211] text-[11px] font-semibold text-[#777D77] uppercase tracking-wider border-b border-[rgba(232,234,229,0.06)]">
              <tr>
                <th className="px-5 py-3">Target URL</th>
                <th className="px-5 py-3">Initiated By</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Verdict / Score</th>
                <th className="px-5 py-3">Credits</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)] font-mono">
              {filteredScans.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[#777D77] font-sans">
                    No scans matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredScans.map((s) => {
                  const isRunning = (s.status as string) === 'running' || (s.status as string) === 'queued';
                  const isFailed = s.status === 'failed';
                  const displayUrl = s.submittedUrl || s.hostname || 'Unknown Target';

                  return (
                    <tr key={s.id} className="hover:bg-[rgba(232,234,229,0.03)] transition-colors">
                      <td className="px-5 py-3.5 font-sans">
                        <div className="font-bold text-[#E8EAE5] max-w-xs truncate" title={displayUrl}>
                          {displayUrl}
                        </div>
                        <div className="text-[10px] text-[#777D77] font-mono mt-0.5">
                          ID: {s.id.slice(0, 16)}...
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {s.userId ? (
                          <span className="text-[#E8EAE5] font-medium truncate max-w-[120px] block font-mono text-[11px]">
                            {s.userId.slice(0, 12)}...
                          </span>
                        ) : (
                          <span className="text-[#A5AAA4] text-[11px] font-mono">
                            Guest
                          </span>
                        )}
                        <span className="text-[10px] text-[#777D77] uppercase block font-mono">
                          {s.scanProfile} profile
                        </span>
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {s.status === 'completed' && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#6EE7B7] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                          </span>
                        )}
                        {s.status === 'failed' && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#F87171] font-bold">
                            <XCircle className="w-3.5 h-3.5" /> Failed
                          </span>
                        )}
                        {isRunning && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#DFFF72] font-semibold animate-pulse">
                            <Clock className="w-3.5 h-3.5 animate-spin" /> In Flight
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 font-sans">
                        {s.riskLabel ? (
                          <div className="flex items-center gap-2">
                            {(() => {
                              const labelStr = String(s.riskLabel).toLowerCase();
                              const isClean = labelStr.includes('clean') || labelStr.includes('no known');
                              const isSusp = labelStr.includes('suspicious') || labelStr.includes('medium') || labelStr.includes('low');
                              return (
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                                  isClean
                                    ? 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.28)]'
                                    : isSusp
                                    ? 'bg-[rgba(250,204,21,0.12)] text-[#FACC15] border border-[rgba(250,204,21,0.28)]'
                                    : 'bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.28)]'
                                }`}>
                                  {s.riskLabel}
                                </span>
                              );
                            })()}
                            {s.overallRiskScore !== undefined && (
                              <span className="text-xs text-[#A5AAA4] font-mono font-bold">
                                {s.overallRiskScore}/100
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[#777D77] font-mono">N/A</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="text-[#DFFF72] font-bold">{s.creditsCharged ?? 0}</span>
                      </td>

                      <td className="px-5 py-3.5 text-[#777D77] text-[11px]">
                        {s.createdAt ? s.createdAt.split('T')[0] : '—'}
                      </td>

                      <td className="px-5 py-3.5 text-right font-sans">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedScan(s)}
                            className="p-1.5 rounded-lg bg-[#111211] hover:bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors cursor-pointer"
                            title="Inspect scan diagnostics"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {isRunning && (
                            <button
                              disabled={actionLoading === s.id}
                              onClick={() => handleCancel(s.id)}
                              className="px-2 py-1 rounded-lg bg-[rgba(248,113,113,0.15)] hover:bg-[rgba(248,113,113,0.25)] text-[#F87171] border border-[rgba(248,113,113,0.30)] text-[11px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                              title="Cancel in-flight scan"
                            >
                              Cancel
                            </button>
                          )}

                          {isFailed && (
                            <button
                              disabled={actionLoading === s.id}
                              onClick={() => handleRetry(s.id)}
                              className="px-2 py-1 rounded-lg bg-[rgba(223,255,114,0.10)] hover:bg-[rgba(223,255,114,0.20)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] text-[11px] font-semibold transition-colors disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
                              title="Retry scan execution"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scan Detail Inspector Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.70)] backdrop-blur-sm animate-fade-in">
          <div className="bg-[#252725] border border-[rgba(232,234,229,0.15)] rounded-2xl p-6 max-w-2xl w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.06)] pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#DFFF72]" />
                <h3 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider">
                  Diagnostic Snapshot: {selectedScan.id.slice(0, 18)}...
                </h3>
              </div>
              <button
                onClick={() => setSelectedScan(null)}
                className="text-[#A5AAA4] hover:text-[#E8EAE5] text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-sans">
              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                <span className="text-[#777D77]">Target URL:</span>
                <p className="font-mono text-[#E8EAE5] break-all">{selectedScan.submittedUrl || selectedScan.hostname}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                <span className="text-[#777D77]">Execution Status:</span>
                <p className="font-bold capitalize text-[#E8EAE5]">{selectedScan.status}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                <span className="text-[#777D77]">Threat Verdict & Score:</span>
                <p className="font-bold text-[#E8EAE5] capitalize">
                  {selectedScan.riskLabel || 'N/A'} ({selectedScan.overallRiskScore ?? 'N/A'}/100)
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] space-y-1">
                <span className="text-[#777D77]">Execution Profile:</span>
                <p className="font-mono text-[#E8EAE5] uppercase">
                  {selectedScan.scanProfile}
                </p>
              </div>
            </div>

            {selectedScan.errorMessage && (
              <div className="p-3 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.28)] text-xs space-y-1">
                <span className="text-[#F87171] font-bold uppercase tracking-wider text-[10px]">
                  Engine Error Log:
                </span>
                <pre className="text-[#F87171] font-mono text-[11px] whitespace-pre-wrap">
                  {selectedScan.errorMessage}
                </pre>
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[11px] text-[#A5AAA4] space-y-1">
              <p>Credits Debited: <strong className="text-[#DFFF72]">{selectedScan.creditsCharged ?? 0} credits</strong></p>
              <p>Credits Refunded: <strong className="text-[#60A5FA]">{selectedScan.creditsRefunded ?? 0} credits</strong></p>
              <p>Initiated At: <span className="font-mono">{selectedScan.createdAt}</span></p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedScan(null)}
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
