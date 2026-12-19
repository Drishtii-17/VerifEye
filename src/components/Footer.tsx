import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

interface FooterProps {
  navigateTo: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigateTo }) => {
  return (
    <footer className="border-t border-[rgba(232,234,229,0.08)] bg-[#111211]/90 backdrop-blur-md text-[#E8EAE5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
          {/* Brand info */}
          <div className="col-span-2">
            <div className="flex items-center gap-2.5 mb-3 cursor-pointer" onClick={() => navigateTo('home')}>
              <div className="w-8 h-8 rounded-lg bg-[#DFFF72] text-[#080909] flex items-center justify-center font-black shadow-sm">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-[#E8EAE5]">VERIFEYE</span>
            </div>
            <p className="text-xs text-[#A5AAA4] max-w-sm mb-4 leading-relaxed">
              Enterprise website security, phishing intelligence, deceptive dark pattern detection, and browser transparency.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] text-[11px] font-medium text-[#A5AAA4]">
              <Lock className="w-3.5 h-3.5 text-[#6EE7B7]" />
              <span>100% Non-Invasive Passive Heuristics</span>
            </div>
          </div>

          {/* Solutions */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8EAE5] mb-3">Product</h4>
            <ul className="space-y-2 text-xs text-[#A5AAA4]">
              <li>
                <button onClick={() => navigateTo('features')} className="hover:text-[#DFFF72] transition-colors">
                  All Features
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('how_it_works')} className="hover:text-[#DFFF72] transition-colors">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('features')} className="hover:text-[#DFFF72] transition-colors">
                  Phishing Defense
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('features')} className="hover:text-[#DFFF72] transition-colors">
                  Dark Patterns
                </button>
              </li>
            </ul>
          </div>

          {/* Developers & Docs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8EAE5] mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-[#A5AAA4]">
              <li>
                <button onClick={() => navigateTo('pricing')} className="hover:text-[#DFFF72] transition-colors">
                  Plans & Pricing
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('docs')} className="hover:text-[#DFFF72] transition-colors">
                  API & Documentation
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('home')} className="hover:text-[#DFFF72] transition-colors">
                  Chrome MV3 Extension
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-[#DFFF72] transition-colors">
                  Security Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Trust & Company */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#E8EAE5] mb-3">Company</h4>
            <ul className="space-y-2 text-xs text-[#A5AAA4]">
              <li>
                <button onClick={() => navigateTo('about')} className="hover:text-[#DFFF72] transition-colors">
                  About VERIFEYE
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('contact')} className="hover:text-[#DFFF72] transition-colors">
                  Contact & Support
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('contact')} className="hover:text-[#DFFF72] transition-colors">
                  Vulnerability Disclosure
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 border-t border-[rgba(232,234,229,0.08)] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#777D77]">
          <p>
            &copy; {new Date().getFullYear()} VERIFEYE Security Technologies Inc. All rights reserved.
          </p>
          <p className="text-[11px] max-w-xl text-center md:text-right">
            Notice: VERIFEYE operates strictly as an automated passive security and reputation assessment scanner. We do not engage in unauthorized penetration testing, vulnerability exploitation, or password harvesting.
          </p>
        </div>
      </div>
    </footer>
  );
};
