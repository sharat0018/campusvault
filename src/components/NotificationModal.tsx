'use client';

import React from 'react';
import { Bell, X, Calendar, AlertCircle, Info, CheckCircle } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Fall 2026 Midterm Grade Submission Window',
    category: 'Academic Calendar',
    date: 'Oct 10, 2026',
    icon: Calendar,
    color: 'text-blue-600 bg-blue-50 border-blue-200',
    content:
      'Midterm academic evaluation reports will be released via the Academic Records portal starting Monday, October 19. Consult with your academic advisor regarding progress markers.',
    isUnread: true,
  },
  {
    id: 'n2',
    title: 'Spring 2027 Course Registration Pre-Advising',
    category: 'Registrar Directive',
    date: 'Oct 08, 2026',
    icon: Info,
    color: 'text-amber-600 bg-amber-50 border-amber-200',
    content:
      'Degree Audit worksheets are now active. All matriculated students must resolve advising holds before priority registration opens on November 3.',
    isUnread: true,
  },
  {
    id: 'n3',
    title: 'Official Transcripts Digital Delivery Update',
    category: 'Document Services',
    date: 'Sep 29, 2026',
    icon: CheckCircle,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    content:
      'Certified electronic PDF document issuance is active in the Document Centre. Certified documents include verifiable digital hash signatures.',
    isUnread: false,
  },
  {
    id: 'n4',
    title: 'Cybersecurity & Student Privacy Notice',
    category: 'Division of IT & Security',
    date: 'Sep 15, 2026',
    icon: AlertCircle,
    color: 'text-purple-600 bg-purple-50 border-purple-200',
    content:
      'Remember: Never share institutional credentials. CampusVault employs strict object-level authorization and encrypted sessions to safeguard academic privacy.',
    isUnread: false,
  },
];

export default function NotificationModal({ isOpen, onClose }: NotificationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-base">Campus Notices & Bulletins</h3>
              <p className="text-xs text-slate-500">Official institutional announcements</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            aria-label="Close notifications"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="p-6 overflow-y-auto space-y-4 divide-y divide-slate-100">
          {NOTIFICATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="pt-4 first:pt-0">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg border ${item.color} shrink-0 mt-0.5`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                        {item.category}
                      </span>
                      <span className="text-xs text-slate-400">{item.date}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.content}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>CampusVault Notification Feed</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-white border border-slate-300 rounded-md font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
