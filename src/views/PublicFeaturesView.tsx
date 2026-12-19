import React from 'react';
import {
  ShieldAlert,
  Search,
  Lock,
  Clock,
  Download,
  Shuffle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface PublicFeaturesViewProps {
  onStartScan?: (url: string) => void;
  openAuthModal: () => void;
  navigateTo: (view: string) => void;
}

export const PublicFeaturesView: React.FC<PublicFeaturesViewProps> = ({
  openAuthModal,
  navigateTo,
}) => {
  const detectors = [
    {
      id: 'phishing',
      title: 'Phishing & Domain Reputation Intelligence',
      badge: 'Core Shield',
      icon: <ShieldAlert className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Defend against deceptive domain clones and credential harvester traps.',
      description:
        'Continuously evaluates observed hostnames against verified Google Safe Browsing v4 threat intelligence (covering malware, social engineering, and harmful applications) before credentials or personal data are submitted.',
      features: [
        'Real-time threat feed lookup against reported phishing hosts',
        'Suspicious new domain age and registrar heuristic flagging',
        'In-page password input detection on suspicious or unlisted origins',
        'Immediate Critical Severity override to prevent credential theft',
      ],
    },
    {
      id: 'redirects',
      title: 'Redirect Intelligence & Punycode Detection',
      badge: 'Identity Verification',
      icon: <Shuffle className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Catch Cyrillic homoglyphs and deceptive brand squatting before landing.',
      description:
        'Analyzes internationalized domain names (IDN) for Punycode homograph attacks where characters look visually identical to trusted brands like PayPal, Apple, or Google, but route traffic to attacker infrastructure.',
      features: [
        'Homograph string normalization detecting Cyrillic/Greek character substitutions',
        'Brand squatting proximity analysis against high-value financial & SaaS targets',
        'Multi-hop redirect chain extraction identifying obscured destinations',
        'Automated canonical URL resolution',
      ],
    },
    {
      id: 'technical',
      title: 'Passive Technical & SSL Security Checks',
      badge: 'Transport Integrity',
      icon: <Lock className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Audit plaintext HTTP transmission, mixed content, and form targets.',
      description:
        'Conducts non-invasive inspection of transport encryption and form destination endpoints to ensure credentials and checkout data are never transmitted over unencrypted HTTP channels or sent to third-party endpoints.',
      features: [
        'Insecure plaintext HTTP detection on credential submission forms',
        'Mixed-content asset leakage flags for scripts and payment iframes',
        'External form action auditing identifying data cross-origin exfiltration',
        'Strictly passive inspection without sending offensive payloads',
      ],
    },
    {
      id: 'dark_patterns',
      title: 'Deceptive Interface & Dark Pattern Discovery',
      badge: 'Consumer Transparency',
      icon: <Clock className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Expose artificial countdown timers, fake scarcity, and confirm-shaming.',
      description:
        'Examines DOM structures for manipulative e-commerce tactics designed to pressure buyers, including synthetic countdown timers, fabricated low-stock warnings, and preselected optional fees.',
      features: [
        'Countdown timer DOM selector inspection detecting artificial deadline urgency',
        'Confirmshaming copy classification ("No thanks, I like paying full price")',
        'Prechecked opt-in and hidden continuity checkbox detection',
        'Pro-tier rule coverage with granular element selector evidence',
      ],
    },
    {
      id: 'ads',
      title: 'Malvertising & Deceptive Download Detector',
      badge: 'Content Hygiene',
      icon: <Download className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Identify fake download buttons and deceptive system alert graphics.',
      description:
        'Detects ad units masquerading as native user interface components, such as fake green "Download Now" buttons, spoofed anti-virus warning banners, and high ad-density layouts.',
      features: [
        'Deceptive call-to-action button classification inside advertising slots',
        'Spoofed system alert and warning banner identification',
        'Excessive advertising density and overlay tracking',
        'Evidence capture of surrounding CSS classes and anchor destinations',
      ],
    },
    {
      id: 'bait',
      title: 'Bait-and-Switch Redirection Scanner',
      badge: 'Commerce Protection',
      icon: <AlertTriangle className="w-6 h-6 text-[#DFFF72]" />,
      tagline: 'Detect domain swaps and altered cart terms between landing and checkout.',
      description:
        'Monitors checkout flows to ensure the domain advertised on the landing page matches the final payment processing origin and flags hidden price increases introduced during checkout.',
      features: [
        'Promised landing domain vs final checkout host mismatch detection',
        'Offer discrepancy and cart total divergence tracking',
        'Cloaked affiliate redirect jump tracking',
        'Actionable remediation guidance for consumers and merchants',
      ],
    },
  ];

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="lime" className="mb-3">
          Six Modular Detection Engines
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E8EAE5] mb-4">
          Evidence-Based Website Security & Transparency
        </h1>
        <p className="text-base text-[#A5AAA4] leading-relaxed">
          VERIFEYE merges passive technical inspection, reputation intelligence, and UI deception heuristics into an explainable 0–100 risk score backed by concrete evidence.
        </p>
      </div>

      {/* Grid of 6 Detectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
        {detectors.map((det) => (
          <div
            key={det.id}
            className="p-7 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] hover:border-[rgba(223,255,114,0.28)] transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.10)] flex items-center justify-center">
                {det.icon}
              </div>
              <Badge variant="neutral">{det.badge}</Badge>
            </div>
            <h3 className="text-xl font-bold text-[#E8EAE5] mb-2">
              {det.title}
            </h3>
            <p className="text-xs font-semibold text-[#DFFF72] mb-3">
              {det.tagline}
            </p>
            <p className="text-xs text-[#A5AAA4] leading-relaxed mb-6">
              {det.description}
            </p>

            <div className="space-y-2 border-t border-[rgba(232,234,229,0.06)] pt-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#777D77] mb-2">
                Key Detection Rules
              </h4>
              {det.features.map((feat, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[#A5AAA4]">
                  <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#111211] border border-[rgba(223,255,114,0.28)] text-center relative overflow-hidden">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E8EAE5] mb-3">
          Experience VERIFEYE On Your Sites
        </h2>
        <p className="text-sm text-[#A5AAA4] max-w-xl mx-auto mb-6">
          Get started with our free tier including phishing detection, redirect intelligence, and technical audits with zero credit card required.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" onClick={openAuthModal}>
            Create Free Account
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigateTo('how_it_works')}>
            See How It Works
          </Button>
        </div>
      </div>
    </div>
  );
};
