import React, { useState, useEffect } from 'react';
import { Search, Filter, ExternalLink, ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import { ScanRecord } from '@verifeye/shared-contracts';

interface ScanExplorerViewProps {
  onSelectScan: (scanId: string) => void;
}

export const ScanExplorerView: React.FC<ScanExplorerViewProps> = ({ onSelectScan }) => {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const limit = 10;

  const loadScans = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(page * limit),
      });
      if (search) params.append('domain', search);

      const res = await fetch(`/api/v1/scans?${params.toString()}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setScans(data.items || []);
        setTotal(data.total || 0);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScans();
  }, [page, search]);

  const getRiskBadge = (label: string) => {
    switch (label) {
      case 'Malicious':
      case 'Critical': return 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border-[rgba(248,113,113,0.35)]';
      case 'High Risk':
      case 'High': return 'bg-[rgba(251,146,60,0.18)] text-[#FB923C] border-[rgba(251,146,60,0.35)]';
      case 'Suspicious':
      case 'Medium': return 'bg-[rgba(250,204,21,0.18)] text-[#FACC15] border-[rgba(250,204,21,0.35)]';
      case 'Inconclusive': return 'bg-[rgba(223,255,114,0.12)] text-[#DFFF72] border-[rgba(223,255,114,0.28)]';
      case 'Scan Failed': return 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border-[rgba(248,113,113,0.35)]';
      case 'No Known Threat Detected':
      default: return 'bg-[rgba(110,231,183,0.15)] text-[#6EE7B7] border-[rgba(110,231,183,0.3)]';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#E8EAE5]">Scan Explorer</h1>
          <p className="text-xs text-[#A5AAA4] mt-1">
            Search, filter, inspect and export all past security assessments.
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Filter by domain..."
            className="w-full pl-9 pr-4 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-xl text-xs text-[#E8EAE5] placeholder-[#777D77] focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72] outline-none"
          />
        </div>
      </div>

      <div className="bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] rounded-3xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#A5AAA4]">Loading scan database...</div>
        ) : scans.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#A5AAA4]">No matching scans found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#A5AAA4] font-semibold">
                  <th className="py-3 px-4">Hostname</th>
                  <th className="py-3 px-4">Risk Evaluation</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Findings</th>
                  <th className="py-3 px-4">Credits</th>
                  <th className="py-3 px-4">Initiated</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
                {scans.map((scan) => (
                  <tr
                    key={scan.id}
                    onClick={() => onSelectScan(scan.id)}
                    className="hover:bg-[#252725]/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-[#E8EAE5]">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[200px]">{scan.hostname}</span>
                        <ExternalLink className="w-3 h-3 text-[#777D77]" />
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${getRiskBadge(scan.riskLabel)}`}>
                        {scan.riskLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#E8EAE5]">
                      {scan.overallRiskScore} / 100
                    </td>
                    <td className="py-3.5 px-4 text-[#A5AAA4]">
                      {scan.findings.length}
                    </td>
                    <td className="py-3.5 px-4 text-[#FB923C] font-medium">
                      {scan.usage.creditsCharged}
                    </td>
                    <td className="py-3.5 px-4 text-[#A5AAA4] capitalize">
                      {scan.initiatedBy}
                    </td>
                    <td className="py-3.5 px-4 text-[#777D77]">
                      {new Date(scan.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectScan(scan.id);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#111211] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] font-semibold hover:bg-[rgba(223,255,114,0.10)] transition-colors"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination bar */}
        <div className="p-4 border-t border-[rgba(232,234,229,0.10)] flex items-center justify-between text-xs text-[#A5AAA4]">
          <span>Showing {scans.length} of {total} records</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="p-1.5 rounded-lg border border-[rgba(232,234,229,0.12)] bg-[#111211] text-[#E8EAE5] disabled:opacity-40 hover:bg-[#252725] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-[#E8EAE5]">Page {page + 1}</span>
            <button
              disabled={(page + 1) * limit >= total}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-[rgba(232,234,229,0.12)] bg-[#111211] text-[#E8EAE5] disabled:opacity-40 hover:bg-[#252725] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
