'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardIndexRedirect() {
  const router = useRouter();

  useEffect(() => {
    async function determineDashboard() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user?.role === 'admin') {
            router.replace('/dashboard/admin');
            return;
          }
        }
      } catch {
        // ignore
      }
      router.replace('/dashboard/student');
    }

    determineDashboard();
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center text-slate-500 text-xs">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <span>Loading CampusVault dashboard...</span>
      </div>
    </div>
  );
}
