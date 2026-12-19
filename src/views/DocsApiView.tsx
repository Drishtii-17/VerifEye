import React, { useState } from 'react';
import {
  Code,
  Terminal,
  FileCode,
  Copy,
  Check,
  Shield,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const DocsApiView: React.FC = () => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const codeSnippets = [
    {
      title: 'Initiate a Website Security Scan (cURL)',
      lang: 'bash',
      code: `curl -X POST https://api.verifeye.security/api/v1/scans \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example-portal.com/login",
    "scanProfile": "standard"
  }'`,
    },
    {
      title: 'Fetch Scan Result & Explainable Evidence (Node.js)',
      lang: 'javascript',
      code: `const response = await fetch('https://api.verifeye.security/api/v1/scans/4524696b-c94b-4722-9ad2-ee4dac517dfa', {
  headers: {
    'Authorization': 'Bearer ' + process.env.VERIFEYE_API_TOKEN
  }
});

const scan = await response.json();
console.log('Risk Score:', scan.overallRiskScore, 'Category:', scan.riskLabel);
console.log('Findings:', scan.findings.map(f => f.title));`,
    },
    {
      title: 'Download Formula-Safe CSV Export',
      lang: 'bash',
      code: `curl -X GET "https://api.verifeye.security/api/v1/reports/4524696b-c94b-4722-9ad2-ee4dac517dfa/export/csv" \\
  -H "Authorization: Bearer YOUR_API_TOKEN" \\
  -o verifeye-scan-report.csv`,
    },
  ];

  const endpoints = [
    { method: 'POST', path: '/api/v1/auth/register', desc: 'Register a new account and receive verification OTP' },
    { method: 'POST', path: '/api/v1/auth/login', desc: 'Authenticate via email & password for access tokens' },
    { method: 'GET', path: '/api/v1/account/entitlements', desc: 'Retrieve active plan entitlements and current credit balance' },
    { method: 'POST', path: '/api/v1/scans', desc: 'Initiate asynchronous or synchronous website risk scan' },
    { method: 'GET', path: '/api/v1/scans/:id', desc: 'Fetch completed scan record, confidence metrics, and evidence' },
    { method: 'GET', path: '/api/v1/reports/:id/export/:format', desc: 'Export scan dossier in json, csv, html, or xlsx' },
    { method: 'GET', path: '/api/v1/monitoring/targets', desc: 'List continuous monitoring targets with diffs and alerts' },
  ];

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="lime" className="mb-3">
          Developer Documentation & REST API
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#E8EAE5] mb-4">
          Integrate VERIFEYE Security Intelligence
        </h1>
        <p className="text-base text-[#A5AAA4] leading-relaxed">
          Embed automated website security, phishing reputation screening, and dark pattern audits into your CI/CD pipelines, workflows, and threat triage engines.
        </p>
      </div>

      {/* API Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <Terminal className="w-8 h-8 text-[#DFFF72] mb-3" />
          <h3 className="text-base font-bold text-[#E8EAE5] mb-1">Standardized REST API</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            All endpoints adhere to REST conventions, JSON request/response structures, and RFC 7807 error problem detail objects.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <Shield className="w-8 h-8 text-[#DFFF72] mb-3" />
          <h3 className="text-base font-bold text-[#E8EAE5] mb-1">Anti-SSRF & Rate Limiting</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            Strict network controls block private IP scans, cloud metadata targets, and prevent abuse with tiered sliding window rate limits.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs">
          <Layers className="w-8 h-8 text-[#DFFF72] mb-3" />
          <h3 className="text-base font-bold text-[#E8EAE5] mb-1">Four Export Formats</h3>
          <p className="text-xs text-[#A5AAA4] leading-relaxed">
            Extract raw structured JSON, sanitized CSV with formula neutralization, self-contained HTML dossiers, and multi-sheet XLSX workbooks.
          </p>
        </div>
      </div>

      {/* Code Snippets */}
      <div className="space-y-6 mb-16">
        <h3 className="text-xl font-bold text-[#E8EAE5]">
          Quick Start Examples
        </h3>
        {codeSnippets.map((snip, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-[rgba(232,234,229,0.10)] bg-[#111211] text-[#E8EAE5] overflow-hidden shadow-md"
          >
            <div className="px-5 py-3 border-b border-[rgba(232,234,229,0.10)] flex items-center justify-between bg-[#1B1D1B]">
              <span className="text-xs font-bold text-[#E8EAE5] font-mono flex items-center gap-2">
                <Code className="w-4 h-4 text-[#DFFF72]" />
                {snip.title}
              </span>
              <button
                onClick={() => copyCode(snip.code, idx)}
                className="flex items-center gap-1.5 text-xs text-[#A5AAA4] hover:text-[#E8EAE5] transition-colors px-2.5 py-1 rounded-lg bg-[#252725] border border-[rgba(232,234,229,0.10)]"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                    <span className="text-[#6EE7B7]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-5 text-xs overflow-x-auto text-[#DFFF72] font-mono leading-relaxed bg-[#080909]">
              <code>{snip.code}</code>
            </pre>
          </div>
        ))}
      </div>

      {/* Core Endpoints Table */}
      <div className="p-6 rounded-2xl bg-[#1B1D1B] border border-[rgba(232,234,229,0.10)] shadow-xs mb-16">
        <h3 className="text-lg font-bold text-[#E8EAE5] mb-4">
          Core API Endpoints
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[rgba(232,234,229,0.10)] text-[#777D77] font-semibold uppercase">
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Path</th>
                <th className="py-2.5 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(232,234,229,0.06)]">
              {endpoints.map((ep, i) => (
                <tr key={i} className="hover:bg-[rgba(232,234,229,0.03)]">
                  <td className="py-2.5 px-3 font-mono font-bold">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        ep.method === 'GET'
                          ? 'bg-[rgba(96,165,250,0.15)] text-[#60A5FA] border border-[rgba(96,165,250,0.30)]'
                          : 'bg-[rgba(223,255,114,0.10)] text-[#DFFF72] border border-[rgba(223,255,114,0.28)]'
                      }`}
                    >
                      {ep.method}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#E8EAE5]">
                    {ep.path}
                  </td>
                  <td className="py-2.5 px-3 text-[#A5AAA4]">
                    {ep.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
