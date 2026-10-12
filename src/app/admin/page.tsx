'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PortalShell from '@/components/PortalShell';
import {
  Shield,
  Users,
  FileText,
  GraduationCap,
  Award,
  AlertTriangle,
  Download,
  Eye,
  Sliders,
  CheckCircle2,
  Lock,
  Building,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import { SEEDED_USERS, SEEDED_RECORDS, SEEDED_DOCUMENTS } from '@/lib/seed-data';

export default function AdminDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [labMode, setLabMode] = useState<string>('VULNERABLE');
  const [isUpdatingMode, setIsUpdatingMode] = useState(false);
  const [modeMessage, setModeMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
          setLabMode(data.activeLabMode || 'VULNERABLE');
        }
      } catch {
        // ignore
      }
    }

    loadData();
  }, []);

  const handleToggleMode = async (targetMode: 'VULNERABLE' | 'SECURE') => {
    setIsUpdatingMode(true);
    setModeMessage(null);

    try {
      const res = await fetch('/api/facilitator/mode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-facilitator-key': 'CampusVaultFacilitator2026!',
        },
        body: JSON.stringify({ mode: targetMode }),
      });

      const data = await res.json();
      if (res.ok) {
        setLabMode(data.mode);
        setModeMessage(`Server security policy updated to ${data.mode}.`);
      }
    } catch {
      // ignore
    } finally {
      setIsUpdatingMode(false);
    }
  };

  const studentUsers = SEEDED_USERS.filter((u) => u.role === 'student');
  const allDocs = Object.values(SEEDED_DOCUMENTS);

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Registrar Administration Console
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 font-bold">
                Dean of Student Records
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Institutional oversight dashboard for student matriculation rosters, permanent academic records, and certified electronic document issuance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              Staff Clearance: Level 4 Administrative
            </span>
          </div>
        </div>

        {/* Status Message */}
        {modeMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{modeMessage}</span>
          </div>
        )}

        {/* Administrative KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Matriculated Students</span>
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">{studentUsers.length} Records</div>
              <p className="text-xs text-slate-500 mt-1">Undergraduate Roster</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Issued Documents</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">{allDocs.length} Certified PDFs</div>
              <p className="text-xs text-slate-500 mt-1">Digital Custody Vault</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Academic Notice Holds</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">2 Flagged</div>
              <p className="text-xs text-slate-500 mt-1">Bob Sterling, Sophia Chen</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Security Access Policy</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Sliders className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-lg font-bold text-slate-900">
                {labMode === 'VULNERABLE' ? 'Direct Reference' : 'Strict Ownership'}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleMode(labMode === 'VULNERABLE' ? 'SECURE' : 'VULNERABLE')}
                  disabled={isUpdatingMode}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                >
                  Switch to {labMode === 'VULNERABLE' ? 'Secure' : 'Vulnerable'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Student Records Roster Table */}
        <div id="students" className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4 scroll-mt-20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Undergraduate Student Directory</h2>
              <p className="text-xs text-slate-500">Official student cohort matriculation identifiers and status markers</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">Fall 2026 Cohort</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Student ID</th>
                  <th className="py-2.5 px-3">Student Full Name</th>
                  <th className="py-2.5 px-3">Department &amp; Major</th>
                  <th className="py-2.5 px-3 text-center">Cumulative GPA</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentUsers.map((stu) => {
                  const rec = SEEDED_RECORDS[stu.studentId];
                  return (
                    <tr key={stu.studentId} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-blue-900">
                        #{stu.studentId}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {stu.name}
                        <span className="block text-[11px] text-slate-400 font-mono font-normal">
                          {stu.email}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{stu.major}</td>
                      <td className="py-3 px-3 text-center font-mono font-bold">
                        <span
                          className={`px-2 py-0.5 rounded ${
                            rec && rec.cumulativeGPA >= 3.5
                              ? 'bg-emerald-100 text-emerald-800'
                              : rec && rec.cumulativeGPA >= 3.0
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {rec ? rec.cumulativeGPA.toFixed(2) : '—'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            stu.enrollmentStatus === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : stu.enrollmentStatus === 'Probation'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {stu.enrollmentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        <Link
                          href={`/records/${stu.studentId}`}
                          className="inline-flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 font-semibold"
                          title="Open Transcript"
                        >
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>Transcript</span>
                        </Link>
                        <Link
                          href={`/profile/${stu.studentId}`}
                          className="inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-800 font-semibold"
                          title="Open Profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Profile</span>
                        </Link>
                        <Link
                          href={`/documents/${stu.documentId}`}
                          className="inline-flex items-center gap-1 text-[11px] text-emerald-600 hover:text-emerald-800 font-semibold"
                          title="Open Document"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Doc #{stu.documentId}</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Issued Document Registry */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Certified Document Registry</h2>
              <p className="text-xs text-slate-500">Official digital assets stored in the institutional repository</p>
            </div>
            <Link
              href="/documents"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Document Centre &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors text-xs space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-900">
                      Ref #{doc.id}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.2 rounded font-bold uppercase ${
                        doc.securityClassification === 'Confidential'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {doc.securityClassification}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs mt-1.5 line-clamp-1">{doc.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">Student: {doc.studentName} (ID: {doc.studentId})</p>
                </div>

                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono">Issued: {doc.issuedDate}</span>
                  <Link
                    href={`/documents/${doc.id}`}
                    className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <span>View &amp; Download</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
