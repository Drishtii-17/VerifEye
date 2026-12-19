import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Shield,
  ArrowLeft,
  Download,
  FileCode,
  FileSpreadsheet,
  Globe,
  AlertTriangle,
  Coins,
  CheckCircle2,
  Clock,
  Layers,
  Flame,
  Zap,
  Lock,
  Bot,
  Frame,
  Type,
  Keyboard,
  Code2,
  Radio,
  Package,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Activity,
  Database,
  Bug,
  Search,
  Server,
  AlertOctagon,
  Info,
} from 'lucide-react';
import { ScanRecord, DetectorId, ThreatIntelligenceResult } from '@verifeye/shared-contracts';
import { ScanAnalyticsCharts } from '../components/ScanAnalyticsCharts';
import { useAuth } from '../context/AuthContext';

interface ScanDetailViewProps {
  scan: ScanRecord;
  onBack: () => void;
  navigateToBilling: () => void;
}

export const ScanDetailView: React.FC<ScanDetailViewProps> = ({ scan, onBack, navigateToBilling }) => {
  const { user, guestId } = useAuth();
  const guestQuery = !user && guestId ? `?guestId=${encodeURIComponent(guestId)}` : '';
  const [expandedFindings, setExpandedFindings] = useState<Record<string, boolean>>({});
  const [expandedThreatIntel, setExpandedThreatIntel] = useState<Record<string, boolean>>({});
  const [showSubdomains, setShowSubdomains] = useState(false);
  const [showDependencies, setShowDependencies] = useState(false);

  const toggleEvidence = (findingId: string) => {
    setExpandedFindings((prev) => ({ ...prev, [findingId]: !prev[findingId] }));
  };

  const toggleThreatIntel = (providerId: string) => {
    setExpandedThreatIntel((prev) => ({ ...prev, [providerId]: !prev[providerId] }));
  };

  const getRiskColor = (label: string) => {
    switch (label) {
      case 'Malicious':
      case 'Critical': return 'text-[#F87171] bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)] shadow-[0_0_12px_rgba(248,113,113,0.15)]';
      case 'High Risk':
      case 'High': return 'text-[#FB923C] bg-[rgba(251,146,60,0.12)] border border-[rgba(251,146,60,0.3)]';
      case 'Suspicious':
      case 'Medium': return 'text-[#FACC15] bg-[rgba(250,204,21,0.12)] border border-[rgba(250,204,21,0.3)]';
      case 'Inconclusive': return 'text-[#DFFF72] bg-[rgba(223,255,114,0.12)] border border-[rgba(223,255,114,0.3)]';
      case 'Scan Failed': return 'text-[#F87171] bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)]';
      case 'No Known Threat Detected':
      default: return 'text-[#6EE7B7] bg-[rgba(110,231,183,0.12)] border border-[rgba(110,231,183,0.3)]';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)] font-extrabold';
      case 'likely':
        return 'bg-[rgba(251,146,60,0.18)] text-[#FB923C] border border-[rgba(251,146,60,0.35)] font-bold';
      case 'suspicious':
        return 'bg-[rgba(250,204,21,0.18)] text-[#FACC15] border border-[rgba(250,204,21,0.35)] font-semibold';
      case 'informational':
        return 'bg-[rgba(223,255,114,0.12)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] font-semibold';
      case 'not_verified':
      case 'inconclusive':
        return 'bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.1)] font-medium';
      default:
        return 'bg-[#1B1D1B] text-[#E8EAE5] border border-[rgba(232,234,229,0.1)] font-semibold';
    }
  };

  const getThreatStatusBadge = (status: string) => {
    switch (status) {
      case 'malicious_match':
        return { label: 'Malicious Match', bg: 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)] font-extrabold' };
      case 'vulnerability_confirmed':
        return { label: 'Vulnerability Confirmed', bg: 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)] font-extrabold' };
      case 'suspicious':
        return { label: 'Suspicious Pulse', bg: 'bg-[rgba(251,146,60,0.18)] text-[#FB923C] border border-[rgba(251,146,60,0.35)] font-bold' };
      case 'no_match':
        return { label: 'Clean / No Match', bg: 'bg-[rgba(110,231,183,0.15)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)] font-semibold' };
      case 'rate_limited':
        return { label: 'Rate Limited (429)', bg: 'bg-[#252725] text-[#FACC15] border border-[rgba(250,204,21,0.3)] font-semibold' };
      case 'unavailable':
        return { label: 'Unavailable / Key Missing', bg: 'bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.06)] font-medium' };
      case 'not_applicable':
        return { label: 'Not Applicable', bg: 'bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.06)] font-medium' };
      case 'inconclusive':
      default:
        return { label: 'Inconclusive', bg: 'bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.1)] font-medium' };
    }
  };

  const allDetectorsList: { id: DetectorId; label: string; icon: React.ReactNode; isPro: boolean }[] = [
    { id: 'phishing_reputation', label: 'Google Safe Browsing', icon: <AlertTriangle className="w-4 h-4 text-[#DFFF72]" />, isPro: false },
    { id: 'redirect_intelligence', label: 'Redirect Intelligence', icon: <Layers className="w-4 h-4 text-[#A5AAA4]" />, isPro: false },
    { id: 'technical_checks', label: 'Website Security Config', icon: <Lock className="w-4 h-4 text-[#A5AAA4]" />, isPro: false },
    { id: 'clickjacking_redressing', label: 'Clickjacking & Framing', icon: <Frame className="w-4 h-4 text-[#A5AAA4]" />, isPro: false },
    { id: 'typosquatting_homograph', label: 'Typosquatting & IDN', icon: <Type className="w-4 h-4 text-[#A5AAA4]" />, isPro: false },
    { id: 'bot_crawler_intelligence', label: 'Bot & Crawler Intel', icon: <Bot className="w-4 h-4 text-[#A5AAA4]" />, isPro: false },
    { id: 'input_clipboard_tabnabbing', label: 'Input & Tabnabbing', icon: <Keyboard className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'script_injection_analysis', label: 'Script Injection & AST', icon: <Code2 className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'suspicious_network_transmission', label: 'Network & Mixed Content', icon: <Radio className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'supply_chain_dependencies', label: 'Supply Chain & CVEs', icon: <Package className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'dark_patterns', label: 'Dark Patterns & Timers', icon: <Flame className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'suspicious_ads', label: 'Suspicious Ads & Bait', icon: <Download className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
    { id: 'bait_and_switch', label: 'Bait-and-Switch Offer', icon: <Zap className="w-4 h-4 text-[#DFFF72]" />, isPro: true },
  ];

  const securityPosture = scan.securityPostureScore !== undefined ? scan.securityPostureScore : 100;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 text-[#E8EAE5]">
      {/* Navigation bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A5AAA4] hover:text-[#DFFF72] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Scans</span>
        </button>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#777D77] mr-1">Export:</span>
          <a
            href={`/api/v1/reports/${scan.id}/export/json${guestQuery}`}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs font-semibold text-[#E8EAE5] hover:border-[#DFFF72]/40 hover:text-[#DFFF72] flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileCode className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>JSON</span>
          </a>
          <a
            href={`/api/v1/reports/${scan.id}/export/csv${guestQuery}`}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs font-semibold text-[#E8EAE5] hover:border-[#DFFF72]/40 hover:text-[#DFFF72] flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#6EE7B7]" />
            <span>CSV</span>
          </a>
          <a
            href={`/api/v1/reports/${scan.id}/export/html${guestQuery}`}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs font-semibold text-[#E8EAE5] hover:border-[#DFFF72]/40 hover:text-[#DFFF72] flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Globe className="w-3.5 h-3.5 text-[#DFFF72]" />
            <span>HTML Report</span>
          </a>
          <a
            href={`/api/v1/reports/${scan.id}/export/xlsx${guestQuery}`}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-xs font-semibold text-[#E8EAE5] hover:border-[#DFFF72]/40 hover:text-[#DFFF72] flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>XLSX (Pro)</span>
          </a>
        </div>
      </div>

      {/* Target Domain Header Banner with Dual Unified Scores */}
      <div className="glass-panel p-6 rounded-3xl bg-[#111211]/90 border border-[rgba(232,234,229,0.12)] shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#1B1D1B] text-[#A5AAA4] border border-[rgba(232,234,229,0.08)]">
                Initiated via {scan.initiatedBy}
              </span>
              <span className="text-[10px] font-mono text-[#777D77]">Scan ID: {scan.id}</span>
            </div>
            <h1 className="text-2xl font-bold text-[#E8EAE5] break-all flex items-center gap-2">
              <span>{scan.hostname}</span>
              <a
                href={scan.submittedUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#A5AAA4] hover:text-[#DFFF72] transition-colors"
                title="Open target URL in new tab"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </h1>
            <p className="text-xs text-[#A5AAA4] break-all font-mono font-normal">
              {scan.submittedUrl}
            </p>
          </div>

          {/* Dual Unified Risk and Security Posture Scores */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Threat & Deceptive Risk Score */}
            <div className={`px-5 py-3.5 rounded-2xl border text-center min-w-[130px] ${getRiskColor(scan.riskLabel)}`}>
              <div className="text-[10px] uppercase tracking-wider font-semibold opacity-80 flex items-center justify-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                <span>Threat Risk</span>
              </div>
              <div className="text-2xl font-bold mt-0.5">{scan.riskLabel}</div>
              <div className="text-xs font-semibold opacity-90 tabular-nums">{scan.overallRiskScore} / 100</div>
            </div>

            {/* Technical Security Posture Score */}
            <div className={`px-5 py-3.5 rounded-2xl border text-center min-w-[130px] ${
              securityPosture >= 85
                ? 'text-[#6EE7B7] bg-[rgba(110,231,183,0.12)] border border-[rgba(110,231,183,0.3)]'
                : securityPosture >= 60
                ? 'text-[#FACC15] bg-[rgba(250,204,21,0.12)] border border-[rgba(250,204,21,0.3)]'
                : 'text-[#F87171] bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)]'
            }`}>
              <div className="text-[10px] uppercase tracking-wider font-semibold opacity-80 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Security Posture</span>
              </div>
              <div className="text-2xl font-bold mt-0.5 tabular-nums">{securityPosture}</div>
              <div className="text-xs font-semibold opacity-90">
                {securityPosture >= 85 ? 'Hardened' : securityPosture >= 60 ? 'Moderate' : 'Deficient'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Analytics & Telemetry Graphs (Phase 7) */}
      <ScanAnalyticsCharts scan={scan} />

      {/* Diagnostic Coverage Matrix (Server-Enforced Detector Status) */}
      <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#DFFF72]" />
            <span>Threat Engine Detector Coverage (13 Modules)</span>
          </h2>
          <span className="text-xs text-[#777D77]">
            Ruleset v{scan.rulesetVersion} | Model {scan.scoringModelVersion}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {allDetectorsList.map((det) => {
            const run = scan.detectorRuns.find((r) => r.detectorId === det.id);
            const isSkippedPlan = run?.status === 'skipped_plan';
            const isCompleted = run?.status === 'completed';
            const isUnavailable = run?.status === 'unavailable' || run?.status === 'failed';
            const isGsbThreat = det.id === 'phishing_reputation' && scan.findings.some(
              (f) => f.evidence?.provider === 'Google Safe Browsing' && f.evidence?.isConfirmedThreat
            );

            return (
              <div
                key={det.id}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  isSkippedPlan
                    ? 'bg-[#111211] border-dashed border-[rgba(232,234,229,0.14)] opacity-70'
                    : isGsbThreat
                    ? 'bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)]'
                    : 'bg-[#111211] border border-[rgba(232,234,229,0.08)]'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)] flex items-center justify-center mx-auto mb-2">
                  {det.icon}
                </div>
                <div className="text-[11px] font-bold text-[#E8EAE5] truncate" title={det.label}>
                  {det.label}
                </div>
                <div className="mt-2">
                  {isSkippedPlan ? (
                    <button
                      onClick={navigateToBilling}
                      className="px-2 py-0.5 rounded bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] text-[10px] font-bold hover:underline"
                    >
                      Pro Plan
                    </button>
                  ) : isGsbThreat ? (
                    <span className="px-2 py-0.5 rounded bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)] text-[10px] font-bold">
                      Threat Flagged
                    </span>
                  ) : isCompleted ? (
                    <span className="px-2 py-0.5 rounded bg-[rgba(110,231,183,0.15)] text-[#6EE7B7] border border-[rgba(110,231,183,0.3)] text-[10px] font-bold">
                      {det.id === 'phishing_reputation' ? 'Safe Browsing OK' : 'Completed'}
                    </span>
                  ) : isUnavailable ? (
                    <span className="px-2 py-0.5 rounded bg-[#252725] text-[#A5AAA4] border border-[rgba(232,234,229,0.10)] text-[10px] font-bold">
                      Inconclusive
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-[#111211] text-[#777D77] border border-[rgba(232,234,229,0.06)] text-[10px] font-bold">
                      {run?.status || 'N/A'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Automated Threat Intelligence & External Feeds */}
      {scan.threatIntelligence && scan.threatIntelligence.length > 0 && (
        <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[rgba(232,234,229,0.10)] pb-4">
            <div>
              <h2 className="text-sm font-bold text-[#E8EAE5] uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-[#DFFF72]" />
                <span>Automated Threat Intelligence & External Feeds ({scan.threatIntelligence.length} Providers)</span>
              </h2>
              <p className="text-xs text-[#A5AAA4] mt-0.5">
                Real-time lookups against malware databases, active phishing feeds, pulse indicators, certificate ledgers, and vulnerability catalogs.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#A5AAA4] font-medium">
                Target: {scan.hostname}
              </span>
            </div>
          </div>

          {/* Provider Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scan.threatIntelligence.map((ti) => {
              const badge = getThreatStatusBadge(ti.status);
              const isExpanded = !!expandedThreatIntel[ti.provider];

              return (
                <div
                  key={ti.provider}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    ti.matched
                      ? 'bg-[rgba(248,113,113,0.10)] border-[rgba(248,113,113,0.3)]'
                      : ti.status === 'unavailable'
                      ? 'bg-[#111211] border-[rgba(232,234,229,0.06)]'
                      : 'bg-[#111211] border-[rgba(232,234,229,0.10)]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)] flex items-center justify-center text-[#DFFF72]">
                          {ti.provider === 'urlhaus' ? (
                            <Bug className="w-4 h-4" />
                          ) : ti.provider === 'openphish' ? (
                            <AlertTriangle className="w-4 h-4" />
                          ) : ti.provider === 'alienvault_otx' ? (
                            <Radio className="w-4 h-4" />
                          ) : ti.provider === 'crtsh' ? (
                            <Search className="w-4 h-4" />
                          ) : ti.provider === 'nvd_cisa_kev' ? (
                            <ShieldAlert className="w-4 h-4" />
                          ) : ti.provider === 'osv_dev' ? (
                            <Package className="w-4 h-4" />
                          ) : (
                            <Shield className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#E8EAE5] capitalize">
                            {ti.provider.replace(/_/g, ' ')}
                          </div>
                          <div className="text-[10px] text-[#777D77] capitalize">
                            {ti.checkType.replace(/_/g, ' ')}
                          </div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </div>

                    <p className="text-xs text-[#A5AAA4] leading-relaxed">
                      {ti.summary}
                    </p>

                    {ti.errorCode && (
                      <div className="text-[11px] font-mono text-[#FB923C] bg-[rgba(251,146,60,0.12)] px-2 py-1 rounded border border-[rgba(251,146,60,0.25)]">
                        {ti.errorCode}
                        {ti.errorDetails && <div className="text-[10px] opacity-80 mt-0.5">{ti.errorDetails}</div>}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[rgba(232,234,229,0.06)] flex items-center justify-between text-[11px]">
                    <span className="text-[#777D77] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {ti.durationMs}ms
                    </span>

                    <button
                      onClick={() => toggleThreatIntel(ti.provider)}
                      className="text-xs font-semibold text-[#DFFF72] flex items-center gap-1 hover:underline"
                    >
                      <span>{isExpanded ? 'Hide Raw Details' : 'View Forensics'}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 p-3 rounded-xl bg-[#080909] text-[#E8EAE5] text-xs font-mono space-y-2 overflow-x-auto border border-[rgba(232,234,229,0.10)] animate-fade-in">
                      <div className="text-[10px] text-[#777D77] border-b border-[rgba(232,234,229,0.06)] pb-1">
                        Checked At: {new Date(ti.checkedAt).toLocaleString()}
                      </div>
                      {ti.references && ti.references.length > 0 && (
                        <div className="text-[10px] text-[#A5AAA4] pb-1">
                          <span className="text-[#DFFF72] font-bold">References:</span>{' '}
                          {ti.references.map((r, i) => (
                            <a
                              key={i}
                              href={r}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#DFFF72] hover:underline mr-2"
                            >
                              [Ref {i + 1}]
                            </a>
                          ))}
                        </div>
                      )}
                      <pre className="whitespace-pre-wrap">{JSON.stringify(ti.evidence, null, 2)}</pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subdomains Discovery (crt.sh Certificate Transparency) */}
          {scan.discoveredSubdomains && scan.discoveredSubdomains.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[rgba(232,234,229,0.06)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#DFFF72]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#E8EAE5]">
                    Discovered Candidate Subdomains via Certificate Transparency ({scan.discoveredSubdomains.length})
                  </h3>
                </div>
                <button
                  onClick={() => setShowSubdomains(!showSubdomains)}
                  className="text-xs font-semibold text-[#DFFF72] hover:underline flex items-center gap-1"
                >
                  <span>{showSubdomains ? 'Collapse Subdomains' : `Show All ${scan.discoveredSubdomains.length} Records`}</span>
                  {showSubdomains ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] text-xs text-[#A5AAA4] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#DFFF72] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#E8EAE5]">Certificate Transparency Notice:</strong> Certificate logs reflect historical SSL/TLS issuance events recorded by public Certificate Authorities. These candidate hostnames are marked <em>Unverified</em> and must not be assumed live or vulnerable without explicit authorization and verification.
                </p>
              </div>

              {showSubdomains && (
                <div className="max-h-64 overflow-y-auto rounded-2xl border border-[rgba(232,234,229,0.10)] divide-y divide-[rgba(232,234,229,0.06)] text-xs animate-fade-in">
                  {scan.discoveredSubdomains.map((sub, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between bg-[#111211]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[#E8EAE5] font-medium">{sub.hostname}</span>
                        {sub.isWildcard && (
                          <span className="px-1.5 py-0.5 rounded bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)] text-[9px] font-bold">
                            Wildcard
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {sub.entryTimestamp && (
                          <span className="text-[10px] text-[#777D77]">
                            Logged: {new Date(sub.entryTimestamp).toLocaleDateString()}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)] text-[#A5AAA4] text-[10px] font-bold">
                          Unverified Candidate
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Software Dependency Vulnerabilities (OSV.dev + CISA KEV) */}
          {scan.dependencyVulnerabilities && scan.dependencyVulnerabilities.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[rgba(232,234,229,0.06)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#DFFF72]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#E8EAE5]">
                    Third-Party Software Dependency Vulnerabilities ({scan.dependencyVulnerabilities.length} Flaws)
                  </h3>
                </div>
                <button
                  onClick={() => setShowDependencies(!showDependencies)}
                  className="text-xs font-semibold text-[#DFFF72] hover:underline flex items-center gap-1"
                >
                  <span>{showDependencies ? 'Collapse Dependencies' : `Show ${scan.dependencyVulnerabilities.length} Advisories`}</span>
                  {showDependencies ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showDependencies && (
                <div className="space-y-3">
                  {scan.dependencyVulnerabilities.map((dep, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border text-xs space-y-2 ${
                        dep.isCisaKev
                          ? 'bg-[rgba(248,113,113,0.10)] border-[rgba(248,113,113,0.3)]'
                          : 'bg-[#111211] border-[rgba(232,234,229,0.10)]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#E8EAE5] text-sm">
                            {dep.packageName} @ {dep.version || 'unknown'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#1B1D1B] border border-[rgba(232,234,229,0.06)] text-[#A5AAA4] text-[10px] font-bold">
                            {dep.ecosystem}
                          </span>
                          <span className="font-mono text-xs font-extrabold text-[#DFFF72]">
                            {dep.vulnerabilityId}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {dep.isCisaKev && (
                            <span className="px-2 py-0.5 rounded bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)] text-[10px] font-semibold uppercase tracking-wider flex items-center gap-1">
                              <AlertOctagon className="w-3 h-3" />
                              <span>CISA KEV Active Exploit</span>
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            dep.severity === 'critical'
                              ? 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)]'
                              : dep.severity === 'high'
                              ? 'bg-[rgba(251,146,60,0.18)] text-[#FB923C] border border-[rgba(251,146,60,0.35)]'
                              : 'bg-[rgba(250,204,21,0.18)] text-[#FACC15] border border-[rgba(250,204,21,0.35)]'
                          }`}>
                            {dep.severity}
                          </span>
                        </div>
                      </div>

                      <p className="text-[#A5AAA4]">{dep.summary}</p>

                      {dep.isCisaKev && dep.cisaKevDueDate && (
                        <div className="p-2.5 rounded-xl bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.25)] text-[#F87171] text-[11px] flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            <strong>CISA KEV Mandatory Remediation Due:</strong> {dep.cisaKevDueDate} (Added: {dep.cisaKevDateAdded})
                          </span>
                        </div>
                      )}

                      {dep.fixedVersion && (
                        <div className="text-[11px] text-[#6EE7B7] font-semibold">
                          Patched Release: Upgrade to {dep.fixedVersion} or newer
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Findings Inventory */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#E8EAE5] flex items-center gap-2">
          <span>Identified Threat Findings & Evidence</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#A5AAA4]">
            {scan.findings.length}
          </span>
        </h2>

        {scan.findings.length === 0 ? (
          <div className="p-8 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-center text-xs text-[#A5AAA4] space-y-1">
            <div className="font-bold text-[#E8EAE5] text-sm">No Known Threat Detected</div>
            <p className="max-w-xl mx-auto text-[#A5AAA4]">
              Configured checks completed without identifying known malicious signatures or deceptive patterns. Note that this website is not guaranteed safe; zero-day phishing campaigns and unindexed domains may not yet be cataloged.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {scan.findings.map((finding) => {
              const isExpanded = expandedFindings[finding.findingId];

              return (
                <div
                  key={finding.findingId}
                  className="p-5 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                        finding.severity === 'critical' ? 'bg-[rgba(248,113,113,0.18)] text-[#F87171] border border-[rgba(248,113,113,0.35)]' :
                        finding.severity === 'high' ? 'bg-[rgba(251,146,60,0.18)] text-[#FB923C] border border-[rgba(251,146,60,0.35)]' :
                        finding.severity === 'medium' ? 'bg-[rgba(250,204,21,0.18)] text-[#FACC15] border border-[rgba(250,204,21,0.35)]' :
                        'bg-[rgba(96,165,250,0.18)] text-[#60A5FA] border border-[rgba(96,165,250,0.35)]'
                      }`}>
                        {finding.severity}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${getStatusBadge(finding.status)}`}>
                        {finding.status}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#111211] border border-[rgba(232,234,229,0.06)] text-[#A5AAA4] text-[10px] font-mono">
                        {finding.ruleId}
                      </span>
                      <h3 className="text-sm font-semibold text-[#E8EAE5]">{finding.title}</h3>
                    </div>
                    <span className="text-[11px] font-medium text-[#777D77]">
                      Confidence: <strong className="text-[#E8EAE5] capitalize">{finding.confidence}</strong>
                    </span>
                  </div>

                  <p className="text-xs text-[#A5AAA4] leading-relaxed">
                    {finding.summary}
                  </p>

                  {/* Technical Explanation & Potential Impact */}
                  {(finding.technicalExplanation || finding.potentialImpact) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {finding.technicalExplanation && (
                        <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)]">
                          <strong className="text-[#E8EAE5] block mb-1">Technical Explanation:</strong>
                          <span className="text-[#A5AAA4]">{finding.technicalExplanation}</span>
                        </div>
                      )}
                      {finding.potentialImpact && (
                        <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.06)]">
                          <strong className="text-[#E8EAE5] block mb-1">Potential Impact:</strong>
                          <span className="text-[#A5AAA4]">{finding.potentialImpact}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Remediation Guidance */}
                  <div className="p-3 rounded-xl bg-[#111211] border border-[rgba(110,231,183,0.3)] text-xs text-[#6EE7B7] font-medium">
                    <strong className="text-[#6EE7B7]">Recommended Remediation:</strong> {finding.recommendation}
                  </div>

                  {/* Evidence Accordion Toggle */}
                  <div className="pt-2 border-t border-[rgba(232,234,229,0.06)]">
                    <button
                      onClick={() => toggleEvidence(finding.findingId)}
                      className="text-xs font-semibold text-[#DFFF72] flex items-center gap-1 hover:underline"
                    >
                      <span>{isExpanded ? 'Hide Raw Evidence & Forensics' : 'Inspect Diagnostic Evidence & Forensics'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-3 rounded-xl bg-[#080909] text-[#E8EAE5] text-xs overflow-x-auto font-mono space-y-2 border border-[rgba(232,234,229,0.10)] animate-fade-in">
                        {finding.verificationMethod && (
                          <div className="text-[11px] text-[#777D77] pb-2 border-b border-[rgba(232,234,229,0.06)]">
                            <span className="text-[#6EE7B7] font-bold">Verification Method:</span> {finding.verificationMethod}
                          </div>
                        )}
                        <pre className="whitespace-pre-wrap">{JSON.stringify(finding.evidence, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Commercial & Technical Usage Breakdown */}
      <div className="p-6 rounded-3xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] space-y-4">
        <h3 className="text-xs font-semibold text-[#777D77] uppercase tracking-wider">
          Commercial Credit & Operational Metrics
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[#777D77]">Credits Reserved:</span>
            <div className="text-base font-semibold text-[#E8EAE5] tabular-nums">{scan.usage.creditsReserved}</div>
          </div>
          <div>
            <span className="text-[#777D77]">Credits Settled/Charged:</span>
            <div className="text-base font-semibold text-[#FB923C] tabular-nums">{scan.usage.creditsCharged}</div>
          </div>
          <div>
            <span className="text-[#777D77]">Credits Refunded:</span>
            <div className="text-base font-semibold text-[#6EE7B7] tabular-nums">{scan.usage.creditsRefunded}</div>
          </div>
          <div>
            <span className="text-[#777D77]">Provider API Requests:</span>
            <div className="text-base font-semibold text-[#E8EAE5] tabular-nums">{scan.usage.externalProviderRequests}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
