import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  AlertTriangle,
  Coins,
  Activity,
  ArrowRight,
  Clock,
  Layers,
  ChevronRight,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ScanRecord, ScanProfile } from '@verifeye/shared-contracts';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface OverviewViewProps {
  onSelectScan: (scanId: string) => void;
  onInitiateScan: (url: string, profile: ScanProfile) => Promise<void>;
  navigateTo: (view: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onSelectScan, onInitiateScan, navigateTo }) => {
  const { user, creditBalance, entitlements } = useAuth();
  const [urlInput, setUrlInput] = useState('');
  const [profile, setProfile] = useState<ScanProfile>('standard');
  const [recentScans, setRecentScans] = useState<ScanRecord[]>([]);
  const [loadingScans, setLoadingScans] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const fetchRecentScans = async () => {
    try {
      const res = await fetch('/api/v1/scans?limit=5', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setRecentScans(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingScans(false);
    }
  };

  useEffect(() => {
    fetchRecentScans();
  }, []);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setScanError(null);
    setScanning(true);

    try {
      await onInitiateScan(urlInput.trim(), profile);
      setUrlInput('');
      fetchRecentScans();
    } catch (err: any) {
      setScanError(err.message || 'Scan execution failed');
    } finally {
      setScanning(false);
    }
  };

  const criticalScansCount = recentScans.filter((s) => s.riskLabel === 'Malicious' || s.riskLabel === 'Critical' || s.riskLabel === 'High Risk' || s.riskLabel === 'High').length;

  const getRiskBadgeColor = (label: string) => {
    switch (label) {
      case 'Malicious':
      case 'Critical':
        return 'bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.3)] shadow-[0_0_10px_rgba(248,113,113,0.15)]';
      case 'High Risk':
      case 'High':
        return 'bg-[rgba(251,146,60,0.12)] text-[#FB923C] border border-[rgba(251,146,60,0.3)]';
      case 'Suspicious':
      case 'Medium':
        return 'bg-[rgba(250,204,21,0.12)] text-[#FACC15] border border-[rgba(250,204,21,0.3)]';
      case 'Inconclusive':
        return 'bg-[rgba(223,255,114,0.12)] text-[#DFFF72] border border-[rgba(223,255,114,0.25)]';
      case 'Scan Failed':
        return 'bg-rose-950/40 text-rose-400 border border-rose-800/60';
      case 'No Known Threat Detected':
      default:
        return 'bg-[rgba(110,231,183,0.12)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)]';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#080909] text-[#E8EAE5]">
      {/* Top Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#E8EAE5] tracking-tight flex items-center gap-2">
            <span>Security Intelligence Console</span>
            {entitlements?.planId === 'pack_10000' && (
              <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-[#DFFF72] text-[#080909] shadow-sm">
                Enterprise Pack
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-[#A5AAA4] mt-1 font-normal">
            Logged in as <span className="font-semibold text-[#E8EAE5]">{user?.email}</span> ({entitlements?.planName || 'Community Free'})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="neon"
            size="sm"
            onClick={() => navigateTo('billing')}
            className="flex items-center gap-1.5 shadow-sm"
          >
            <Coins className="w-4 h-4 text-[#080909]" />
            <span>Top-up Credits</span>
          </Button>
        </div>
      </div>

      {/* KPI Telemetry Cards in Graphite Glass */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Scans Total */}
        <div className="glass-panel p-5 rounded-2xl bg-[#1B1D1B]/80 border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A5AAA4]">Total Scans Run</span>
            <div className="text-2xl font-bold text-[#E8EAE5] tabular-nums mt-1">{recentScans.length}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#252725] text-[#DFFF72] border border-[#DFFF72]/20 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="glass-panel p-5 rounded-2xl bg-[#1B1D1B]/80 border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A5AAA4]">High / Critical Signals</span>
            <div className="text-2xl font-bold text-[#F87171] tabular-nums mt-1">{criticalScansCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.3)] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Remaining Credits */}
        <div className="glass-panel p-5 rounded-2xl bg-[#1B1D1B]/80 border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A5AAA4]">Available Credits</span>
            <div className="text-2xl font-bold text-[#DFFF72] tabular-nums mt-1">{creditBalance.toLocaleString()}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#252725] text-[#DFFF72] border border-[#DFFF72]/20 flex items-center justify-center">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        {/* Watchlist Quota */}
        <div className="glass-panel p-5 rounded-2xl bg-[#1B1D1B]/80 border border-[rgba(232,234,229,0.10)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#A5AAA4]">Continuous Watchlist</span>
            <div className="text-2xl font-bold text-[#E8EAE5] mt-1">
              {entitlements?.features['monitoring:enabled'] ? 'Active' : 'Pro Only'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#252725] text-[#60A5FA] border border-[rgba(96,165,250,0.2)] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Immediate Scanner Launcher in Elevated Glass Card */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl bg-[#111211]/90 border border-[rgba(232,234,229,0.12)] shadow-xl relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#DFFF72]" />
            <span>Launch Immediate Target Diagnostic</span>
          </h2>
          <p className="text-xs text-[#A5AAA4] mt-1 font-normal">
            Initiate multi-detector analysis including Google Safe Browsing checks, passive TLS/headers, dark pattern timers, and redirect chains.
          </p>

          {scanError && (
            <div className="mt-3 p-3 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)] text-[#F87171] text-xs">
              {scanError}
            </div>
          )}

          <form onSubmit={handleScanSubmit} className="mt-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5 items-center">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#777D77] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/checkout"
                  className="w-full h-11 pl-9 pr-4 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-sm text-[#E8EAE5] placeholder-[#777D77] focus:outline-hidden focus:border-[#DFFF72]/40 font-normal"
                />
              </div>

              {/* Profile Selector */}
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value as ScanProfile)}
                className="w-full sm:w-auto h-11 px-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs font-semibold text-[#E8EAE5] focus:outline-hidden"
              >
                <option value="quick">Quick Check (1 Credit)</option>
                <option value="standard">Standard Scan (3 Credits)</option>
                <option value="deep">Deep Forensic Scan (6 Credits)</option>
              </select>

              <Button
                type="submit"
                variant="neon"
                disabled={scanning}
                className="w-full sm:w-auto h-11 px-5 shadow-md shadow-[#DFFF72]/20 font-bold"
              >
                {scanning ? (
                  <span className="flex items-center gap-1.5">
                    <span className="animate-spin">⏳</span> Running Detectors...
                  </span>
                ) : (
                  <>
                    <span>Run Diagnostic</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#E8EAE5]">Recent Website Scans</h2>
          <button
            onClick={() => navigateTo('scans')}
            className="text-xs font-semibold text-[#DFFF72] hover:underline flex items-center gap-1"
          >
            <span>View All Scans</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="glass-panel bg-[#111211] border border-[rgba(232,234,229,0.10)] rounded-2xl overflow-hidden shadow-xs">
          {loadingScans ? (
            <div className="p-8 text-center text-xs text-[#A5AAA4]">Loading recent scan records...</div>
          ) : recentScans.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#A5AAA4]">
              No scans recorded yet. Enter a URL above or run a scan from the browser extension!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(232,234,229,0.08)] bg-[#1B1D1B] text-[#A5AAA4] text-[11px] font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Target Website</th>
                    <th className="py-3 px-4">Risk Assessment</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Findings</th>
                    <th className="py-3 px-4">Credits</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
                  {recentScans.map((scan) => (
                    <tr
                      key={scan.id}
                      onClick={() => onSelectScan(scan.id)}
                      className="hover:bg-[#1B1D1B]/70 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-[#E8EAE5]">
                        <div className="flex items-center gap-2">
                          <span className="truncate max-w-[220px]">{scan.hostname}</span>
                          <ExternalLink className="w-3 h-3 text-[#777D77]" />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-semibold ${getRiskBadgeColor(scan.riskLabel)}`}>
                          {scan.riskLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#E8EAE5] tabular-nums">
                        {scan.overallRiskScore} / 100
                      </td>
                      <td className="py-3.5 px-4 text-[#A5AAA4] tabular-nums">
                        {scan.findings.length} issue(s)
                      </td>
                      <td className="py-3.5 px-4 text-[#DFFF72] font-mono font-medium tabular-nums">
                        {scan.usage.creditsCharged} creds
                      </td>
                      <td className="py-3.5 px-4 text-[#777D77] tabular-nums">
                        {new Date(scan.createdAt).toLocaleDateString()} {new Date(scan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectScan(scan.id);
                          }}
                          className="px-3 py-1 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-[#DFFF72] hover:bg-[#252725] font-semibold text-xs"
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
        </div>
      </div>
    </div>
  );
};
