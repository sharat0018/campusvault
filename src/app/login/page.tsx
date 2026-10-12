'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Building,
  UserCheck,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SEEDED_USERS } from '@/lib/seed-data';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
      } else {
        if (data.user.role === 'admin') {
          router.push('/dashboard/admin');
        } else {
          router.push('/dashboard/student');
        }
        router.refresh();
      }
    } catch {
      setError('Network communication error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-between text-slate-100">
      {/* Top University Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md border border-blue-400/30">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">Crestview University</span>
              <span className="text-slate-400 text-xs block">Office of the Registrar &bull; Student Services</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Building className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Institutional Portal</span>
          </div>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-8">
        <div className="w-full max-w-lg bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Card Top Brand Accent */}
          <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 px-6 py-7 text-white text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-500/10 backdrop-blur-3xl" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto mb-2.5 shadow-inner">
                <GraduationCap className="w-7 h-7 text-blue-200" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">CampusVault Student Sign In</h2>
              <p className="text-blue-200/80 text-xs mt-1">
                Access your academic records, course schedules, and certifications
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Institutional Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="student@campusvault.test"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-10 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="font-medium text-slate-700">Show password</span>
                </label>
                <span className="text-slate-400">Institutional SSO</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In to Student Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Demo Student Credentials */}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Demo User Personas</span>
                <span className="text-[10px] text-slate-400">Click to autofill</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {/* 1001: Alice */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('alice@campusvault.test', 'AliceDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-blue-900 truncate">
                      Alice Montgomery (#1001)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Computer Science</p>
                  </div>
                  <span className="text-[10px] font-semibold text-blue-600 shrink-0 ml-1">Use</span>
                </button>

                {/* 1002: Bob */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('bob@campusvault.test', 'BobDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-amber-900 truncate">
                      Bob Sterling (#1002)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Information Systems</p>
                  </div>
                  <span className="text-[10px] font-semibold text-amber-600 shrink-0 ml-1">Use</span>
                </button>

                {/* 1003: Chloe */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('chloe@campusvault.test', 'ChloeDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-emerald-900 truncate">
                      Chloe Davenport (#1003)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Bioengineering</p>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 shrink-0 ml-1">Use</span>
                </button>

                {/* 1004: Marcus */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('marcus@campusvault.test', 'MarcusDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-purple-900 truncate">
                      Marcus Vance (#1004)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Mechanical Eng.</p>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-600 shrink-0 ml-1">Use</span>
                </button>

                {/* 1005: Sophia */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('sophia@campusvault.test', 'SophiaDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-rose-900 truncate">
                      Sophia Chen (#1005)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Economics</p>
                  </div>
                  <span className="text-[10px] font-semibold text-rose-600 shrink-0 ml-1">Use</span>
                </button>

                {/* 1006: David */}
                <button
                  type="button"
                  onClick={() => handleQuickLogin('david@campusvault.test', 'DavidDemo!2026')}
                  className="text-left p-2 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="truncate">
                    <p className="font-bold text-slate-800 group-hover:text-indigo-900 truncate">
                      David Okafor (#1006)
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">Political Science</p>
                  </div>
                  <span className="text-[10px] font-semibold text-indigo-600 shrink-0 ml-1">Use</span>
                </button>
              </div>

              {/* Admin Persona */}
              <div className="mt-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@campusvault.test', 'AdminDemo!2026')}
                  className="w-full text-left p-2 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/60 transition-all flex items-center justify-between group cursor-pointer text-xs"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-800 group-hover:text-purple-900">
                        Dr. Helena Holloway (Dean / Admin)
                      </p>
                      <p className="text-[10px] text-slate-500">Registrar Administration Panel</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-purple-600">Admin &rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <p>&copy; 2026 Crestview University Registrar &bull; CampusVault Student Services Portal</p>
      </footer>
    </div>
  );
}
