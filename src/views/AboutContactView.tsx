import React, { useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Send,
  Lock,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface AboutContactViewProps {
  initialTab?: 'about' | 'contact';
}

export const AboutContactView: React.FC<AboutContactViewProps> = ({ initialTab = 'about' }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* About Section */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="lime" className="mb-3">
          About & Trust
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E8EAE5] mb-4">
          Defending Web Transparency
        </h1>
        <p className="text-base text-[#A5AAA4] leading-relaxed">
          VERIFEYE was built to empower consumers, security analysts, and commerce brands with evidence-based intelligence about the websites they visit and interact with every day.
        </p>
      </div>

      {/* Core Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#E8EAE5] mb-2">Passive Observation Only</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            We never launch intrusive penetration testing, brute-force attacks, or credential stuffing. All telemetry is gathered via non-invasive DOM examination and standard HTTP inspection.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center mb-4">
            <FileCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#E8EAE5] mb-2">Explainable Risk Scores</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            No black-box mystery numbers. Every score point is tied directly to an identified detection rule, confidence multiplier, and granular evidence snippet.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-[rgba(223,255,114,0.10)] border border-[rgba(223,255,114,0.28)] text-[#DFFF72] flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#E8EAE5] mb-2">Zero Keystroke Privacy</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            Our browser extension operates in an isolated sandbox. It examines document tags, timer classes, and forms without ever capturing keystrokes or reading submitted credentials.
          </p>
        </div>
      </div>

      {/* Contact & Vulnerability Disclosure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Contact Form */}
        <div className="p-8 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <h2 className="text-xl font-bold text-[#E8EAE5] mb-2 flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#DFFF72]" />
            Contact & Support
          </h2>
          <p className="text-xs text-[#A5AAA4] mb-6">
            Have questions, feedback, or enterprise inquiries? Send us a message and our security operations team will respond promptly.
          </p>

          {submitted ? (
            <div className="p-6 rounded-xl bg-[rgba(110,231,183,0.12)] border border-[rgba(110,231,183,0.30)] text-center animate-fade-in">
              <CheckCircle2 className="w-8 h-8 text-[#6EE7B7] mx-auto mb-2" />
              <h4 className="text-sm font-bold text-[#6EE7B7]">Message Received</h4>
              <p className="text-xs text-[#A5AAA4] mt-1">
                Thank you for reaching out. We have received your inquiry and will follow up at {email} within 24 business hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-lg text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-none focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                  className="w-full px-3.5 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-lg text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-none focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Topic
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-lg text-xs text-[#E8EAE5] focus:outline-none focus:border-[#DFFF72]"
                >
                  <option>General Inquiry</option>
                  <option>False Positive / Detection Review</option>
                  <option>Enterprise Volume Licensing</option>
                  <option>Security Vulnerability Disclosure</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#A5AAA4] mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist your security workflows?"
                  className="w-full px-3.5 py-2 bg-[#111211] border border-[rgba(232,234,229,0.14)] rounded-lg text-xs text-[#E8EAE5] placeholder-[#777D77] focus:outline-none focus:border-[#DFFF72] focus:ring-1 focus:ring-[#DFFF72] resize-none"
                />
              </div>

              <Button type="submit" className="w-full">
                <Send className="w-3.5 h-3.5 mr-1" />
                Submit Inquiry
              </Button>
            </form>
          )}
        </div>

        {/* Vulnerability Disclosure Policy */}
        <div className="space-y-6">
          <div className="p-8 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
            <h3 className="text-base font-bold text-[#E8EAE5] mb-2 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#DFFF72]" />
              Responsible Vulnerability Disclosure
            </h3>
            <p className="text-xs text-[#A5AAA4] leading-relaxed mb-4">
              We take the security of our platform, API, and browser extensions seriously. If you believe you have discovered a vulnerability, please disclose it responsibly.
            </p>
            <ul className="space-y-2 text-xs text-[#A5AAA4]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>Submit vulnerability reports to <code className="text-[#DFFF72] font-mono">security@verifeye.security</code></span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>Provide a reproduction script or proof of concept</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                <span>We commit to acknowledging all submissions within 48 business hours</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-[#111211] border border-[rgba(232,234,229,0.10)]">
            <h4 className="text-xs font-bold text-[#E8EAE5] mb-1">
              Data Privacy & Retention
            </h4>
            <p className="text-xs text-[#A5AAA4] leading-relaxed">
              Scans submitted to VERIFEYE are linked to your authenticated workspace. We never resell your submitted scan URLs to advertising brokers or data brokers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
