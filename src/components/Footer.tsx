import React from 'react';
import Link from 'next/link';
import { Shield, BookOpen, FileCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Upper Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-6 border-b border-slate-800">
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>CampusVault &bull; Crestview University</span>
            </div>
            <p className="text-slate-400 text-xs max-w-md leading-relaxed">
              Official institutional portal for Crestview University academic records, verified digital
              transcripts, enrollment certifications, and student services.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-2">Academic Resources</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <Link href="/records" className="hover:text-white transition-colors">
                  Official Transcripts
                </Link>
              </li>
              <li>
                <Link href="/documents" className="hover:text-white transition-colors">
                  Document Centre
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition-colors">
                  Degree Audit &amp; Advising
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-2">Registrar Policies</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <span className="text-slate-400">Family Educational Rights &amp; Privacy (FERPA)</span>
              </li>
              <li>
                <span className="text-slate-400">Academic Standing Regulations</span>
              </li>
              <li>
                <span className="text-slate-400">Graduation &amp; Commencement Audits</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Lower Notice */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] pt-1">
          <span>&copy; 2026 Crestview University Office of the Registrar. All rights reserved.</span>
          <span>CampusVault Student Services Portal &bull; System Version 4.8.2</span>
        </div>
      </div>
    </footer>
  );
}
