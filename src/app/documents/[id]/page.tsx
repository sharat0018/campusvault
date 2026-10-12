'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import PortalShell from '@/components/PortalShell';
import {
  FileText,
  Download,
  Search,
  AlertCircle,
  FileCheck,
  CheckCircle,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { DocumentMetadata } from '@/lib/types';
import { SEEDED_DOCUMENTS } from '@/lib/seed-data';

function DocumentDetailContent() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const routeId = params?.id as string | undefined;
  const queryId = searchParams?.get('id') || undefined;

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchInput, setSearchInput] = useState('');
  const [activeDocId, setActiveDocId] = useState<number>(2001);
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      let targetDocId = routeId ? parseInt(routeId, 10) : queryId ? parseInt(queryId, 10) : undefined;

      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user);
          if (!targetDocId) {
            targetDocId = data.user.documentId || 2001;
          }
        }
      } catch {
        // ignore
      }

      if (!targetDocId) targetDocId = 2001;

      setActiveDocId(targetDocId);
      setSearchInput(String(targetDocId));

      const doc = SEEDED_DOCUMENTS[targetDocId as keyof typeof SEEDED_DOCUMENTS];
      if (doc) {
        setSelectedDoc(doc);
      } else {
        setSelectedDoc(null);
      }
    }

    init();
  }, [routeId, queryId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(searchInput.trim(), 10);
    if (!isNaN(parsed) && parsed > 0) {
      setActiveDocId(parsed);
      router.push(`/documents/${parsed}`);
    }
  };

  const handleDownload = async (docIdToDownload: number) => {
    setIsDownloading(true);
    setDownloadError(null);

    try {
      const res = await fetch(`/api/files/${docIdToDownload}/download`);

      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const disposition = res.headers.get('content-disposition');
        let filename = `CampusVault_Document_${docIdToDownload}.pdf`;
        if (disposition && disposition.includes('filename=')) {
          filename = disposition.split('filename=')[1].replace(/"/g, '').trim();
        }
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        const errData = await res.json().catch(() => ({}));
        setDownloadError(errData.error || 'Unable to download document. Access restricted by institutional policy.');
      }
    } catch {
      setDownloadError('Network error while downloading document file.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <PortalShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Official Document Centre
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                Registrar Custody
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Search institutional files by reference number, verify digital seals, and download official documents.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-mono bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
            Viewing Reference #{activeDocId}
          </div>
        </div>

        {/* Search Bar for Document Reference Number */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Search className="w-4 h-4 text-blue-600" />
                <span>Search Document Reference Number</span>
              </label>
              <span className="text-[11px] text-slate-400">
                Enter any document identifier to retrieve file details
              </span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter document reference number (e.g. 2001 or reference ID)..."
                  className="w-full pl-3.5 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900 font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Lookup Document</span>
              </button>
            </div>
          </form>
        </div>

        {/* Download Error Notice */}
        {downloadError && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{downloadError}</span>
          </div>
        )}

        {/* Document Display Card */}
        {selectedDoc ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-xl bg-blue-50 text-blue-700 shrink-0 border border-blue-100">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-bold text-slate-900 text-base">{selectedDoc.title}</h2>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                      Doc ID #{selectedDoc.id}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-medium">
                      {selectedDoc.documentType}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        selectedDoc.securityClassification === 'Confidential'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {selectedDoc.securityClassification}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-2xl">
                    {selectedDoc.summaryDescription}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => handleDownload(selectedDoc.id)}
                  disabled={isDownloading}
                  className="w-full md:w-auto px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloading ? 'Downloading File...' : 'Download Certified PDF'}</span>
                </button>
              </div>
            </div>

            {/* Document Metadata Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Issued To Student:</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">{selectedDoc.studentName}</span>
                <span className="text-[10px] text-slate-500 font-mono">Student ID #{selectedDoc.studentId}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Date Issued:</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">{selectedDoc.issuedDate}</span>
                <span className="text-[10px] text-slate-500">Valid Through: {selectedDoc.validUntil}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Issuing Authority:</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">{selectedDoc.registrarOffice}</span>
                <span className="text-[10px] text-slate-500">Classification: {selectedDoc.securityClassification}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">File Format:</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">Standard PDF 1.4</span>
                <span className="text-[10px] text-slate-500 font-mono">~{selectedDoc.fileSizeBytes} bytes</span>
              </div>
            </div>

            {/* Verification Hash */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-[11px]">Digital Verification Signature:</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 truncate max-w-md">
                {selectedDoc.verificationHash}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-12 bg-white rounded-xl border border-slate-200 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-bold text-slate-900 text-sm">Document #{activeDocId} Not Found</h3>
            <p className="text-xs text-slate-500">
              The requested document identifier does not exist in the official document registry.
            </p>
          </div>
        )}

        {/* Institutional Custody Policy Notice */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 flex items-start gap-3">
          <FileCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800">
              Official Institutional Document Issuance
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Certified electronic documents are generated and digitally validated under authority of the
              Academic Senate and Registrar. Digital watermarks and cryptographic verification signatures confirm
              the authenticity of all issued credentials.
            </p>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}

export default function DocumentDetailPage() {
  return (
    <Suspense
      fallback={
        <PortalShell>
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading document registry...</span>
          </div>
        </PortalShell>
      }
    >
      <DocumentDetailContent />
    </Suspense>
  );
}
