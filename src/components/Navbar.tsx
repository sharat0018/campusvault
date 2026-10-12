'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  Bell,
  LogOut,
  User,
  Menu,
  FileText,
  ShieldCheck,
  Building,
} from 'lucide-react';
import NotificationModal from './NotificationModal';

interface NavbarProps {
  user?: {
    name: string;
    email: string;
    studentId: number;
    role: string;
    major: string;
    avatarInitials: string;
  } | null;
  labMode?: 'VULNERABLE' | 'SECURE';
  onMobileMenuToggle?: () => void;
}

export default function Navbar({ user, onMobileMenuToggle }: NavbarProps) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'facilitator';
  const brandHref = isAdmin ? '/dashboard/admin' : '/dashboard/student';

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand / Logo */}
            <div className="flex items-center gap-3">
              {onMobileMenuToggle && (
                <button
                  onClick={onMobileMenuToggle}
                  className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Toggle navigation menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <Link href={brandHref} className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-blue-600 to-indigo-800 flex items-center justify-center text-white shadow-inner border border-blue-400/30">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold tracking-tight text-white text-base">CampusVault</span>
                    <span className="text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-blue-900/60 text-blue-300 border border-blue-700/50">
                      {isAdmin ? 'Registrar Admin' : 'Student Services'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {isAdmin ? 'Division of Academic Records & Compliance' : 'Crestview University Academic Portal'}
                  </p>
                </div>
              </Link>
            </div>

            {/* Right: Notifications, Profile */}
            <div className="flex items-center gap-3">
              {/* Notifications Bell */}
              <button
                onClick={() => setShowNotifications(true)}
                className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="View notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-slate-900" />
              </button>

              {/* User Avatar & Dropdown */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-700 cursor-pointer"
                    aria-expanded={userDropdownOpen}
                    aria-label="User profile options"
                  >
                    <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-600 to-indigo-600 text-white font-semibold text-xs flex items-center justify-center border border-blue-400/30">
                      {user.avatarInitials}
                    </div>
                    <div className="hidden lg:block text-left text-xs">
                      <p className="font-semibold text-white leading-tight">{user.name}</p>
                      <p className="text-slate-400 leading-tight">
                        {isAdmin ? 'Dean of Records (Staff)' : `Student #${user.studentId}`}
                      </p>
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 z-50 py-2 text-slate-800 animate-in fade-in-50 duration-100">
                        <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50">
                          <p className="font-semibold text-slate-900 text-sm">{user.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                              {isAdmin ? 'Staff #9999' : `ID: ${user.studentId}`}
                            </span>
                            <span className="text-[11px] text-slate-500 capitalize">{user.role}</span>
                          </div>
                        </div>

                        <div className="py-1">
                          {isAdmin ? (
                            <>
                              <Link
                                href="/dashboard/admin"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                              >
                                <Building className="w-4 h-4 text-blue-600" />
                                Registrar Admin Console
                              </Link>
                              <Link
                                href="/documents"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <FileText className="w-4 h-4 text-slate-400" />
                                Document Vault
                              </Link>
                              <Link
                                href="/dashboard/student"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <User className="w-4 h-4 text-slate-400" />
                                Student View Preview
                              </Link>
                            </>
                          ) : (
                            <>
                              <Link
                                href={`/profile/${user.studentId}`}
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <User className="w-4 h-4 text-slate-400" />
                                My Academic Profile
                              </Link>
                              <Link
                                href={`/records/${user.studentId}`}
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <GraduationCap className="w-4 h-4 text-slate-400" />
                                Official Transcript
                              </Link>
                              <Link
                                href="/documents"
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                              >
                                <FileText className="w-4 h-4 text-slate-400" />
                                Document Centre
                              </Link>
                            </>
                          )}
                        </div>

                        <div className="pt-1 border-t border-slate-100">
                          <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            {isLoggingOut ? 'Signing out...' : 'Sign Out of CampusVault'}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Student Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Announcements Modal */}
      <NotificationModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
}
