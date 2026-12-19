import React from 'react';
import {
  Layers,
  ShieldCheck,
  Server,
  Lock,
  Cpu,
  FileText,
  CheckCircle2,
  AlertOctagon,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface HowItWorksViewProps {
  openAuthModal: () => void;
  navigateTo: (view: string) => void;
}

export const HowItWorksView: React.FC<HowItWorksViewProps> = ({ openAuthModal, navigateTo }) => {
  const steps = [
    {
      step: '01',
      title: 'In-Page Passive Telemetry Capture',
      icon: <Layers className="w-6 h-6 text-[#DFFF72]" />,
      desc: 'When you open a website with the VERIFEYE Chrome MV3 extension or launch a scan on the dashboard, passive DOM telemetry is extracted in an isolated sandbox.',
      bullets: [
        'Zero keystroke logging — form field values and passwords are never read or stored',
        'Scans countdown timer classes, deceptive button text, and external script domains',
        'Inspects form target destinations and protocol encryption states',
      ],
    },
    {
      step: '02',
      title: 'Anti-SSRF Verification & Schema Normalization',
      icon: <Server className="w-6 h-6 text-[#DFFF72]" />,
      desc: 'The target URL is submitted to the backend API, where an Anti-SSRF guard validates hostname resolution to prevent internal network scanning.',
      bullets: [
        'Strictly blocks loopback (127.0.0.1), private RFC 1918 CIDRs, and AWS metadata (169.254.169.254)',
        'Resolves canonical URLs and extracts internationalized domain (IDN) Punycode',
        'Enforces server-side plan entitlements and atomic credit reservations',
      ],
    },
    {
      step: '03',
      title: 'Modular Detection Pipeline',
      icon: <Cpu className="w-6 h-6 text-[#DFFF72]" />,
      desc: 'Six modular detector engines execute in parallel, evaluating reputation, redirects, technical checks, dark patterns, ads, and bait-and-switch indicators.',
      bullets: [
        'Threat feed matching against known phishing registries',
        'Levenshtein proximity checks against high-value financial and tech brands',
        'Independent status tracking: completed, skipped_plan, or failed',
      ],
    },
    {
      step: '04',
      title: 'Explainable Multi-Factor Risk Scoring',
      icon: <ShieldCheck className="w-6 h-6 text-[#DFFF72]" />,
      desc: 'The centralized risk engine calculates an explainable composite score from 0 (Clean) to 100 (Critical) using confidence factors and critical overrides.',
      bullets: [
        'Deduplicates repeated findings across rules using fingerprint matching',
        'Immediate Critical override if confirmed active phishing is discovered',
        'Clean baseline score of 0–9 when zero suspicious indicators exist',
      ],
    },
    {
      step: '05',
      title: 'Immutable Evidence Ledger & Safe Multi-Format Exports',
      icon: <FileText className="w-6 h-6 text-[#DFFF72]" />,
      desc: 'Results are recorded in the WAL SQLite database with audit trails, allowing instant export in four secure formats.',
      bullets: [
        'Formula injection-escaped CSV for spreadsheet safety (neutralizes =, +, -, @)',
        'Self-contained, styled standalone HTML security dossier',
        'Structured RFC 7807 JSON API format and Microsoft Excel XML (XLSX)',
      ],
    },
  ];

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="lime" className="mb-3">
          Architecture & Methodology
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E8EAE5] mb-4">
          How VERIFEYE Operates
        </h1>
        <p className="text-base text-[#A5AAA4] leading-relaxed">
          Explore the five-stage pipeline that transforms raw web telemetry into verified, evidence-backed security verdicts without intrusive network probing.
        </p>
      </div>

      {/* Step Sequence */}
      <div className="space-y-8 mb-16">
        {steps.map((st, i) => (
          <div
            key={i}
            className="p-6 sm:p-8 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex flex-col md:flex-row gap-6 items-start hover:border-[rgba(223,255,114,0.28)] transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex items-center justify-center shrink-0">
              {st.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-mono font-bold text-[#DFFF72]">
                  PHASE {st.step}
                </span>
                <span className="text-[#777D77]">•</span>
                <h3 className="text-lg font-bold text-[#E8EAE5]">
                  {st.title}
                </h3>
              </div>
              <p className="text-xs text-[#A5AAA4] mb-4 leading-relaxed">
                {st.desc}
              </p>
              <div className="space-y-1.5">
                {st.bullets.map((b, bi) => (
                  <div key={bi} className="flex items-start gap-2 text-xs text-[#A5AAA4]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Non-Invasive Scanning Guarantee Card */}
      <div className="p-8 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.10)] mb-16">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#E8EAE5] mb-1">
              Our Non-Intrusive Scanning Guarantee
            </h4>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              VERIFEYE operates strictly through passive observation, HTTP response inspection, and DOM structure classification. We never inject active exploits, bypass authentication walls, or conduct offensive penetration tests against any third-party infrastructure.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <Button size="lg" onClick={openAuthModal}>
          Start Scanning Free
        </Button>
      </div>
    </div>
  );
};
