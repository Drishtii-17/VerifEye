import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  Layers,
  Clock,
  PieChart,
  BarChart3,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Info,
} from 'lucide-react';
import { ScanRecord } from '@verifeye/shared-contracts';

interface ScanAnalyticsChartsProps {
  scan: ScanRecord;
}

interface HistoricalScanPoint {
  id: string;
  createdAt: string;
  riskScore: number;
  riskLabel: string;
  confidenceScore: number;
  scanProfile?: string;
}

export const ScanAnalyticsCharts: React.FC<ScanAnalyticsChartsProps> = ({ scan }) => {
  const [history, setHistory] = useState<HistoricalScanPoint[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);

  // Fetch domain scan history for Risk Over Time chart
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        const domain = scan.canonicalUrl || scan.submittedUrl || scan.hostname;
        const res = await fetch(`/api/v1/scans/history/domain?domain=${encodeURIComponent(domain)}`, {
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          setHistory(data.history || []);
        } else {
          setHistory([]);
        }
      } catch {
        setHistory([]);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [scan.id, scan.canonicalUrl, scan.submittedUrl, scan.hostname]);

  // 1. DATA COMPUTATION: Findings by Severity
  const severityCounts = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
    Informational: 0,
  };

  scan.findings.forEach((f) => {
    const s = f.severity?.toLowerCase();
    if (s === 'critical') severityCounts.Critical++;
    else if (s === 'high') severityCounts.High++;
    else if (s === 'medium') severityCounts.Medium++;
    else if (s === 'low') severityCounts.Low++;
    else severityCounts.Informational++;
  });

  const totalFindings = scan.findings.length;

  // 2. DATA COMPUTATION: Security Check Outcomes
  const completedChecks = scan.coverage?.executed?.length || 0;
  const skippedChecks = scan.coverage?.skippedPlan?.length || 0;
  const unavailableChecks = (scan.coverage?.unavailable?.length || 0) + (scan.coverage?.failed?.length || 0);

  // Findings detected vs passed
  const detectorsWithFindings = new Set(scan.findings.map((f) => f.ruleId || f.category)).size;
  const passedChecks = Math.max(0, completedChecks - detectorsWithFindings);
  const totalEvaluatedChecks = completedChecks + skippedChecks + unavailableChecks;

  // 3. DATA COMPUTATION: Finding Categories
  const categoryCounts: Record<string, number> = {
    'Threat Intel & Feeds': 0,
    'Vulnerabilities & CVEs': 0,
    'Security Headers & Config': 0,
    'TLS & Transport': 0,
    'Deceptive UI & Phishing': 0,
    'Network & Assets': 0,
  };

  scan.findings.forEach((f) => {
    const cat = f.category?.toLowerCase() || '';
    const rule = f.ruleId?.toLowerCase() || '';
    if (cat.includes('intel') || cat.includes('reputation') || rule.includes('reputation') || (f.evidence as any)?.provider) {
      categoryCounts['Threat Intel & Feeds']++;
    } else if (cat.includes('vulnerability') || cat.includes('cve') || rule.includes('supply_chain') || cat.includes('supply')) {
      categoryCounts['Vulnerabilities & CVEs']++;
    } else if (cat.includes('header') || rule.includes('technical_checks')) {
      categoryCounts['Security Headers & Config']++;
    } else if (cat.includes('tls') || cat.includes('ssl') || cat.includes('certificate')) {
      categoryCounts['TLS & Transport']++;
    } else if (cat.includes('phish') || cat.includes('pattern') || cat.includes('typo') || cat.includes('tabnab') || cat.includes('clickjack') || cat.includes('bait')) {
      categoryCounts['Deceptive UI & Phishing']++;
    } else {
      categoryCounts['Network & Assets']++;
    }
  });

  // Calculate percentages for donut using approved semantic severity tokens
  const severityColors = {
    Critical: '#F87171',
    High: '#FB923C',
    Medium: '#FACC15',
    Low: '#60A5FA',
    Informational: '#DFFF72',
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b border-[rgba(232,234,229,0.1)] pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#DFFF72]" />
          <h2 className="text-base font-bold text-[#E8EAE5] tracking-tight">
            Security Analytics & Telemetry Graphs
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-[#A5AAA4]">
          Profile: <strong className="uppercase text-[#E8EAE5]">{scan.scanProfile || 'STANDARD'}</strong>
        </span>
      </div>

      {/* Grid of Graphs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* GRAPH A: Findings by Severity */}
        <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-[#E8EAE5] flex items-center gap-1.5">
                <PieChart className="w-4 h-4 text-[#DFFF72]" />
                Findings by Severity
              </h3>
              <p className="text-[11px] text-[#A5AAA4]">
                Confirmed vulnerabilities and suspicious indicators
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#111211] text-[#E8EAE5] border border-[rgba(232,234,229,0.06)] tabular-nums">
              {totalFindings} Total
            </span>
          </div>

          {totalFindings === 0 ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#6EE7B7] mx-auto opacity-80" />
              <p className="text-xs font-semibold text-[#E8EAE5]">Zero Findings Detected</p>
              <p className="text-[11px] text-[#A5AAA4] max-w-xs mx-auto">
                All executed inspection modules completed without discovering matching threats or misconfigurations.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Stacked Percentage Bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-[#111211] border border-[rgba(232,234,229,0.06)]">
                {Object.entries(severityCounts).map(([sev, count]) => {
                  if (count === 0) return null;
                  const pct = (count / totalFindings) * 100;
                  return (
                    <div
                      key={sev}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: severityColors[sev as keyof typeof severityColors],
                      }}
                      title={`${sev}: ${count} (${pct.toFixed(1)}%)`}
                    />
                  );
                })}
              </div>

              {/* Legend with exact numbers */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
                {Object.entries(severityCounts).map(([sev, count]) => (
                  <div key={sev} className="flex items-center justify-between p-2 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: severityColors[sev as keyof typeof severityColors] }}
                      />
                      <span className="text-[11px] font-medium text-[#A5AAA4]">{sev}</span>
                    </div>
                    <span className="font-semibold text-[#E8EAE5] tabular-nums">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* GRAPH B: Security Check Outcomes */}
        <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-[#E8EAE5] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#6EE7B7]" />
                Security Check Outcomes
              </h3>
              <p className="text-[11px] text-[#A5AAA4]">
                Passed, findings detected, skipped, or unavailable
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#111211] text-[#E8EAE5] border border-[rgba(232,234,229,0.06)] tabular-nums">
              {totalEvaluatedChecks} Evaluated
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Outcome Bars */}
            {[
              { label: 'Passed Cleanly', count: passedChecks, color: 'bg-[#6EE7B7]', text: 'text-[#6EE7B7]' },
              { label: 'Findings Detected', count: detectorsWithFindings, color: 'bg-[#FB923C]', text: 'text-[#FB923C]' },
              { label: 'Skipped (Plan Restriction)', count: skippedChecks, color: 'bg-[#777D77]', text: 'text-[#A5AAA4]' },
              { label: 'Unavailable / Offline', count: unavailableChecks, color: 'bg-[#252725]', text: 'text-[#777D77]' },
            ].map((item) => {
              const pct = totalEvaluatedChecks > 0 ? (item.count / totalEvaluatedChecks) * 100 : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#A5AAA4]">{item.label}</span>
                    <span className={`font-semibold tabular-nums ${item.text}`}>{item.count}</span>
                  </div>
                  <div className="w-full bg-[#111211] h-2 rounded-full overflow-hidden border border-[rgba(232,234,229,0.06)]">
                    <div className={`h-full ${item.color} transition-all duration-300`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* GRAPH C: Risk Over Time (Domain History) */}
        <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-[#E8EAE5] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#DFFF72]" />
                Risk Over Time
              </h3>
              <p className="text-[11px] text-[#A5AAA4]">
                Historical security score progression for <strong className="font-mono text-[#E8EAE5]">{scan.canonicalUrl || scan.submittedUrl || scan.hostname}</strong>
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#A5AAA4] tabular-nums">
              {history.length} Scan{history.length === 1 ? '' : 's'} Recorded
            </span>
          </div>

          {loadingHistory ? (
            <div className="py-8 text-center text-xs text-[#A5AAA4]">Loading historical scan timeline...</div>
          ) : history.length <= 1 ? (
            <div className="py-6 px-4 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] text-center space-y-2">
              <Clock className="w-6 h-6 text-[#777D77] mx-auto" />
              <div className="text-xs font-semibold text-[#E8EAE5] tabular-nums">
                Current Risk Score: {scan.overallRiskScore} / 100 ({scan.riskLabel})
              </div>
              <p className="text-[11px] text-[#A5AAA4] max-w-md mx-auto">
                Only 1 scan result exists for this target. Historical trend points will automatically populate as additional scans are executed over time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* SVG Line Chart */}
              <div className="w-full h-44 pt-2">
                <svg viewBox="0 0 600 140" className="w-full h-full overflow-visible">
                  {/* Grid lines */}
                  <line x1="40" y1="20" x2="580" y2="20" stroke="rgba(232,234,229,0.06)" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="40" y1="70" x2="580" y2="70" stroke="rgba(232,234,229,0.06)" strokeDasharray="3 3" strokeWidth="1" />
                  <line x1="40" y1="120" x2="580" y2="120" stroke="rgba(232,234,229,0.06)" strokeDasharray="3 3" strokeWidth="1" />

                  {/* Y-axis labels */}
                  <text x="32" y="24" textAnchor="end" className="text-[9px] fill-[#777D77] font-mono">100</text>
                  <text x="32" y="74" textAnchor="end" className="text-[9px] fill-[#777D77] font-mono">50</text>
                  <text x="32" y="124" textAnchor="end" className="text-[9px] fill-[#777D77] font-mono">0</text>

                  {/* Points and connecting path */}
                  {(() => {
                    const sorted = [...history].sort(
                      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
                    );
                    const stepX = (580 - 60) / Math.max(1, sorted.length - 1);
                    const coords = sorted.map((pt, idx) => {
                      const x = 60 + idx * stepX;
                      // Risk score 0 is bottom (y=120), 100 is top (y=20)
                      const y = 120 - (pt.riskScore / 100) * 100;
                      return { ...pt, x, y };
                    });

                    const pathD = coords.reduce((acc, curr, idx) => {
                      return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
                    }, '');

                    return (
                      <>
                        {/* Area gradient under line */}
                        <path
                          d={`${pathD} L ${coords[coords.length - 1].x} 120 L ${coords[0].x} 120 Z`}
                          fill="url(#riskGradient)"
                          opacity="0.15"
                        />
                        <defs>
                          <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#DFFF72" />
                            <stop offset="100%" stopColor="#DFFF72" stopOpacity="0" />
                          </linearGradient>
                        </defs>

                        {/* Connecting Line */}
                        <path d={pathD} fill="none" stroke="#DFFF72" strokeWidth="2.5" strokeLinecap="round" />

                        {/* Data dots with tooltip-like tags */}
                        {coords.map((c, i) => (
                          <g key={c.id || i}>
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r="4.5"
                              fill="#DFFF72"
                              stroke="#080909"
                              strokeWidth="2"
                            />
                            <text
                              x={c.x}
                              y={c.y - 8}
                              textAnchor="middle"
                              className="text-[9px] font-bold fill-[#E8EAE5] font-mono"
                            >
                              {c.riskScore}
                            </text>
                            <text
                              x={c.x}
                              y="136"
                              textAnchor="middle"
                              className="text-[8px] fill-[#777D77] font-mono"
                            >
                              {new Date(c.createdAt).toLocaleDateString([], { month: 'numeric', day: 'numeric' })}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* GRAPH D: Finding Categories */}
        <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-[#E8EAE5] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#DFFF72]" />
                Finding Categories
              </h3>
              <p className="text-[11px] text-[#A5AAA4]">
                Threat distribution across architectural layers
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = totalFindings > 0 ? (count / totalFindings) * 100 : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#A5AAA4]">{cat}</span>
                    <span className="font-semibold text-[#E8EAE5] tabular-nums">{count}</span>
                  </div>
                  <div className="w-full bg-[#111211] h-2 rounded-full overflow-hidden border border-[rgba(232,234,229,0.06)]">
                    <div
                      className="h-full bg-[#DFFF72] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* GRAPH E: Scan Coverage & Limitations */}
        <div className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-[#E8EAE5] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#DFFF72]" />
                Scan Coverage & Limitations
              </h3>
              <p className="text-[11px] text-[#A5AAA4]">
                Audit completeness against available platform checks
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)] flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#777D77] block">Executed Checks</span>
                <span className="text-lg font-bold text-[#6EE7B7] tabular-nums">{completedChecks}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#777D77] block">Skipped Checks</span>
                <span className="text-lg font-bold text-[#A5AAA4] tabular-nums">{skippedChecks}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#777D77] block">Unavailable Checks</span>
                <span className="text-lg font-bold text-[#777D77] tabular-nums">{unavailableChecks}</span>
              </div>
            </div>

            <div className="text-[11px] text-[#A5AAA4] space-y-1 bg-[#111211] p-3 rounded-xl border border-[rgba(232,234,229,0.10)]">
              <p className="font-semibold text-[#E8EAE5]">
                Measurement Methodology Notice:
              </p>
              <p>
                Skipped checks reflect feature boundaries under the requested plan profile. Unavailable checks indicate offline threat feeds or network limits. Skipped checks are never classified as passed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
