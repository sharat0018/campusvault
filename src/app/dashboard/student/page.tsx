'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PortalShell from '@/components/PortalShell';
import {
  GraduationCap,
  Award,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  FileText,
  Clock,
  ArrowRight,
  Calendar,
  User,
  Shield,
} from 'lucide-react';
import { AcademicRecord } from '@/lib/types';

export default function StudentDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [record, setRecord] = useState<AcademicRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const meRes = await fetch('/api/auth/me');
        if (!meRes.ok) return;
        const meData = await meRes.json();
        setCurrentUser(meData.user);

        // Fetch student's own academic record; if admin is previewing, preview student 1001
        const targetId = meData.user.role === 'admin' ? 1001 : (meData.user.studentId || 1001);
        const recRes = await fetch(`/api/records/${targetId}`);
        if (recRes.ok) {
          const recData = await recRes.json();
          setRecord(recData.record);
        } else {
          setError('Unable to load institutional record at this time.');
        }
      } catch {
        setError('Network error loading student dashboard.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const studentId = record?.studentId || 1001;

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Administrator Preview Mode Notice */}
        {currentUser?.role === 'admin' && (
          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-purple-700 shrink-0" />
              <div>
                <p className="font-bold text-sm">Registrar Dean Preview Mode</p>
                <p className="text-purple-700">
                  You are viewing the Student Services portal interface. To manage student rosters and records, open the Registrar Console.
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/admin"
              className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs rounded-lg transition-colors shrink-0 text-center"
            >
              Open Registrar Console &rarr;
            </Link>
          </div>
        )}

        {/* Welcome Hero Banner */}
        <div className="bg-linear-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-slate-800 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-blue-500/10 to-transparent pointer-events-none" />
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold mb-3">
              <Calendar className="w-3.5 h-3.5" />
              <span>Fall 2026 Academic Session &bull; Student Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {record ? record.studentName : 'Student'}!
            </h1>
            <p className="text-slate-300 text-sm mt-2 leading-relaxed">
              Crestview University Student Services Portal. Review your enrolled coursework, cumulative
              academic metrics, verified degree progression, and certified official documents.
            </p>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: GPA */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Cumulative GPA</span>
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">
                {record ? record.cumulativeGPA.toFixed(2) : '—'}
                <span className="text-xs font-normal text-slate-400 ml-1">/ 4.00</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Term GPA: <span className="font-semibold text-slate-700">{record?.termGPA.toFixed(2) || '—'}</span>
              </p>
            </div>
          </div>

          {/* Card 2: Credit Progress */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Degree Progress</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">
                {record ? `${record.totalCreditsEarned}` : '—'}
                <span className="text-xs font-normal text-slate-400 ml-1">/ {record?.totalCreditsRequired || 124} cr</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2">
                <div
                  className="bg-emerald-600 h-1.5 rounded-full transition-all"
                  style={{
                    width: `${record ? Math.min(100, (record.totalCreditsEarned / record.totalCreditsRequired) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Academic Standing */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Academic Standing</span>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-sm font-bold text-slate-900 truncate" title={record?.academicStanding}>
                {record ? record.academicStanding : 'Evaluating...'}
              </div>
              <div className="mt-1">
                <span
                  className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    record && record.cumulativeGPA >= 3.0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {record && record.cumulativeGPA >= 3.0 ? 'Satisfactory' : 'Action Required'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Holds & Actions */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Registration Holds</span>
              <div className="p-2 rounded-lg bg-slate-100 text-slate-600">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-slate-900">
                {record?.disciplinaryRemarks ? '1 Hold' : '0 Holds'}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {record?.disciplinaryRemarks ? 'Academic Counseling Hold' : 'Eligible for Spring 2027'}
              </p>
            </div>
          </div>
        </div>

        {/* Notice if present */}
        {record?.disciplinaryRemarks && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">ATTENTION: Academic Standing Notice On File</p>
              <p className="mt-1 leading-relaxed text-amber-800">{record.disciplinaryRemarks}</p>
            </div>
          </div>
        )}

        {/* Main Content Split: Enrolled Courses & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Enrolled Courses Section */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-slate-900 text-base">Enrolled Courses — Fall 2026</h2>
                <p className="text-xs text-slate-500">Current schedule and midterm progress evaluations</p>
              </div>
              <Link
                href={`/records/${studentId}`}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <span>Full Transcript</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {record?.courses.map((course) => (
                <div key={course.code} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {course.code}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900 truncate">{course.title}</h4>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {course.credits} Credits &bull; Instructor: {course.instructor}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block px-2.5 py-1 rounded text-xs font-bold bg-slate-100 text-slate-800">
                      Grade: {course.grade}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">{course.points.toFixed(1)} Pts</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h2 className="font-bold text-slate-900 text-base mb-3">Quick Actions</h2>
              <div className="space-y-2.5">
                <Link
                  href={`/records/${studentId}`}
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-xs font-medium text-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    <span>View Academic Transcripts</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                <Link
                  href="/documents"
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all text-xs font-medium text-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Download Certified Documents</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                <Link
                  href={`/profile/${studentId}`}
                  className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all text-xs font-medium text-slate-800"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-purple-600" />
                    <span>Degree Audit &amp; Advising</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>
              </div>
            </div>

            {/* Academic Advisor Information */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs text-xs">
              <h3 className="font-bold text-slate-900 text-sm mb-2">Assigned Academic Advisor</h3>
              <p className="text-slate-800 font-semibold">{record?.advisorName || 'Advising Faculty'}</p>
              <p className="text-slate-500 mt-0.5">{record?.advisorEmail || 'advisor@campusvault.test'}</p>
              <p className="text-slate-500 mt-0.5">{record?.facultyOffice || 'Academic Affairs Office'}</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-blue-600 font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Advising Consultation Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
