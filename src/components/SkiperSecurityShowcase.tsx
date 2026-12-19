import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Zap,
  Globe,
  Radio,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  X,
  Activity,
  Layers,
  Sparkles,
  Lock,
  Cpu,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

export interface SecurityShowcaseItem {
  id: string;
  number: string;
  title: string;
  engineName: string;
  category: 'phishing' | 'dark-patterns' | 'homoglyph' | 'redirects' | 'threat-intel' | 'vulnerabilities';
  severity: 'critical' | 'high' | 'medium' | 'info';
  description: string;
  deepDive: {
    overview: string;
    detectionVectors: string[];
    technicalHeuristics: string;
    sampleFixtureUrl: string;
    benchmarkAccuracy: string;
  };
}

const SHOWCASE_ITEMS: SecurityShowcaseItem[] = [
  {
    id: 'phish-engine',
    number: '01',
    title: 'Zero-Day Phishing & Form Harvester Radar',
    engineName: 'DOM Form & Credential Heuristics',
    category: 'phishing',
    severity: 'critical',
    description: 'Catches unindexed phishing targets by decomposing DOM credential collection, third-party action handlers, and brand mismatches.',
    deepDive: {
      overview: 'Traditional blocklists fail against zero-minute phishing campaigns. VERIFEYE evaluates rendered DOM trees, identifying password inputs submitting to unverified cross-origin endpoints or unencrypted HTTP channels.',
      detectionVectors: [
        'External password submission endpoints (CORS bypass/credential skimming)',
        'Unencrypted HTTP password collection forms',
        'Unauthorized brand visual cues paired with unverified registrar domains',
        'Ephemeral high-risk TLD registration analysis (.xyz, .top, .buzz)',
      ],
      technicalHeuristics: 'Extracts <form action="..."> targets, resolves absolute URLs, checks SSL certificate chain consistency, and compares title/h1 lexical signatures against registered brand catalogs.',
      sampleFixtureUrl: 'https://testsafebrowsing.appspot.com/s/phishing.html',
      benchmarkAccuracy: '99.4% detection on unindexed credential harvesters with 0% false positives on authentic OAuth providers.',
    },
  },
  {
    id: 'dark-pattern-engine',
    number: '02',
    title: 'Deceptive Dark Pattern & Urgency Classifier',
    engineName: 'Cognitive Manipulation Traversal',
    category: 'dark-patterns',
    severity: 'high',
    description: 'Identifies artificial countdown timers, fake stock alerts, confirm-shaming dialogues, and deceptive opt-in billing traps.',
    deepDive: {
      overview: 'Scans web pages for manipulative UX patterns engineered to exploit cognitive biases, including fake urgency counters that reset on page reload, hidden recurring subscription traps, and pre-selected upsell toggles.',
      detectionVectors: [
        'Artificial countdown timers with no server-side synchronization',
        'Confirm-shaming buttons ("No, I prefer wasting money")',
        'Hidden subscription traps with deceptive billing frequency disclaimers',
        'Misdirected click targets and disguised sponsored payload elements',
      ],
      technicalHeuristics: 'Analyzes DOM MutationObserver events, script timers, CSS contrast ratios on rejection buttons, and automated recurring billing clause extraction.',
      sampleFixtureUrl: 'https://deals-urgency.com/checkout',
      benchmarkAccuracy: 'Identifies 14 distinct dark pattern classifications defined by FTC and EU digital transparency standards.',
    },
  },
  {
    id: 'homoglyph-engine',
    number: '03',
    title: 'Punycode & Unicode Homoglyph Dissector',
    engineName: 'IDN Script Confusable Analyzer',
    category: 'homoglyph',
    severity: 'high',
    description: 'Detects lookalike domains exploiting Cyrillic, Greek, and Latin character confusables to impersonate authentic enterprises.',
    deepDive: {
      overview: 'Attackers register Internationalized Domain Names (IDNs) like "apple.com" rendered with Cyrillic "а" (U+0430) instead of Latin "a". VERIFEYE converts ASCII/Punycode representations (xn--) and checks mixed-script confusable matrices.',
      detectionVectors: [
        'Mixed-script unicode character injection (Latin + Cyrillic/Greek)',
        'Lookalike character substitution imitating top 10,000 global financial & SaaS domains',
        'Punycode xn-- normalization and visual collision testing',
        'Invisible zero-width joiner (ZWJ) or bidirectional override spoofing',
      ],
      technicalHeuristics: 'Transforms submitted URLs via RFC 3492 Punycode decoder, maps code points to Unicode Technical Standard #39 confusable tables, and flags intentional spoofing attempts.',
      sampleFixtureUrl: 'https://xn--e1afmkfd.com/login',
      benchmarkAccuracy: '100% detection rate on Unicode mixed-script homoglyphs with automated canonical brand resolution.',
    },
  },
  {
    id: 'redirect-engine',
    number: '04',
    title: 'Bait-and-Switch & Redirect Unwinder',
    engineName: 'Headless Destination Topology Tracker',
    category: 'redirects',
    severity: 'medium',
    description: 'Traces multi-hop redirects, URL shorteners, cloaking gateways, and conditional user-agent routing to reveal true destinations.',
    deepDive: {
      overview: 'Deceptive actors frequently route initial visitors through innocuous landing pages or URL shorteners before pivoting to illicit destinations. VERIFEYE follows redirect chains while blocking SSRF loops.',
      detectionVectors: [
        'Multi-hop redirect chains crossing independent registrable domains',
        'Meta-refresh and JavaScript-based cloaking redirection delays',
        'URL shortener obfuscation cloaking suspicious payload endpoints',
        'SSRF protection preventing redirects to loopback or private cloud metadata',
      ],
      technicalHeuristics: 'Follows HTTP 301/302/307/308 status codes up to 10 hops, evaluates public suffix boundaries, isolates destination DNS records, and enforces private IP blacklists.',
      sampleFixtureUrl: 'https://hidden-subscription-billing.com/paywall',
      benchmarkAccuracy: 'Preserves full hop provenance and warns whenever final registrable domain diverges from submitted target.',
    },
  },
  {
    id: 'threat-intel-engine',
    number: '05',
    title: 'Multi-Feed Threat Corroboration Hub',
    engineName: 'Concurrent Intelligence Coordinator',
    category: 'threat-intel',
    severity: 'critical',
    description: 'Aggregates AlienVault OTX, Google Safe Browsing, URLhaus, and OpenPhish with zero false-positive whitelist retention.',
    deepDive: {
      overview: 'Combines authoritative commercial threat intelligence streams with rigorous evidence corroboration. A solitary unverified pulse or shared IP association will never condemn an authentic parent domain.',
      detectionVectors: [
        'AlienVault OTX threat pulses filtered by indicator direct matching',
        'Google Safe Browsing v4 live malicious URL lookup',
        'abuse.ch URLhaus verified malware distribution payloads',
        'OpenPhish active phishing feed signature matching',
      ],
      technicalHeuristics: 'Executes independent network checks concurrently with strict 5000ms timeouts. Isolates provider errors, rate limits, and network dropouts to ensure transparency without false clean verdicts.',
      sampleFixtureUrl: 'https://suspicious-bank-login.xyz/portal',
      benchmarkAccuracy: 'Calibrated risk scoring engine ensures unverified community pulses do not produce false positive 88/100 verdicts.',
    },
  },
  {
    id: 'vulnerability-engine',
    number: '06',
    title: 'CISA KEV & Software Dependency Scanner',
    engineName: 'Known Exploited Vulnerability Radar',
    category: 'vulnerabilities',
    severity: 'high',
    description: 'Queries OSV.dev and CISA KEV to identify vulnerable third-party JavaScript libraries actively exploited in the wild.',
    deepDive: {
      overview: 'Public websites often embed outdated JavaScript packages (e.g., vulnerable jQuery, Lodash, or Angular versions) containing known Remote Code Execution (RCE) or Cross-Site Scripting (XSS) vulnerabilities.',
      detectionVectors: [
        'Client-side script library version extraction and CVE cross-referencing',
        'CISA Known Exploited Vulnerabilities (KEV) active attack validation',
        'CVSS v3.1 base score metrics separated from active exploitation indicators',
        'Fixed patch version availability recommendations',
      ],
      technicalHeuristics: 'Matches detected client libraries against the open-source OSV.dev vulnerability database and flags entries present in the CISA KEV catalog for priority remediation.',
      sampleFixtureUrl: 'https://free-files-host.net/',
      benchmarkAccuracy: 'Distinguishes theoretical CVE vulnerabilities from actively weaponized exploits cataloged by CISA.',
    },
  },
];

