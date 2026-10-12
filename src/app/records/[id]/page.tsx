'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import PortalShell from '@/components/PortalShell';
import {
  GraduationCap,
  AlertCircle,
  Building,
  CheckCircle,
  FileCheck,
} from 'lucide-react';
import { AcademicRecord } from '@/lib/types';

function RecordDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const routeId = params?.id as string | undefined;
  const queryId = searchParams?.get('id') || undefined;

  const [record, setRecord] = useState<AcademicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRecord() {
      setLoading(true);
      setError(null);

      try {
        let idToFetch = routeId || queryId;

        if (!idToFetch) {
          const meRes = await fetch('/api/auth/me');
          if (meRes.ok) {
            const meData = await meRes.json();
            idToFetch = String(meData.user.studentId || 1001);
          } else {
            idToFetch = '1001';
          }
        }

        const res = await fetch(`/api/records/${idToFetch}`);
        const data = await res.json();

        if (res.ok && data.record) {
          setRecord(data.record);
        } else {
          setError(data.error || 'Academic record not found or access restricted.');
        }
      } catch {
        setError('Network error while retrieving academic record.');
      } finally {
        setLoading(false);
      }
    }

    loadRecord();
  }, [routeId, queryId]);

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Official Academic Transcript
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                Permanent Record
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Official collegiate transcript of coursework, cumulative honors grade points, and academic standing.
            </p>
          </div>

          {record && (
            <div className="text-xs text-slate-500 font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              Record Reference #{record.id} &bull; Student #{record.studentId}
            </div>
          )}
        </div>

        {/* Error message if forbidden or not found */}
        {error && (
          <div className="p-6 rounded-xl bg-white border border-slate-200 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-900 text-sm">Unable to Load Transcript</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Retrieving official academic file from University Registrar...</span>
          </div>
        )}

        {/* Official Transcript Sheet */}
        {!loading && record && (
          <div className="bg-white rounded-xl border border-slate-300 shadow-md p-6 sm:p-10 text-slate-900 relative">
            {/* University Letterhead */}
            <div className="border-b-2 border-slate-900 pb-6 text-center">
              <h2 className="text-2xl font-black tracking-wider uppercase text-slate-900">
                CRESTVIEW UNIVERSITY
              </h2>
              <p className="text-xs uppercase tracking-widest text-slate-600 font-semibold mt-0.5">
                Office of the University Registrar &bull; Official Transcript of Academic Record
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 font-mono">
                <span>Record Reference: #{record.id}</span>
                <span>&bull;</span>
                <span>Matriculation: {record.studentNumber}</span>
                <span>&bull;</span>
                <span>Term: {record.term}</span>
              </div>
            </div>

            {/* Student Biographical Data Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-200 text-xs">
              <div>
                <p className="text-slate-500">Student Name:</p>
                <p className="font-bold text-slate-900 text-sm">{record.studentName}</p>
                <p className="text-slate-500 mt-2">Degree Program:</p>
                <p className="font-semibold text-slate-800">{record.degree}</p>
                <p className="text-slate-500 mt-2">Major Department:</p>
                <p className="font-semibold text-slate-800">{record.major}</p>
              </div>
              <div className="sm:text-right">
                <p className="text-slate-500">Academic Standing:</p>
                <p className="font-bold text-slate-900 text-sm">{record.academicStanding}</p>
                <p className="text-slate-500 mt-2">Assigned Advisor:</p>
                <p className="font-semibold text-slate-800">{record.advisorName}</p>
                <p className="text-slate-500 mt-2">Institutional Email:</p>
                <p className="font-mono text-slate-800">{record.email}</p>
              </div>
            </div>

            {/* Course Grade Table */}
            <div className="py-6">
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3">
                Fall 2026 Course Evaluations &amp; Grade Report
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-semibold border-y border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Course Code</th>
                      <th className="py-2.5 px-3">Course Description</th>
                      <th className="py-2.5 px-3 text-center">Units</th>
                      <th className="py-2.5 px-3 text-center">Grade</th>
                      <th className="py-2.5 px-3 text-center">Honor Pts</th>
                      <th className="py-2.5 px-3">Instructor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {record.courses.map((c) => (
                      <tr key={c.code} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-900">{c.code}</td>
                        <td className="py-2.5 px-3 font-medium text-slate-900">{c.title}</td>
                        <td className="py-2.5 px-3 text-center font-mono">{c.credits}</td>
                        <td className="py-2.5 px-3 text-center font-bold">
                          <span
                            className={`px-2 py-0.5 rounded ${
                              c.grade.startsWith('A')
                                ? 'bg-emerald-100 text-emerald-800'
                                : c.grade.startsWith('B')
                                ? 'bg-blue-100 text-blue-800'
                                : c.grade.startsWith('C')
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {c.grade}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-600">
                          {c.points.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{c.instructor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* GPA Summary Strip */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-[11px] text-slate-500 uppercase">Term GPA</p>
                <p className="text-lg font-bold text-slate-900">{record.termGPA.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase">Cumulative GPA</p>
                <p className="text-lg font-bold text-slate-900">{record.cumulativeGPA.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase">Credits Earned</p>
                <p className="text-lg font-bold text-slate-900">{record.totalCreditsEarned} cr</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 uppercase">Credits Required</p>
                <p className="text-lg font-bold text-slate-900">{record.totalCreditsRequired} cr</p>
              </div>
            </div>

            {/* Confidential Dean's Disciplinary Remarks if present */}
            {record.confidentialDeanNotes && (
              <div className="mt-6 p-4 rounded-lg bg-amber-50/80 border border-amber-300 text-amber-950 text-xs">
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-amber-900 mb-1">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  <span>Dean of Students Academic Standing Evaluation Notice</span>
                </div>
                <p className="leading-relaxed font-mono">{record.confidentialDeanNotes}</p>
              </div>
            )}

            {/* Transcript Certification Footer */}
            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
              <div>
                <p className="font-semibold text-slate-800">OFFICIAL CRESTVIEW UNIVERSITY SEAL AFFIXED</p>
                <p>Generated electronically under authority of the Office of the Registrar.</p>
              </div>
              <div className="font-mono text-right">
                <p>Certified Date: {new Date(record.issuedAt).toLocaleDateString()}</p>
                <p className="text-slate-400">Institutional Document Verification #CV-REG-{record.id}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default function RecordDetailPage() {
  return (
    <Suspense
      fallback={
        <PortalShell>
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading academic transcript...</span>
          </div>
        </PortalShell>
      }
    >
      <RecordDetailContent />
    </Suspense>
  );
}
