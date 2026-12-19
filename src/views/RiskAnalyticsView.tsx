import React, { useState, useEffect } from 'react';
import {
  LineChart,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Flame,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Activity,
  Calendar,
} from 'lucide-react';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ScanRecord } from '@verifeye/shared-contracts';

interface RiskAnalyticsViewProps {
  onSelectScan: (scanId: string) => void;
}

export const RiskAnalyticsView: React.FC<RiskAnalyticsViewProps> = ({ onSelectScan }) => {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('/api/v1/scans?limit=50', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setScans(data.items || []);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Compute distribution
  const severityCounts = {
    clean: scans.filter((s) => s.overallRiskScore < 10).length,
    low: scans.filter((s) => s.overallRiskScore >= 10 && s.overallRiskScore < 40).length,
    medium: scans.filter((s) => s.overallRiskScore >= 40 && s.overallRiskScore < 70).length,
    high: scans.filter((s) => s.overallRiskScore >= 70 && s.overallRiskScore < 90).length,
    critical: scans.filter((s) => s.overallRiskScore >= 90).length,
  };

  const totalScans = scans.length;
  const avgRiskScore = totalScans > 0 ? Math.round(scans.reduce((acc, s) => acc + s.overallRiskScore, 0) / totalScans) : 0;

  // Category counts
  const categoryCounts: Record<string, number> = {
    reputation: 0,
    redirects: 0,
    technical: 0,
    dark_patterns: 0,
    suspicious_ads: 0,
    bait_and_switch: 0,
  };

  scans.forEach((s) => {
    s.findings.forEach((f) => {
      if (categoryCounts[f.category] !== undefined) {
        categoryCounts[f.category]++;
      }
    });
  });

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-8 w-64 mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E8EAE5] tracking-tight">
          Risk Analytics & Threat Posture
        </h1>
        <p className="text-xs text-[#A5AAA4] mt-1">
          Aggregated risk metrics, category distribution, and threat trends across your scanned websites.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider block mb-1">
            Total Audited Sites
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#E8EAE5] tabular-nums">{totalScans}</span>
            <Activity className="w-5 h-5 text-[#DFFF72]" />
          </div>
          <span className="text-[11px] text-[#A5AAA4] mt-2 block">
            Across {new Set(scans.map((s) => s.hostname)).size} unique hostnames
          </span>
        </Card>

        <Card className="p-5">
          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider block mb-1">
            Average Risk Score
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#E8EAE5] tabular-nums">{avgRiskScore} / 100</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
              avgRiskScore < 30 ? 'bg-[rgba(110,231,183,0.15)] text-[#6EE7B7]' : 'bg-[rgba(250,204,21,0.15)] text-[#FACC15]'
            }`}>
              {avgRiskScore < 30 ? 'Low Exposure' : 'Moderate'}
            </span>
          </div>
          <span className="text-[11px] text-[#A5AAA4] mt-2 block">
            Weighted multi-factor average
          </span>
        </Card>

        <Card className="p-5">
          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider block mb-1">
            High & Critical Risks
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#F87171] tabular-nums">
              {severityCounts.high + severityCounts.critical}
            </span>
            <ShieldAlert className="w-5 h-5 text-[#F87171]" />
          </div>
          <span className="text-[11px] text-[#F87171] mt-2 block">
            Requires immediate remediation
          </span>
        </Card>

        <Card className="p-5">
          <span className="text-[11px] font-semibold text-[#777D77] uppercase tracking-wider block mb-1">
            Clean / Safe Domains
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-bold text-[#6EE7B7] tabular-nums">
              {severityCounts.clean}
            </span>
            <CheckCircle2 className="w-5 h-5 text-[#6EE7B7]" />
          </div>
          <span className="text-[11px] text-[#6EE7B7] mt-2 block">
            Zero threat indicators found
          </span>
        </Card>
      </div>

      {/* Severity Breakdown Bar & Category Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Severity Distribution */}
        <Card className="p-6">
          <CardHeader title="Risk Severity Distribution" subtitle="Proportion of scans by risk classification" />
          
          {/* Progress bar visual */}
          <div className="h-4 w-full rounded-full bg-[#111211] border border-[rgba(232,234,229,0.10)] overflow-hidden flex mb-6">
            <div style={{ width: `${totalScans ? (severityCounts.clean / totalScans) * 100 : 0}%` }} className="bg-[#6EE7B7]" title="Clean" />
            <div style={{ width: `${totalScans ? (severityCounts.low / totalScans) * 100 : 0}%` }} className="bg-[#60A5FA]" title="Low" />
            <div style={{ width: `${totalScans ? (severityCounts.medium / totalScans) * 100 : 0}%` }} className="bg-[#FACC15]" title="Medium" />
            <div style={{ width: `${totalScans ? (severityCounts.high / totalScans) * 100 : 0}%` }} className="bg-[#FB923C]" title="High" />
            <div style={{ width: `${totalScans ? (severityCounts.critical / totalScans) * 100 : 0}%` }} className="bg-[#F87171]" title="Critical" />
          </div>

          <div className="space-y-3">
            {[
              { label: 'Clean (Score 0–9)', count: severityCounts.clean, color: 'bg-[#6EE7B7]', variant: 'clean' as const },
              { label: 'Low Risk (Score 10–39)', count: severityCounts.low, color: 'bg-[#60A5FA]', variant: 'low' as const },
              { label: 'Medium Risk (Score 40–69)', count: severityCounts.medium, color: 'bg-[#FACC15]', variant: 'medium' as const },
              { label: 'High Risk (Score 70–89)', count: severityCounts.high, color: 'bg-[#FB923C]', variant: 'high' as const },
              { label: 'Critical Risk (Score 90–100)', count: severityCounts.critical, color: 'bg-[#F87171]', variant: 'critical' as const },
            ].map((sev, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${sev.color}`} />
                  <span className="font-semibold text-[#E8EAE5]">{sev.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#A5AAA4] font-mono tabular-nums">
                    {totalScans > 0 ? Math.round((sev.count / totalScans) * 100) : 0}%
                  </span>
                  <Badge variant={sev.variant} size="sm">{sev.count} sites</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card className="p-6">
          <CardHeader title="Findings by Threat Category" subtitle="Total identified issues across all detection engines" />
          <div className="space-y-3.5">
            {[
              { label: 'Phishing & Threat Feeds', key: 'reputation', desc: 'Active phishing listings & suspicious age' },
              { label: 'Redirects & Homographs', key: 'redirects', desc: 'Punycode & brand squatting proximity' },
              { label: 'Passive Technical & SSL', key: 'technical', desc: 'Plaintext HTTP & mixed content' },
              { label: 'Dark Pattern Deceptions', key: 'dark_patterns', desc: 'Artificial countdowns & urgency traps' },
              { label: 'Deceptive Advertising & Ads', key: 'suspicious_ads', desc: 'Fake download buttons & overlays' },
              { label: 'Bait-and-Switch Tactics', key: 'bait_and_switch', desc: 'Checkout destination & price swaps' },
            ].map((cat, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.06)]">
                <div>
                  <h4 className="text-xs font-semibold text-[#E8EAE5]">{cat.label}</h4>
                  <p className="text-[10px] text-[#777D77]">{cat.desc}</p>
                </div>
                <span className="font-semibold font-mono text-sm px-2.5 py-0.5 rounded-md bg-[#252725] border border-[rgba(232,234,229,0.10)] text-[#E8EAE5] tabular-nums">
                  {categoryCounts[cat.key] || 0}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Scanned Hosts Table */}
      <Card className="p-6">
        <CardHeader title="Recent Security Verifications" subtitle="Latest audits and overall findings count" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[rgba(232,234,229,0.10)] text-[#777D77] uppercase text-[11px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Target Hostname</th>
                <th className="py-2.5 px-3">Risk Verdict</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">Findings</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
              {scans.slice(0, 5).map((scan) => (
                <tr key={scan.id} className="hover:bg-[rgba(232,234,229,0.03)]">
                  <td className="py-2.5 px-3 font-semibold text-[#E8EAE5]">
                    {scan.hostname}
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge
                      variant={
                        scan.riskLabel === 'Malicious' || scan.riskLabel === 'Critical'
                          ? 'critical'
                          : scan.riskLabel === 'High Risk' || scan.riskLabel === 'High'
                          ? 'high'
                          : scan.riskLabel === 'Suspicious' || scan.riskLabel === 'Medium'
                          ? 'medium'
                          : scan.riskLabel === 'Inconclusive'
                          ? 'info'
                          : scan.riskLabel === 'Scan Failed'
                          ? 'critical'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {scan.riskLabel}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#E8EAE5] tabular-nums">
                    {scan.overallRiskScore}/100
                  </td>
                  <td className="py-2.5 px-3 text-[#A5AAA4] tabular-nums">
                    {scan.findings.length} issues
                  </td>
                  <td className="py-2.5 px-3 text-[#777D77] tabular-nums">
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => onSelectScan(scan.id)}
                      className="text-xs font-semibold text-[#DFFF72] hover:underline"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
