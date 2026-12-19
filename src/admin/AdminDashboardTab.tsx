import React from 'react';
import {
  Users,
  ShieldCheck,
  Coins,
  AlertTriangle,
  Activity,
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';
import { AdminMetrics } from '@verifeye/shared-contracts';

interface AdminDashboardTabProps {
  metrics: AdminMetrics | null;
  loading: boolean;
  onRefresh: () => void;
  onToggleMaintenance: () => void;
  onToggleShowcase: () => void;
  onNavigateTab: (tab: string) => void;
}

export const AdminDashboardTab: React.FC<AdminDashboardTabProps> = ({
  metrics,
  loading,
  onRefresh,
  onToggleMaintenance,
  onToggleShowcase,
  onNavigateTab,
}) => {
  if (loading && !metrics) {
    return (
      <div className="flex items-center justify-center py-24 text-[#A5AAA4]">
        <Activity className="w-8 h-8 animate-spin text-[#DFFF72] mr-3" />
        <span className="font-mono text-sm tracking-wide">Aggregating telemetry...</span>
      </div>
    );
  }

  const m = metrics || {
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    recentRegistrations24h: 0,
    totalGuests: 0,
    totalGuestScansUsed: 0,
    totalScans: 0,
    scansCompleted: 0,
    scansFailed: 0,
    scansRunning: 0,
    scansQueued: 0,
    scansCancelled: 0,
    criticalDetections: 0,
    threatVerdictDistribution: { clean: 0, suspicious: 0, malicious: 0 },
    totalCreditsIssued: 0,
    totalCreditsConsumed: 0,
    totalCreditsRefunded: 0,
    totalCreditsOutstanding: 0,
    planDistribution: {},
    activeMonitoredTargets: 0,
    uptimeSeconds: 0,
    systemTime: '',
    maintenanceMode: false,
    showcaseMode: true,
  };

  const totalScans = m.totalScans || 1;
  const verdicts = m.threatVerdictDistribution || {};
  const cleanCount = verdicts.clean || 0;
  const suspCount = verdicts.suspicious || 0;
  const malCount = verdicts.malicious || 0;
  const failCount = m.scansFailed || 0;

  const cleanPct = Math.round((cleanCount / totalScans) * 100);
  const suspPct = Math.round((suspCount / totalScans) * 100);
  const malPct = Math.round((malCount / totalScans) * 100);
  const failPct = Math.round((failCount / totalScans) * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Platform Banner / Showcase Indicator */}
      <div className="relative overflow-hidden rounded-2xl bg-[#111211] border border-[rgba(223,255,114,0.28)] p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DFFF72] animate-pulse" />
                VERIFEYE GOVERNANCE MESH ACTIVE
              </span>
              {m.showcaseMode ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]">
                  <Sparkles className="w-3 h-3" />
                  SHOWCASE MODE (₹0)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[rgba(250,204,21,0.10)] text-[#FACC15] border border-[rgba(250,204,21,0.25)]">
                  PRODUCTION BILLING ACTIVE
                </span>
              )}
              {m.maintenanceMode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[rgba(248,113,113,0.12)] text-[#F87171] border border-[rgba(248,113,113,0.30)]">
                  <AlertTriangle className="w-3 h-3" />
                  MAINTENANCE ACTIVE
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-[#E8EAE5] tracking-tight">
              Administrative Command & Security Operations Center
            </h2>
            <p className="text-xs text-[#A5AAA4] max-w-2xl leading-relaxed">
              Real-time platform telemetry, multi-tier threat intelligence coordination, guest freemium enforcement, and transactional credit ledgers.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center">
            <button
              onClick={onToggleShowcase}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md ${
                m.showcaseMode
                  ? 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
                  : 'bg-[#1B1D1B] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              {m.showcaseMode ? <ToggleRight className="w-4 h-4 text-[#DFFF72]" /> : <ToggleLeft className="w-4 h-4 text-[#777D77]" />}
              <span>Showcase (₹0)</span>
            </button>

            <button
              onClick={onToggleMaintenance}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md ${
                m.maintenanceMode
                  ? 'bg-[rgba(248,113,113,0.15)] text-[#F87171] border border-[rgba(248,113,113,0.30)]'
                  : 'bg-[#1B1D1B] hover:bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)]'
              }`}
            >
              <AlertTriangle className={`w-4 h-4 ${m.maintenanceMode ? 'text-[#F87171]' : 'text-[#777D77]'}`} />
              <span>{m.maintenanceMode ? 'Disable Maintenance' : 'Maintenance'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-center justify-between text-[#777D77]">
            <span className="text-xs font-semibold uppercase tracking-wider">Registered Accounts</span>
            <div className="w-8 h-8 rounded-lg bg-[rgba(223,255,114,0.10)] text-[#DFFF72] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#E8EAE5] tabular-nums">{m.totalUsers}</span>
            <span className="text-xs text-[#A5AAA4] font-medium tabular-nums">{m.activeUsers} active</span>
          </div>
          <button
            onClick={() => onNavigateTab('users')}
            className="text-xs text-[#DFFF72] hover:underline font-semibold inline-flex items-center gap-1"
          >
            Manage users &rarr;
          </button>
        </div>

        {/* Total Scans */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-center justify-between text-[#777D77]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Scans Executed</span>
            <div className="w-8 h-8 rounded-lg bg-[rgba(223,255,114,0.10)] text-[#DFFF72] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#E8EAE5] tabular-nums">{m.totalScans}</span>
            <span className="text-xs text-[#A5AAA4] font-medium tabular-nums">{m.scansCompleted} completed</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#777D77]">
            <span className="text-[#6EE7B7] tabular-nums">{m.scansCompleted} success</span>
            <span>•</span>
            <span className="text-[#F87171] tabular-nums">{m.scansFailed} failed</span>
          </div>
        </div>

        {/* Guest Freemium Scans */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-center justify-between text-[#777D77]">
            <span className="text-xs font-semibold uppercase tracking-wider">Guest Freemium Scans</span>
            <div className="w-8 h-8 rounded-lg bg-[rgba(223,255,114,0.10)] text-[#DFFF72] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#E8EAE5] tabular-nums">{m.totalGuestScansUsed}</span>
            <span className="text-xs text-[#777D77] font-mono tabular-nums">{m.totalGuests} guests</span>
          </div>
          <button
            onClick={() => onNavigateTab('guests')}
            className="text-xs text-[#DFFF72] hover:underline font-semibold inline-flex items-center gap-1"
          >
            Guest telemetry &rarr;
          </button>
        </div>

        {/* Credit Circulation */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-5 space-y-3 hover:border-[rgba(232,234,229,0.20)] transition-colors">
          <div className="flex items-center justify-between text-[#777D77]">
            <span className="text-xs font-semibold uppercase tracking-wider">Outstanding Credits</span>
            <div className="w-8 h-8 rounded-lg bg-[rgba(223,255,114,0.10)] text-[#DFFF72] flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-[#DFFF72] tabular-nums">{m.totalCreditsOutstanding}</span>
            <span className="text-xs text-[#777D77] font-mono tabular-nums">{m.totalCreditsConsumed} spent</span>
          </div>
          <button
            onClick={() => onNavigateTab('credits')}
            className="text-xs text-[#DFFF72] hover:underline font-semibold inline-flex items-center gap-1"
          >
            Ledger & adjustments &rarr;
          </button>
        </div>
      </div>

      {/* Dual Section: Threat Verdicts + Credit Accounting */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Threat Verdict Distribution */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#DFFF72]" />
                Threat Detection Verdict Distribution
              </h3>
              <p className="text-xs text-[#A5AAA4] mt-0.5">Aggregate breakdown of completed scanning runs</p>
            </div>
            <button
              onClick={() => onNavigateTab('scans')}
              className="text-xs text-[#DFFF72] hover:underline font-semibold"
            >
              Scan Explorer &rarr;
            </button>
          </div>

          {/* Meter Bar */}
          <div className="h-3 w-full bg-[#111211] border border-[rgba(232,234,229,0.10)] rounded-full overflow-hidden flex">
            <div style={{ width: `${cleanPct}%` }} className="bg-[#6EE7B7] transition-all duration-500" title={`Clean: ${cleanCount}`} />
            <div style={{ width: `${suspPct}%` }} className="bg-[#FACC15] transition-all duration-500" title={`Suspicious: ${suspCount}`} />
            <div style={{ width: `${malPct}%` }} className="bg-[#F87171] transition-all duration-500" title={`Malicious: ${malCount}`} />
            <div style={{ width: `${failPct}%` }} className="bg-[#777D77] transition-all duration-500" title={`Failed: ${failCount}`} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)]">
              <div className="flex items-center gap-1.5 text-xs text-[#6EE7B7] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Clean</span>
              </div>
              <div className="text-xl font-bold text-[#E8EAE5] mt-1 tabular-nums">{cleanCount}</div>
              <div className="text-[11px] text-[#777D77] tabular-nums">{cleanPct}% of total</div>
            </div>

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)]">
              <div className="flex items-center gap-1.5 text-xs text-[#FACC15] font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Suspicious</span>
              </div>
              <div className="text-xl font-bold text-[#E8EAE5] mt-1 tabular-nums">{suspCount}</div>
              <div className="text-[11px] text-[#777D77] tabular-nums">{suspPct}% of total</div>
            </div>

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)]">
              <div className="flex items-center gap-1.5 text-xs text-[#F87171] font-semibold">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Malicious</span>
              </div>
              <div className="text-xl font-bold text-[#E8EAE5] mt-1 tabular-nums">{malCount}</div>
              <div className="text-[11px] text-[#777D77] tabular-nums">{malPct}% of total</div>
            </div>

            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)]">
              <div className="flex items-center gap-1.5 text-xs text-[#777D77] font-semibold">
                <XCircle className="w-3.5 h-3.5" />
                <span>Failed</span>
              </div>
              <div className="text-xl font-bold text-[#E8EAE5] mt-1 tabular-nums">{failCount}</div>
              <div className="text-[11px] text-[#777D77] tabular-nums">{failPct}% of total</div>
            </div>
          </div>
        </div>

        {/* Credit Ledger Summary */}
        <div className="rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#DFFF72]" />
                Credit Circulation & Accounting Ledger
              </h3>
              <p className="text-xs text-[#A5AAA4] mt-0.5">Immutable audit accounting of system credits</p>
            </div>
            <button
              onClick={() => onNavigateTab('credits')}
              className="text-xs text-[#DFFF72] hover:underline font-semibold"
            >
              Issue Adjustments &rarr;
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] space-y-1">
              <span className="text-xs text-[#777D77] font-medium">Total Credits Issued</span>
              <div className="text-2xl font-bold text-[#E8EAE5] tabular-nums">{m.totalCreditsIssued}</div>
              <p className="text-[11px] text-[#777D77]">Includes plan grants & admin adjustments</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] space-y-1">
              <span className="text-xs text-[#777D77] font-medium">Credits Consumed</span>
              <div className="text-2xl font-bold text-[#A5AAA4] tabular-nums">{m.totalCreditsConsumed}</div>
              <p className="text-[11px] text-[#777D77]">Deducted for deep scans & heuristics</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] space-y-1">
              <span className="text-xs text-[#777D77] font-medium">Credits Refunded</span>
              <div className="text-2xl font-bold text-[#6EE7B7] tabular-nums">{m.totalCreditsRefunded}</div>
              <p className="text-[11px] text-[#777D77]">Restored from aborted or failed scans</p>
            </div>

            <div className="p-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] space-y-1">
              <span className="text-xs text-[#777D77] font-medium">Net Active Outstanding</span>
              <div className="text-2xl font-bold text-[#DFFF72] tabular-nums">{m.totalCreditsOutstanding}</div>
              <p className="text-[11px] text-[#777D77]">Available across user accounts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