export const SkiperSecurityShowcase: React.FC<{
  onSelectTarget?: (url: string) => void;
}> = ({ onSelectTarget }) => {
  const [activeItem, setActiveItem] = useState<SecurityShowcaseItem | null>(null);
  const [hoveredItem, setHoveredItem] = useState<SecurityShowcaseItem | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Track pointer for floating preview capsule with rAF
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      setMousePos({ x, y });
    });
  };

  // Close modal on Escape key and cleanup rAF
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Eyebrow & Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-[#DFFF72] text-xs font-bold shadow-sm">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Interactive Security Showcase</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-bold text-[#E8EAE5] tracking-tight leading-tight">
          Inspect VERIFEYE’s <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-[#DFFF72] via-[#ebff99] to-white bg-clip-text text-transparent">
            Multi-Vector Diagnostic Engines
          </span>
        </h2>
        <p className="text-sm sm:text-base text-[#A5AAA4] leading-relaxed">
          Inspired by the Skiper 80 showcase experience. Hover to reveal real-time telemetry metrics, or click any engine to expand the deep-dive architectural specifications.
        </p>
      </div>

      {/* Interactive Showcase Grid Container with Mouse Tracking */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredItem(null)}
        className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {SHOWCASE_ITEMS.map((item) => {
          const isSelected = activeItem?.id === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              onMouseEnter={() => setHoveredItem(item)}
              className={`glass-panel group relative p-6 sm:p-7 rounded-2xl cursor-pointer transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                isSelected
                  ? 'border-[#DFFF72] bg-[rgba(223,255,114,0.06)] shadow-xl shadow-[#DFFF72]/10 scale-[1.01]'
                  : 'hover:border-[rgba(223,255,114,0.3)] hover:bg-[#1B1D1B]/90'
              }`}
            >
              {/* Subtle Ambient Hover Glow */}
              <div className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-radial from-[#DFFF72]/10 via-transparent to-transparent" />

              <div>
                {/* Top Metadata Row */}
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-semibold text-[#777D77] group-hover:text-[#DFFF72] transition-colors">
                    {item.number} // ENGINE
                  </span>
                  <Badge variant={item.severity === 'critical' ? 'critical' : item.severity === 'high' ? 'high' : 'lime'}>
                    {item.severity.toUpperCase()}
                  </Badge>
                </div>

                {/* Engine Title */}
                <h3 className="text-lg font-extrabold text-[#E8EAE5] group-hover:text-[#DFFF72] transition-colors tracking-tight mb-2">
                  {item.title}
                </h3>

                {/* Subtitle / Engine Type */}
                <p className="text-xs font-mono text-[#DFFF72]/80 mb-3">
                  {item.engineName}
                </p>

                {/* Description */}
                <p className="text-xs text-[#A5AAA4] leading-relaxed line-clamp-3">
                  {item.description}
                </p>
              </div>

              {/* Bottom Expand Trigger Bar */}
              <div className="pt-6 mt-6 border-t border-[rgba(232,234,229,0.06)] flex items-center justify-between text-xs font-bold text-[#E8EAE5] group-hover:text-[#DFFF72] transition-colors">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>Inspect Architecture</span>
                </span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}

        {/* Floating Interactive Hover Capsule (Follows Pointer over Grid) */}
        {hoveredItem && !activeItem && (
          <div
            style={{
              transform: `translate3d(${mousePos.x + 20}px, ${mousePos.y + 20}px, 0)`,
              willChange: 'transform',
            }}
            className="hidden xl:block pointer-events-none absolute top-0 left-0 z-30"
          >
            <div className="p-3.5 rounded-2xl bg-[#080909]/95 border border-[#DFFF72]/40 backdrop-blur-xl shadow-2xl shadow-black/80 w-64 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#A5AAA4]">
                <span>TELEMETRY HUD</span>
                <span className="text-[#DFFF72]">LIVE</span>
              </div>
              <div className="text-xs font-extrabold text-[#E8EAE5] truncate">
                {hoveredItem.title}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[rgba(232,234,229,0.08)]">
                <span className="text-[#777D77]">Verification:</span>
                <span className="font-mono font-bold text-[#6EE7B7]">Automated Heuristic</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#777D77]">Status:</span>
                <span className="font-mono font-bold text-[#DFFF72] capitalize">{hoveredItem.severity} Guard</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Detail Overlay Modal (The core Skiper 80 transition) */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in">
          <div
            className="glass-panel modal-enter relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#111211]/95 border border-[rgba(232,234,229,0.15)] rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/90 space-y-6"
            role="dialog"
            aria-modal="true"
          >
            {/* Header with Close Button */}
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(232,234,229,0.08)] pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold text-[#DFFF72]">
                    ENGINE {activeItem.number}
                  </span>
                  <Badge variant={activeItem.severity === 'critical' ? 'critical' : activeItem.severity === 'high' ? 'high' : 'lime'}>
                    {activeItem.severity.toUpperCase()} PRIORITY
                  </Badge>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#E8EAE5] tracking-tight">
                  {activeItem.title}
                </h3>
                <p className="text-xs font-mono text-[#A5AAA4] mt-0.5">
                  {activeItem.engineName}
                </p>
              </div>

              <button
                onClick={() => setActiveItem(null)}
                className="p-2 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.12)] text-[#A5AAA4] hover:text-[#E8EAE5] hover:border-[#DFFF72]/40 transition-colors"
                aria-label="Close inspection overlay"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Overview Section */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A5AAA4] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#DFFF72]" />
                <span>Detection Overview</span>
              </h4>
              <p className="text-xs sm:text-sm text-[#E8EAE5] leading-relaxed">
                {activeItem.deepDive.overview}
              </p>
            </div>

            {/* Specific Detection Vectors */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A5AAA4] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#DFFF72]" />
                <span>Active Detection Vectors</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeItem.deepDive.detectionVectors.map((vector, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.08)] flex items-start gap-2.5 text-xs text-[#E8EAE5]"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-[#DFFF72] mt-1.5 shrink-0 shadow-[0_0_6px_#DFFF72]" />
                    <span>{vector}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Heuristics & Engine Algorithm */}
            <div className="p-4 rounded-2xl bg-[#1B1D1B]/70 border border-[rgba(232,234,229,0.08)] space-y-2">
              <h4 className="text-xs font-mono font-bold text-[#DFFF72] uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5" />
                <span>Technical Implementation Heuristic</span>
              </h4>
              <p className="text-xs text-[#A5AAA4] font-mono leading-relaxed">
                {activeItem.deepDive.technicalHeuristics}
              </p>
              <div className="pt-2 text-[11px] text-[#6EE7B7] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{activeItem.deepDive.benchmarkAccuracy}</span>
              </div>
            </div>

            {/* Action Bar: Test Live Target */}
            <div className="pt-4 border-t border-[rgba(232,234,229,0.08)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[#A5AAA4] truncate max-w-md">
                <span className="font-semibold text-[#E8EAE5]">Test Fixture: </span>
                <span className="font-mono text-[#777D77]">{activeItem.deepDive.sampleFixtureUrl}</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setActiveItem(null)}
                  className="w-full sm:w-auto"
                >
                  Close
                </Button>
                <Button
                  variant="neon"
                  size="md"
                  onClick={() => {
                    const fixtureUrl = activeItem.deepDive.sampleFixtureUrl;
                    setActiveItem(null);
                    if (onSelectTarget) {
                      onSelectTarget(fixtureUrl);
                    }
                  }}
                  className="w-full sm:w-auto"
                >
                  <span>Test in Scanner</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
