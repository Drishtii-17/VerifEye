import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Activity,
  Lock,
  Cpu,
  Globe,
  Radio,
  Eye,
  CheckCircle2,
  Sparkles,
  Zap,
} from 'lucide-react';

export const AnimatedHeroVisual: React.FC<{ onScanTarget?: (url: string) => void }> = ({ onScanTarget }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [activeTab, setActiveTab] = useState<'radar' | 'headers' | 'threats'>('radar');

  // Mouse tilt tracking with smooth easing & rAF throttle
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(() => {
      const rotX = -(y / (rect.height / 2)) * 6;
      const rotY = (x / (rect.width / 2)) * 6;
      setRotate({ x: rotX, y: rotY });
    });
  };

  const handleMouseLeave = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setRotate({ x: 0, y: 0 });
    setIsHovered(false);
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-4xl mx-auto my-8 select-none perspective-[1200px]"
    >
      {/* Ambient Neon-Lime Glow Behind Visual */}
      <div className="absolute -inset-4 bg-gradient-to-r from-[#DFFF72]/15 via-transparent to-[#DFFF72]/10 rounded-3xl blur-2xl pointer-events-none -z-10" />

      {/* Main 3D Card Surface */}
      <div
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transition: isHovered ? 'transform 120ms cubic-bezier(0.2, 0, 0, 1)' : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: isHovered ? 'transform' : 'auto',
        }}
        className="glass-panel relative overflow-hidden p-6 sm:p-8 bg-[#1B1D1B]/80 border border-[rgba(232,234,229,0.12)] shadow-2xl shadow-black/60 rounded-3xl"
      >
        {/* Subtle Cyber Grid Texture */}
        <div className="cyber-grid absolute inset-0 opacity-40 pointer-events-none" />

        {/* Vertical Laser Scanline */}
        <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-[#DFFF72]/0 via-[#DFFF72]/10 to-[#DFFF72]/0 pointer-events-none animate-scanline -z-0" />

        {/* Top Control Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[rgba(232,234,229,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DFFF72]/15 border border-[#DFFF72]/30 flex items-center justify-center text-[#DFFF72] shadow-sm shadow-[#DFFF72]/20">
              <ShieldCheck className="w-5 h-5 animate-pulse-subtle" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-[#E8EAE5] tracking-tight">
                  VERIFEYE THREAT PULSAR
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#DFFF72]/15 text-[#DFFF72] text-[10px] font-semibold border border-[#DFFF72]/30 uppercase tracking-wider">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-[#A5AAA4]">
                Multi-Vector Passive Heuristics & Threat Corroboration
              </p>
            </div>
          </div>

          {/* Interactive Navigation Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#111211] border border-[rgba(232,234,229,0.08)] text-xs">
            <button
              onClick={() => setActiveTab('radar')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                activeTab === 'radar'
                  ? 'bg-[#DFFF72] text-[#080909] shadow-sm shadow-[#DFFF72]/20'
                  : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
              }`}
            >
              Radar Sweep
            </button>
            <button
              onClick={() => setActiveTab('headers')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                activeTab === 'headers'
                  ? 'bg-[#DFFF72] text-[#080909] shadow-sm shadow-[#DFFF72]/20'
                  : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
              }`}
            >
              SSL & Headers
            </button>
            <button
              onClick={() => setActiveTab('threats')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                activeTab === 'threats'
                  ? 'bg-[#DFFF72] text-[#080909] shadow-sm shadow-[#DFFF72]/20'
                  : 'text-[#A5AAA4] hover:text-[#E8EAE5]'
              }`}
            >
              Feeds (OTX/GSB)
            </button>
          </div>
        </div>

        {/* Central Display: Radar & Telemetry Split */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
          {/* Radar Sweep Dial (Col 5) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-[rgba(232,234,229,0.12)] bg-[#111211]/90 flex items-center justify-center shadow-inner overflow-hidden">
              {/* Concentric Radar Rings */}
              <div className="absolute inset-4 rounded-full border border-[rgba(232,234,229,0.08)]" />
              <div className="absolute inset-12 rounded-full border border-[rgba(232,234,229,0.06)]" />
              <div className="absolute inset-20 rounded-full border border-[#DFFF72]/20" />

              {/* Crosshair Grids */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-[rgba(232,234,229,0.08)]" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-[rgba(232,234,229,0.08)]" />

              {/* Rotating Radar Sweep Line */}
              <div className="absolute inset-0 animate-radar-sweep pointer-events-none origin-center">
                <div className="w-1/2 h-1/2 bg-gradient-to-br from-[#DFFF72]/30 via-[#DFFF72]/5 to-transparent rounded-tl-full origin-bottom-right" />
              </div>

              {/* Center Pulsing Sensor Hub */}
              <div className="relative z-10 w-12 h-12 rounded-full bg-[#1B1D1B] border border-[#DFFF72]/40 flex items-center justify-center text-[#DFFF72] shadow-lg shadow-[#DFFF72]/25">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>

              {/* Illustrative Detection Pins */}
              <div className="absolute top-10 right-14 w-2 h-2 rounded-full bg-[#6EE7B7] shadow-[0_0_8px_#6EE7B7]" title="SSL Clean" />
              <div className="absolute bottom-12 left-12 w-2 h-2 rounded-full bg-[#DFFF72] shadow-[0_0_8px_#DFFF72]" title="IDN Clean" />
              <div className="absolute top-20 left-16 w-1.5 h-1.5 rounded-full bg-[#60A5FA] shadow-[0_0_6px_#60A5FA]" title="Passive Posture" />
            </div>

            <div className="mt-3 text-center">
              <span className="text-[11px] font-mono font-bold text-[#DFFF72] tracking-wider uppercase">
                Continuous Heuristic Scan • 0ms Latency
              </span>
            </div>
          </div>

          {/* Telemetry Chips & Scoring Overview (Col 7) */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Live Verdict Banner */}
            <div className="p-3.5 rounded-2xl bg-[#252725]/80 border border-[#DFFF72]/25 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A5AAA4]">Authoritative Score</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#E8EAE5] tabular-nums">8</span>
                  <span className="text-xs text-[#777D77]">/ 100 Risk</span>
                </div>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-lg bg-[#6EE7B7]/15 text-[#6EE7B7] border border-[#6EE7B7]/30 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>No Known Threats</span>
                </span>
                <p className="text-[10px] text-[#A5AAA4] mt-1 font-mono">Confidence: 94%</p>
              </div>
            </div>

            {/* Dynamic Telemetry Checklist depending on Active Tab */}
            <div key={activeTab} className="space-y-2 animate-fade-in">
              {activeTab === 'radar' && (
                <>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-[#DFFF72]" />
                      Zero-Day Form Phishing Heuristics
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">0 Violations</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[#DFFF72]" />
                      Punycode / IDN Homoglyph Spoofing
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">Canonical Match</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Radio className="w-3.5 h-3.5 text-[#DFFF72]" />
                      Bait-and-Switch Destination Unwind
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">Zero Hops</span>
                  </div>
                </>
              )}

              {activeTab === 'headers' && (
                <>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      TLS 1.3 / Strict-Transport-Security (HSTS)
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">Enforced</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-[#FACC15]" />
                      Content-Security-Policy (CSP)
                    </span>
                    <span className="font-mono font-bold text-[#FACC15]">Advisory Only</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      X-Frame-Options / Clickjacking Defense
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">SAMEORIGIN</span>
                  </div>
                </>
              )}

              {activeTab === 'threats' && (
                <>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-[#60A5FA]" />
                      Google Safe Browsing v4 (GSB)
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">No Match (Clean)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 text-[#60A5FA]" />
                      AlienVault OTX (Threat Pulses)
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">0 Active Pulses</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#111211]/70 border border-[rgba(232,234,229,0.08)] flex items-center justify-between text-xs">
                    <span className="text-[#A5AAA4] flex items-center gap-2">
                      <Radio className="w-3.5 h-3.5 text-[#60A5FA]" />
                      URLhaus (abuse.ch Live Feed)
                    </span>
                    <span className="font-mono font-bold text-[#6EE7B7]">Unlisted</span>
                  </div>
                </>
              )}
            </div>

            {/* Bottom Quick Test Targets */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold text-[#777D77] uppercase tracking-wider">
                Simulate:
              </span>
              <button
                type="button"
                onClick={() => onScanTarget?.('https://example-test-safe.com')}
                className="px-2.5 py-1 rounded-lg bg-[#111211] border border-[rgba(232,234,229,0.12)] text-[11px] font-semibold text-[#A5AAA4] hover:text-[#DFFF72] hover:border-[#DFFF72]/40 transition-colors"
              >
                Safe Target (8/100)
              </button>
              <button
                type="button"
                onClick={() => onScanTarget?.('https://testsafebrowsing.appspot.com/s/phishing.html')}
                className="px-2.5 py-1 rounded-lg bg-[#111211] border border-rose-500/30 text-[11px] font-semibold text-rose-400 hover:border-rose-500 transition-colors"
              >
                Phishing Threat (88/100)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
