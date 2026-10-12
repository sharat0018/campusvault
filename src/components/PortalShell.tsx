'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import { Loader2 } from 'lucide-react';

interface PortalUser {
  id: string;
  email: string;
  name: string;
  studentId: number;
  role: 'student' | 'facilitator' | 'admin';
  recordId: number;
  documentId: number;
  major: string;
  department: string;
  enrollmentStatus: string;
  avatarInitials: string;
}

interface PortalShellProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export default function PortalShell({ children, requireAuth = true }: PortalShellProps) {
  const router = useRouter();
  const [user, setUser] = useState<PortalUser | null>(null);
  const [labMode, setLabMode] = useState<'VULNERABLE' | 'SECURE'>('SECURE');
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    async function loadSession() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setLabMode(data.activeLabMode || 'SECURE');
        } else if (requireAuth) {
          router.push('/login');
          return;
        }
      } catch {
        if (requireAuth) {
          router.push('/login');
          return;
        }
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, [requireAuth, router]);

  if (loading && requireAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-medium text-slate-600">Loading Crestview CampusVault...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar
        user={user}
        labMode={labMode}
        onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar
          user={user}
          labMode={labMode}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 md:pl-64 flex flex-col">
          <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
