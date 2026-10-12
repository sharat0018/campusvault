import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CampusVault — Crestview University Student Portal | IDOR Awareness Lab',
  description:
    'Crestview University Student Services Portal. Authorized cybersecurity training environment demonstrating Insecure Direct Object Reference (IDOR) and Broken Object Level Authorization (BOLA).',
  keywords: [
    'CampusVault',
    'Crestview University',
    'Student Portal',
    'IDOR',
    'BOLA',
    'Cybersecurity Awareness',
    'Academic Records',
  ],
  authors: [{ name: 'Crestview University Cybersecurity Unit' }],
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased bg-slate-50 text-slate-900 selection:bg-blue-200 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
