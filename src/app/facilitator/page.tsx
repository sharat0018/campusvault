'use client';

import React, { useEffect, useState } from 'react';
import PortalShell from '@/components/PortalShell';
import {
  Sliders,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Code2,
  Check,
  AlertTriangle,
  Play,
  FileText,
  FileCode,
  ArrowRight,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { LabModeStatus } from '@/lib/types';

export default function FacilitatorPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [modeStatus, setModeStatus] = useState<LabModeStatus | null>(null);
  const [selectedMode, setSelectedMode] = useState<'VULNERABLE' | 'SECURE'>('SECURE');
  const [facilitatorKey, setFacilitatorKey] = useState('CampusVaultFacilitator2026!');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Challenge 1 state
  const [ch1Requester, setCh1Requester] = useState<'1001' | '1002'>('1001');
  const [ch1TargetId, setCh1TargetId] = useState('1002');
  const [ch1Result, setCh1Result] = useState<any>(null);
  const [ch1Running, setCh1Running] = useState(false);

  // Challenge 2 state
  const [ch2Requester, setCh2Requester] = useState<'1001' | '1002'>('1001');
  const [ch2TargetDocId, setCh2TargetDocId] = useState('2002');
  const [ch2Result, setCh2Result] = useState<any>(null);
  const [ch2Running, setCh2Running] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const meRes = await fetch('/api/auth/me');
      if (meRes.ok) {
        const meData = await meRes.json();
        setCurrentUser(meData.user);
      }

      const statusRes = await fetch('/api/facilitator/mode');
      if (statusRes.ok) {
        const statusData: LabModeStatus = await statusRes.json();
        setModeStatus(statusData);
        setSelectedMode(statusData.mode);
      }
    } catch {
      // ignore
    }
  };

  const handleModeChange = async (newMode: 'VULNERABLE' | 'SECURE') => {
    setIsUpdating(true);
    setActionMessage(null);
    setActionError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (currentUser?.role !== 'facilitator' && facilitatorKey) {
        headers['x-facilitator-key'] = facilitatorKey.trim();
      }

      const res = await fetch('/api/facilitator/mode', {
        method: 'POST',
        headers,
        body: JSON.stringify({ mode: newMode }),
      });

      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update lab mode.');
      } else {
        setSelectedMode(data.mode);
        setActionMessage(data.message || `Mode successfully switched to ${data.mode}.`);
        await loadStatus();
      }
    } catch {
      setActionError('Network error while updating lab mode.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResetLab = async () => {
    setIsUpdating(true);
    setActionMessage(null);
    setActionError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (currentUser?.role !== 'facilitator' && facilitatorKey) {
        headers['x-facilitator-key'] = facilitatorKey.trim();
      }

      const res = await fetch('/api/facilitator/reset', {
        method: 'POST',
        headers,
      });

      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to reset lab mode.');
      } else {
        setSelectedMode('SECURE');
        setActionMessage('Lab mode reset to default SECURE state.');
        await loadStatus();
      }
    } catch {
      setActionError('Network error during lab reset.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Run Challenge 1 in facilitator bench
  const runChallenge1 = async () => {
    setCh1Running(true);
    try {
      const res = await fetch(`/api/records/${ch1TargetId}`);
      const data = await res.json();
      setCh1Result({
        status: res.status,
        statusText: res.statusText,
        body: data,
        labMode: res.headers.get('x-lab-mode'),
      });
    } catch {
      setCh1Result({ status: 500, statusText: 'Network Failure' });
    } finally {
      setCh1Running(false);
    }
  };

  // Run Challenge 2 in facilitator bench
  const runChallenge2 = async () => {
    setCh2Running(true);
    try {
      const res = await fetch(`/api/files/${ch2TargetDocId}/download`);
      if (res.ok) {
        const blob = await res.blob();
        setCh2Result({
          status: res.status,
          statusText: '200 OK (File Stream)',
          contentType: res.headers.get('content-type'),
          filename: res.headers.get('content-disposition'),
          size: `${blob.size} bytes`,
          labMode: res.headers.get('x-lab-mode'),
        });
      } else {
        const data = await res.json();
        setCh2Result({
          status: res.status,
          statusText: `${res.status} ${res.statusText}`,
          body: data,
          labMode: res.headers.get('x-lab-mode'),
        });
      }
    } catch {
      setCh2Result({ status: 500, statusText: 'Network Failure' });
    } finally {
      setCh2Running(false);
    }
  };

  const isFacilitatorUser = currentUser?.role === 'facilitator';

  return (
    <PortalShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Facilitator Control Room &amp; Security Lab
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">
                Instructor Console
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Authorized facilitator cockpit for toggling lab security modes, running automated demonstrations, and reviewing code remediation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetLab}
              disabled={isUpdating}
              className="px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset to Default (Secure)</span>
            </button>
          </div>
        </div>

        {/* Status Alerts */}
        {actionMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}
        {actionError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Section 1: Mode Switcher & Safety Gate Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Server Security Mode Configuration</h2>
              <p className="text-xs text-slate-500">
                Controls server-side object ownership verification on <code className="font-mono text-slate-700">/api/records/[id]</code> and <code className="font-mono text-slate-700">/api/files/[id]/download</code>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Deployment Gate:</span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  modeStatus?.safetyGateActive
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                }`}
              >
                {modeStatus?.safetyGateActive ? 'Production Safety Gate Active' : 'Lab Mode Permitted'}
              </span>
            </div>
          </div>

          {/* Mode Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Secure Mode Card */}
            <div
              onClick={() => handleModeChange('SECURE')}
              className={`p-5 rounded-xl border-2 transition-all cursor-pointer relative ${
                selectedMode === 'SECURE'
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedMode === 'SECURE' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">SECURE MODE (ENFORCED)</h3>
                    <p className="text-xs text-slate-500">Recommended Production Baseline</p>
                  </div>
                </div>
                {selectedMode === 'SECURE' && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded">
                    Active
                  </span>
                )}
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                <li>Validates authenticated session <code className="font-mono text-slate-800">studentId</code> against target resource owner</li>
                <li>Rejects unauthorized access with a consistent <strong className="text-slate-800">403 Forbidden</strong></li>
                <li>Zero exposure of unauthorized student records or confidential notices</li>
              </ul>
            </div>

            {/* Vulnerable Mode Card */}
            <div
              onClick={() => handleModeChange('VULNERABLE')}
              className={`p-5 rounded-xl border-2 transition-all cursor-pointer relative ${
                selectedMode === 'VULNERABLE'
                  ? 'border-amber-600 bg-amber-50/50 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedMode === 'VULNERABLE' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">VULNERABLE LAB MODE</h3>
                    <p className="text-xs text-slate-500">Deliberate Missing Ownership Check</p>
                  </div>
                </div>
                {selectedMode === 'VULNERABLE' && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-600 text-white px-2 py-0.5 rounded">
                    Active
                  </span>
                )}
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                <li>User must still be authenticated (AuthN passes)</li>
                <li>Deliberately omits server-side ownership verification check (AuthZ failure)</li>
                <li>Demonstrates Endpoint IDOR (#1001 &rarr; #1002) and File IDOR (#2001 &rarr; #2002)</li>
              </ul>
            </div>
          </div>

          {/* Facilitator Auth Passphrase if not logged in as facilitator */}
          {!isFacilitatorUser && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <KeyRound className="w-4 h-4 text-purple-600" />
                <span>
                  Currently logged in as student (<strong>{currentUser?.name}</strong>). Facilitator Secret Key authorized:
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={facilitatorKey}
                  onChange={(e) => setFacilitatorKey(e.target.value)}
                  placeholder="Facilitator Secret Key"
                  className="bg-white border border-slate-300 rounded px-2.5 py-1 font-mono text-xs text-slate-800"
                />
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Seeded Demo Account Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h2 className="font-bold text-slate-900 text-base">Seeded Lab Personas &amp; Target Assets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Alice */}
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-900 text-sm">Persona A: Alice Montgomery</span>
                <span className="px-2 py-0.5 rounded bg-blue-200 text-blue-900 font-bold font-mono">
                  ID: 1001
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600 space-y-0.5">
                <p>Email: alice@campusvault.test</p>
                <p>Password: AliceDemo!2026</p>
                <p>Own Academic Record ID: 1001</p>
                <p>Own Document ID: 2001 (Official Enrollment Cert)</p>
                <p className="text-emerald-700 font-semibold mt-1">Status: High Honors (GPA: 3.89)</p>
              </div>
            </div>

            {/* Bob */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900 text-sm">Persona B: Robert &quot;Bob&quot; Sterling</span>
                <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold font-mono">
                  ID: 1002
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600 space-y-0.5">
                <p>Email: bob@campusvault.test</p>
                <p>Password: BobDemo!2026</p>
                <p>Own Academic Record ID: 1002</p>
                <p>Own Document ID: 2002 (Confidential Probation Notice)</p>
                <p className="text-rose-700 font-semibold mt-1">Status: Academic Probation (GPA: 2.14)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Interactive Challenge Bench */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Challenge A: Endpoint IDOR */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 text-white space-y-4 shadow-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-400" />
                <h3 className="font-bold text-sm text-white">Challenge A: Endpoint IDOR (/api/records/[id])</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-900/60 text-blue-300">
                JSON REST API
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Authenticate as Alice (ID 1001). Request record 1002 directly to verify object-level authorization behavior.
            </p>

            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Record ID</label>
                  <input
                    type="text"
                    value={ch1TargetId}
                    onChange={(e) => setCh1TargetId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={runChallenge1}
                    disabled={ch1Running}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Test Endpoint</span>
                  </button>
                </div>
              </div>

              {ch1Result && (
                <div className="bg-slate-950 p-3 rounded border border-slate-800 font-mono text-[11px] max-h-48 overflow-y-auto">
                  <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                    <span className="text-slate-400">Response Code:</span>
                    <span
                      className={`font-bold ${
                        ch1Result.status === 200 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {ch1Result.status} {ch1Result.statusText}
                    </span>
                  </div>
                  <pre className="text-slate-300 leading-tight">
                    {JSON.stringify(ch1Result.body, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Expected in Vulnerable:</span> 200 OK returning Bob&apos;s record &bull;{' '}
              <span className="font-semibold text-slate-200">Expected in Secure:</span> 403 Forbidden with object mismatch error.
            </div>
          </div>

          {/* Challenge B: File IDOR */}
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 text-white space-y-4 shadow-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm text-white">Challenge B: File IDOR (/api/files/[id]/download)</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-300">
                Binary PDF Stream
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Files are stored outside static public storage. Authenticate as Alice and request document 2002 to test binary authorization.
            </p>

            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Target Document ID</label>
                  <input
                    type="text"
                    value={ch2TargetDocId}
                    onChange={(e) => setCh2TargetDocId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={runChallenge2}
                    disabled={ch2Running}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Test File Download</span>
                  </button>
                </div>
              </div>

              {ch2Result && (
                <div className="bg-slate-950 p-3 rounded border border-slate-800 font-mono text-[11px] max-h-48 overflow-y-auto">
                  <div className="flex items-center justify-between pb-1 mb-1 border-b border-slate-800">
                    <span className="text-slate-400">Response Code:</span>
                    <span
                      className={`font-bold ${
                        ch2Result.status === 200 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {ch2Result.status} {ch2Result.statusText}
                    </span>
                  </div>
                  <pre className="text-slate-300 leading-tight">
                    {JSON.stringify(ch2Result, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-200">Expected in Vulnerable:</span> 200 OK downloading Bob&apos;s confidential probation notice &bull;{' '}
              <span className="font-semibold text-slate-200">Expected in Secure:</span> 403 Forbidden.
            </div>
          </div>
        </div>

        {/* Section 4: Vulnerability Code Comparison (Vulnerable vs Remediated) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Code2 className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-base">
              Root Cause &amp; Code Remediation (BOLA / IDOR)
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Vulnerable Code */}
            <div className="p-4 rounded-xl border border-rose-300 bg-rose-50/40 text-xs">
              <div className="flex items-center gap-2 text-rose-800 font-bold mb-2">
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Vulnerable Implementation (Lab Mode)</span>
              </div>
              <p className="text-slate-600 mb-2 leading-relaxed">
                Checks authentication, but trusts user input directly without verifying object ownership.
              </p>
              <pre className="p-3 rounded-lg bg-slate-900 text-rose-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
{`// ❌ VULNERABLE: Only authenticates session,
// missing object-level authorization check
const session = getSession(req);
if (!session) return 401;

const record = getRecordById(params.id);
// BUG: Never checks if session.studentId === record.studentId!
return NextResponse.json(record);`}
              </pre>
            </div>

            {/* Remediated Code */}
            <div className="p-4 rounded-xl border border-emerald-300 bg-emerald-50/40 text-xs">
              <div className="flex items-center gap-2 text-emerald-800 font-bold mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Secure Remediated Implementation</span>
              </div>
              <p className="text-slate-600 mb-2 leading-relaxed">
                Enforces that authenticated identity matches resource owner on every request.
              </p>
              <pre className="p-3 rounded-lg bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
{`// ✅ SECURE: Authenticates identity AND enforces
// strict object-level ownership check on server
const session = getSession(req);
if (!session) return 401;

const record = getRecordById(params.id);
if (!record) return 404;

// Enforce ownership policy:
if (session.studentId !== record.studentId) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}
return NextResponse.json(record);`}
              </pre>
            </div>
          </div>
        </div>

        {/* Section 5: Student Takeaway & Remediation Checklist */}
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 space-y-4 text-xs text-slate-700">
          <h3 className="font-bold text-slate-900 text-sm">
            OWASP API Security Top 10 — Remediation Best Practices Checklist
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-white border border-slate-200 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Never rely on client-side filtering:</strong>
                <p className="text-slate-500 mt-0.5">
                  Client-side UI concealing or disabled buttons cannot prevent direct HTTP tampering.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Validate ownership on every request:</strong>
                <p className="text-slate-500 mt-0.5">
                  Always extract the tenant/user identifier from the trusted, server-verified session cookie or token.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Use unpredictable IDs &amp; indirect references:</strong>
                <p className="text-slate-500 mt-0.5">
                  Sequential numeric IDs (1001, 1002) make enumeration trivial. Use UUIDv4 or scoped access tokens.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 flex items-start gap-2.5">
              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900">Automate BOLA testing:</strong>
                <p className="text-slate-500 mt-0.5">
                  Include cross-account unauthorized access test cases in CI/CD pipelines before deployment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
