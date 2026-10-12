'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import PortalShell from '@/components/PortalShell';
import {
  User,
  GraduationCap,
  Building2,
  Calendar,
  AlertCircle,
} from 'lucide-react';

function ProfileDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const routeId = params?.id as string | undefined;
  const queryId = searchParams?.get('id') || undefined;

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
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

        const res = await fetch(`/api/profile/${idToFetch}`);
        const data = await res.json();

        if (res.ok && data.profile) {
          setProfile(data.profile);
        } else {
          setError(data.error || 'Student profile not found or access restricted.');
        }
      } catch {
        setError('Network error while retrieving student profile.');
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [routeId, queryId]);

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Student Profile &amp; Academic Status
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Matriculated student credentials, academic department affiliation, and faculty advising.
            </p>
          </div>

          {profile && (
            <div className="text-xs text-slate-500 font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              Student ID: #{profile.studentId}
            </div>
          )}
        </div>

        {error && (
          <div className="p-6 rounded-xl bg-white border border-slate-200 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
            <h3 className="font-bold text-slate-900 text-sm">Unable to Load Profile</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading academic record file...</span>
          </div>
        )}

        {!loading && profile && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="bg-linear-to-r from-blue-900 to-indigo-950 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-xl font-bold">
                  {profile.avatarInitials}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{profile.name}</h2>
                  <p className="text-xs text-blue-200 font-mono mt-0.5">
                    Student ID: #{profile.studentId} &bull; Registration: CV-2024-{profile.studentId}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/30">
                      {profile.enrollmentStatus} Student
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-slate-200">
                      Undergraduate
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs text-blue-200">
                <p className="font-semibold text-white">Active Academic Term</p>
                <p className="mt-0.5">Fall 2026 Semester</p>
              </div>
            </div>

            {/* Details Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              {/* Column 1: Academic Enrollment */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                  <span>Degree &amp; Departmental Information</span>
                </h3>

                <div className="space-y-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Degree Program:</span>
                    <span className="font-semibold text-slate-900">{profile.degree}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Major Department:</span>
                    <span className="font-semibold text-slate-900">{profile.major}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Current Academic Standing:</span>
                    <span className="font-semibold text-slate-900">{profile.academicStanding}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Credits Completed:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {profile.totalCreditsEarned} / {profile.totalCreditsRequired} Credits
                    </span>
                  </div>
                </div>
              </div>

              {/* Column 2: Faculty Advising */}
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Assigned Faculty Advisor</span>
                </h3>

                <div className="space-y-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Advisor Name:</span>
                    <span className="font-semibold text-slate-900">{profile.advisorName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Institutional Email:</span>
                    <span className="font-mono text-slate-900">{profile.advisorEmail}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Office Location:</span>
                    <span className="font-semibold text-slate-900">{profile.facultyOffice}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Office Consultation Hours:</span>
                    <span className="text-slate-700">Tuesdays &amp; Thursdays 2:00 PM - 4:00 PM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}

export default function ProfileDetailPage() {
  return (
    <Suspense
      fallback={
        <PortalShell>
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading profile...</span>
          </div>
        </PortalShell>
      }
    >
      <ProfileDetailContent />
    </Suspense>
  );
}
