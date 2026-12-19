import React, { useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Globe,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Cpu,
  Layers,
  Sparkles,
  ChevronRight,
  FolderArchive,
  ToggleRight,
  FolderOpen,
  Pin,
  Laptop,
} from 'lucide-react';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface ExtensionDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExtensionDownloadModal: React.FC<ExtensionDownloadModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'install' | 'browsers' | 'architecture'>('install');
  const [currentStep, setCurrentStep] = useState(1);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    setDownloadStarted(true);
    const link = document.createElement('a');
    link.href = '/verifeye-extension.zip';
    link.download = 'verifeye-extension.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Auto advance to step 1 of instructions
    setCurrentStep(1);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const steps = [
    {
      step: 1,
      title: 'Download & Extract Archive',
      shortDesc: 'Unzip the extension package on your computer',
      icon: FolderArchive,
      details: (
        <div className="space-y-3">
          <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
            Click the <strong className="text-[#DFFF72]">Download Extension ZIP</strong> button to save{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#1B1D1B] text-[#DFFF72] font-mono text-xs">
              verifeye-extension.zip
            </code>{' '}
            to your device.
          </p>
          <div className="p-3.5 rounded-xl bg-[#1B1D1B]/90 border border-[rgba(232,234,229,0.08)] flex items-start gap-3">
            <FolderArchive className="w-5 h-5 text-[#DFFF72] shrink-0 mt-0.5" />
            <div className="text-xs text-[#A5AAA4] space-y-1">
              <p className="font-semibold text-[#E8EAE5]">Important Extraction Step:</p>
              <p>
                Right-click the downloaded zip file and select <strong>&quot;Extract All...&quot;</strong>. Save the extracted
                folder in a permanent location (e.g., your <code>Documents</code> or <code>Projects</code> folder) so it is
                not accidentally deleted from Downloads.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      step: 2,
      title: 'Navigate to Extensions Manager',
      shortDesc: 'Open your browser extensions management tab',
      icon: Globe,
      details: (
        <div className="space-y-3">
          <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
            Open a new tab in your browser and enter the extension management URL:
          </p>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#080909] border border-[rgba(232,234,229,0.12)]">
            <span className="text-xs text-[#777D77] pl-1 font-mono">URL:</span>
            <code className="text-xs sm:text-sm text-[#DFFF72] font-mono font-bold flex-1 select-all">
              chrome://extensions
            </code>
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-2.5 text-xs border-[rgba(232,234,229,0.15)]"
              onClick={() => handleCopy('chrome://extensions')}
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#6EE7B7] mr-1" />
                  <span className="text-[#6EE7B7]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>
          <p className="text-[11px] text-[#777D77]">
            <em>Edge users:</em> use <code className="text-[#A5AAA4]">edge://extensions</code> • <em>Brave users:</em> use{' '}
            <code className="text-[#A5AAA4]">brave://extensions</code>
          </p>
        </div>
      ),
    },
    {
      step: 3,
      title: 'Enable Developer Mode',
      shortDesc: 'Turn on the developer toggle in top right',
      icon: ToggleRight,
      details: (
        <div className="space-y-3">
          <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
            In the top right-hand corner of the extensions page, toggle on{' '}
            <strong className="text-[#E8EAE5]">Developer mode</strong>.
          </p>
          <div className="p-4 rounded-xl bg-[#1B1D1B] border border-[#DFFF72]/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#DFFF72]/15 flex items-center justify-center text-[#DFFF72]">
                <ToggleRight className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#E8EAE5]">Developer mode</p>
                <p className="text-[10px] text-[#A5AAA4]">Unlocks &quot;Load unpacked&quot; capabilities</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#6EE7B7]/20 text-[#6EE7B7] text-xs font-bold border border-[#6EE7B7]/30">
              SWITCH ON
            </span>
          </div>
        </div>
      ),
    },
    {
      step: 4,
      title: 'Click "Load unpacked"',
      shortDesc: 'Select the unzipped folder to install',
      icon: FolderOpen,
      details: (
        <div className="space-y-3">
          <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
            Click the <strong className="text-[#E8EAE5]">&quot;Load unpacked&quot;</strong> button that appeared in the top
            left sub-bar.
          </p>
          <div className="p-3.5 rounded-xl bg-[#1B1D1B]/90 border border-[rgba(232,234,229,0.08)] flex items-start gap-3">
            <FolderOpen className="w-5 h-5 text-[#6EE7B7] shrink-0 mt-0.5" />
            <div className="text-xs text-[#A5AAA4] space-y-1">
              <p className="font-semibold text-[#E8EAE5]">Select the Extracted Folder:</p>
              <p>
                Navigate to where you extracted the ZIP, select the folder containing{' '}
                <code className="text-[#DFFF72]">manifest.json</code>, and click <strong>&quot;Select Folder&quot;</strong>.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      step: 5,
      title: 'Pin & Start Live Diagnostics',
      shortDesc: 'Pin the extension and scan any website',
      icon: Pin,
      details: (
        <div className="space-y-3">
          <p className="text-xs sm:text-sm text-[#A5AAA4] leading-relaxed">
            Click the puzzle icon <code className="text-[#E8EAE5]">🧩</code> in your browser toolbar, find{' '}
            <strong className="text-[#DFFF72]">VERIFEYE</strong>, and click the pin icon.
          </p>
          <div className="p-3.5 rounded-xl bg-[#1B1D1B] border border-[#DFFF72]/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded bg-[#DFFF72] text-[#080909] flex items-center justify-center font-bold">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#E8EAE5]">Ready for Real-Time Analysis</p>
                <p className="text-[10px] text-[#A5AAA4]">Click the icon on any webpage to score threats (0–100)</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#6EE7B7]">Installed!</span>
          </div>
        </div>
      ),
    },
  ];

  const browsers = [
    {
      name: 'Google Chrome',
      status: 'Fully Compatible',
      badgeVariant: 'lime' as const,
      engine: 'Chromium 114+ / Manifest V3',
      description: 'Native experience with instant DOM inspection and background threat feed queries.',
      url: 'chrome://extensions',
    },
    {
      name: 'Microsoft Edge',
      status: 'Fully Compatible',
      badgeVariant: 'lime' as const,
      engine: 'Chromium Engine',
      description: 'Works seamlessly by enabling developer mode in Edge extension settings.',
      url: 'edge://extensions',
    },
    {
      name: 'Brave Browser',
      status: 'Fully Compatible',
      badgeVariant: 'lime' as const,
      engine: 'Chromium Engine',
      description: 'Runs alongside Brave Shields, adding dark pattern and bait-and-switch intelligence.',
      url: 'brave://extensions',
    },
    {
      name: 'Opera & Opera GX',
      status: 'Fully Compatible',
      badgeVariant: 'lime' as const,
      engine: 'Chromium Engine',
      description: 'Standard Chromium architecture; load unpacked works directly in developer mode.',
      url: 'opera://extensions',
    },
    {
      name: 'Arc & Vivaldi',
      status: 'Fully Compatible',
      badgeVariant: 'lime' as const,
      engine: 'Chromium Engine',
      description: 'Full compatibility with custom split views and floating panels.',
      url: 'vivaldi://extensions',
    },
    {
      name: 'Mozilla Firefox',
      status: 'Coming Soon',
      badgeVariant: 'neutral' as const,
      engine: 'Gecko Engine (MV2/MV3 Port)',
      description: 'Firefox WebExtensions build currently undergoing packaging.',
      url: 'about:debugging',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-3xl bg-[#0F100F] border border-[rgba(232,234,229,0.14)] shadow-2xl shadow-black/90 overflow-hidden my-6">
        {/* Top Glow Ornament */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-28 bg-[#DFFF72]/15 blur-3xl pointer-events-none -z-10" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[rgba(232,234,229,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DFFF72] to-[#A3E635] flex items-center justify-center text-[#080909] shadow-md shadow-[#DFFF72]/20">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-[#E8EAE5]">VERIFEYE Browser Extension</h3>
                <Badge variant="lime">v1.0.0 MV3</Badge>
              </div>
              <p className="text-xs text-[#A5AAA4]">Real-time website threat detection and deceptive pattern guard</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] flex items-center justify-center text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Download Callout Bar */}
        <div className="p-4 sm:p-5 bg-[#171817] border-b border-[rgba(232,234,229,0.08)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="w-8 h-8 rounded-lg bg-[#DFFF72]/15 text-[#DFFF72] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#E8EAE5]">
                Direct Extension Package Ready (.ZIP)
              </p>
              <p className="text-[11px] text-[#A5AAA4]">
                Manifest V3 package with background service worker, popup UI, and heuristic rules.
              </p>
            </div>
          </div>
          <Button
            variant="neon"
            size="md"
            className="w-full sm:w-auto px-5 py-2.5 font-bold shadow-lg shadow-[#DFFF72]/20 shrink-0"
            onClick={handleDownload}
          >
            <Download className="w-4 h-4 mr-2" />
            <span>Download Extension ZIP</span>
          </Button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-5 pt-3 border-b border-[rgba(232,234,229,0.08)] bg-[#111211]">
          <button
            onClick={() => setActiveTab('install')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'install'
                ? 'border-[#DFFF72] text-[#DFFF72] bg-[#1B1D1B]'
                : 'border-transparent text-[#A5AAA4] hover:text-[#E8EAE5]'
            }`}
          >
            Installation Steps
          </button>
          <button
            onClick={() => setActiveTab('browsers')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'browsers'
                ? 'border-[#DFFF72] text-[#DFFF72] bg-[#1B1D1B]'
                : 'border-transparent text-[#A5AAA4] hover:text-[#E8EAE5]'
            }`}
          >
            Supported Browsers
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'architecture'
                ? 'border-[#DFFF72] text-[#DFFF72] bg-[#1B1D1B]'
                : 'border-transparent text-[#A5AAA4] hover:text-[#E8EAE5]'
            }`}
          >
            How It Works
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 max-h-[60vh] overflow-y-auto space-y-6">
          {activeTab === 'install' && (
            <div className="space-y-6">
              {/* Stepper Pills */}
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {steps.map((s) => {
                  const Icon = s.icon;
                  const isActive = currentStep === s.step;
                  const isDone = currentStep > s.step;
                  return (
                    <button
                      key={s.step}
                      onClick={() => setCurrentStep(s.step)}
                      className={`p-2 rounded-xl text-center border transition-all flex flex-col items-center gap-1 ${
                        isActive
                          ? 'bg-[#1B1D1B] border-[#DFFF72] text-[#DFFF72] shadow-sm shadow-[#DFFF72]/20'
                          : isDone
                          ? 'bg-[#141514] border-[#6EE7B7]/40 text-[#6EE7B7]'
                          : 'bg-[#111211] border-[rgba(232,234,229,0.06)] text-[#777D77] hover:border-[rgba(232,234,229,0.15)]'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] font-bold">Step {s.step}</span>
                        {isDone && <Check className="w-3 h-3 text-[#6EE7B7]" />}
                      </div>
                      <Icon className="w-4 h-4 hidden sm:block" />
                    </button>
                  );
                })}
              </div>

              {/* Active Step Card */}
              {(() => {
                const s = steps[currentStep - 1];
                const Icon = s.icon;
                return (
                  <div className="p-5 rounded-2xl bg-[#141514] border border-[rgba(232,234,229,0.10)] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#DFFF72]/15 text-[#DFFF72] flex items-center justify-center font-bold text-sm">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#DFFF72]">
                            Step {s.step} of 5
                          </span>
                          <h4 className="text-base font-bold text-[#E8EAE5]">{s.title}</h4>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">{s.details}</div>

                    {/* Step Navigation Controls */}
                    <div className="flex items-center justify-between pt-4 border-t border-[rgba(232,234,229,0.08)]">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={currentStep === 1}
                        onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                        className="text-xs"
                      >
                        Back
                      </Button>
                      <div className="flex items-center gap-1.5">
                        {steps.map((dot) => (
                          <div
                            key={dot.step}
                            className={`w-2 h-2 rounded-full transition-all ${
                              dot.step === currentStep
                                ? 'bg-[#DFFF72] w-5'
                                : dot.step < currentStep
                                ? 'bg-[#6EE7B7]'
                                : 'bg-[#2A2C2A]'
                            }`}
                          />
                        ))}
                      </div>
                      {currentStep < steps.length ? (
                        <Button
                          size="sm"
                          variant="neon"
                          onClick={() => setCurrentStep((prev) => Math.min(steps.length, prev + 1))}
                          className="text-xs"
                        >
                          <span>Next Step</span>
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      ) : (
                        <Button size="sm" variant="neon" onClick={onClose} className="text-xs font-bold">
                          Done
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {activeTab === 'browsers' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-[#A5AAA4]">
                VERIFEYE is built on the modern{' '}
                <strong className="text-[#E8EAE5]">W3C WebExtensions Manifest V3 standard</strong>, making it natively
                compatible across all Chromium-powered browsers.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {browsers.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#141514] border border-[rgba(232,234,229,0.08)] hover:border-[#DFFF72]/30 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-[#E8EAE5] flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-[#DFFF72]" />
                        <span>{b.name}</span>
                      </h4>
                      <Badge variant={b.badgeVariant}>{b.status}</Badge>
                    </div>
                    <p className="text-[11px] text-[#A5AAA4] leading-relaxed">{b.description}</p>
                    <div className="pt-1 flex items-center justify-between text-[10px] text-[#777D77] border-t border-[rgba(232,234,229,0.06)]">
                      <span>Engine: {b.engine}</span>
                      <code className="text-[#A5AAA4]">{b.url}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#141514] border border-[#DFFF72]/20 space-y-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#DFFF72]" />
                  <h4 className="text-sm font-bold text-[#E8EAE5]">How the Extension Works Under the Hood</h4>
                </div>
                <p className="text-xs text-[#A5AAA4] leading-relaxed">
                  The extension operates on a dual-layer architecture combining high-speed client-side DOM heuristics with
                  cloud-based threat intelligence, ensuring 100% non-invasive security checks with zero performance drag.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-[#141514] border border-[rgba(232,234,229,0.08)] space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#DFFF72]/15 text-[#DFFF72] flex items-center justify-center font-bold">
                    1
                  </div>
                  <h5 className="text-xs font-bold text-[#E8EAE5]">Passive DOM Heuristics</h5>
                  <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                    Content script inspects the rendered DOM for fake urgency timers, confirm-shaming banners, hidden opt-out
                    checkboxes, and pre-ticked subscriptions.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#141514] border border-[rgba(232,234,229,0.08)] space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#6EE7B7]/15 text-[#6EE7B7] flex items-center justify-center font-bold">
                    2
                  </div>
                  <h5 className="text-xs font-bold text-[#E8EAE5]">Background Threat Feeds</h5>
                  <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                    Background service worker evaluates destination hostnames against Google Safe Browsing, AlienVault OTX, and
                    URLhaus hash databases.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#141514] border border-[rgba(232,234,229,0.08)] space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-[#FACC15]/15 text-[#FACC15] flex items-center justify-center font-bold">
                    3
                  </div>
                  <h5 className="text-xs font-bold text-[#E8EAE5]">Zero-Password Auth</h5>
                  <p className="text-[11px] text-[#A5AAA4] leading-relaxed">
                    Pairs with your web account via encrypted one-time claim tokens. Your master password is never stored or
                    accessible by the browser extension.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080909] border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs text-[#A5AAA4]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#6EE7B7]" />
                  <span>Privacy-First: Never logs personal passwords, keystrokes, or private session cookies.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-[#111211] border-t border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
          <span className="text-[#777D77] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#6EE7B7]" />
            <span>Open Source & Verifiable Bundle</span>
          </span>
          <Button variant="neon" size="sm" onClick={handleDownload} className="font-semibold text-xs px-4">
            <Download className="w-3.5 h-3.5 mr-1.5" />
            <span>Download ZIP (92 KB)</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
