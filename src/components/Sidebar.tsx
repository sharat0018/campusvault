'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  User,
  Building,
  CheckCircle,
} from 'lucide-react';

interface SidebarProps {
  user?: {
    name: string;
    studentId: number;
    major: string;
    enrollmentStatus: string;
    role?: string;
  } | null;
  labMode?: 'VULNERABLE' | 'SECURE';
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  user,
  isOpenMobile = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const studentId = user?.studentId || 1001;
  const isAdmin = user?.role === 'admin' || user?.role === 'facilitator';

  const navigation = isAdmin
    ? [
        {
          name: 'Registrar Console',
          href: '/dashboard/admin',
          icon: Building,
          description: 'Institutional administration',
          badge: 'Staff',
          match: pathname.startsWith('/dashboard/admin') || pathname.startsWith('/admin'),
        },
        {
          name: 'Student Roster',
          href: '/dashboard/admin#students',
          icon: GraduationCap,
          description: 'Matriculation directory',
          match: false,
        },
        {
          name: 'Document Registry',
          href: '/documents',
          icon: FileText,
          description: 'Certified custody vault',
          match: pathname.startsWith('/documents'),
        },
        {
          name: 'Academic Transcripts',
          href: '/records/1001',
          icon: LayoutDashboard,
          description: 'Inspect permanent records',
          match: pathname.startsWith('/records'),
        },
        {
          name: 'Student Portal View',
          href: '/dashboard/student',
          icon: User,
          description: 'Inspect student interface',
          match: pathname === '/dashboard/student',
        },
      ]
    : [
        {
          name: 'Overview Dashboard',
          href: '/dashboard/student',
          icon: LayoutDashboard,
          description: 'Term summary & actions',
          match: pathname === '/dashboard/student' || pathname === '/dashboard',
        },
        {
          name: 'Academic Records',
          href: `/records/${studentId}`,
          icon: GraduationCap,
          description: 'Transcripts & course grades',
          badge: `ID #${studentId}`,
          match: pathname.startsWith('/records'),
        },
        {
          name: 'Document Centre',
          href: '/documents',
          icon: FileText,
          description: 'Certified document registry',
          match: pathname.startsWith('/documents'),
        },
        {
          name: 'Student Profile',
          href: `/profile/${studentId}`,
          icon: User,
          description: 'Academic standing & advisor',
          match: pathname.startsWith('/profile'),
        },
      ];

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Main Navigation */}
          <div>
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              {isAdmin ? 'Administrative Services' : 'Student Services'}
            </p>
            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = item.match;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-start gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-50 text-blue-800 font-semibold shadow-xs border border-blue-200/60'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isActive ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span>{item.name}</span>
                        {item.badge && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-normal truncate">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Academic / Staff Status Card */}
          {user && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800">
                  {isAdmin ? 'Clearance Level' : 'Enrollment Status'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isAdmin
                      ? 'bg-purple-100 text-purple-800'
                      : user.enrollmentStatus === 'Active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : user.enrollmentStatus === 'Probation'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {isAdmin ? 'Dean / Staff' : user.enrollmentStatus}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-1">
                {isAdmin ? 'Office of the Registrar' : user.major}
              </p>
              <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>{isAdmin ? 'Staff Access' : 'Fall 2026 Term'}</span>
                <span className="font-mono font-semibold text-slate-700">
                  {isAdmin ? 'Staff #9999' : `ID: ${user.studentId}`}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Institutional Badge Footer */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800 mb-0.5">
            <Building className="w-3.5 h-3.5 text-blue-600" />
            <span>Crestview University</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            Division of Academic Records &bull; Office of the Registrar
          </p>
        </div>
      </aside>
    </>
  );
}
