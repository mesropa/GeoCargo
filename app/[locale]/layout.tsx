import '../globals.css';
import type { ReactNode } from 'react';

import AuthSessionSync from '../../src/components/AuthSessionSync';
import Header from '../../src/components/Header';

export const metadata = {
  title: 'GeoCargo',
  description: 'Logistics platform',
};

export default function LocaleLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthSessionSync />
      <Header />
      <main className="min-h-screen text-gray-900 dark:text-white">
        {/* Day background */}
        <div className="fixed inset-0 -z-10 bg-gradient-to-b from-white via-slate-50 to-white dark:hidden" />
        <div className="fixed inset-0 -z-10 opacity-[0.35] [background:radial-gradient(closest-side,rgba(99,102,241,0.12),transparent_60%),radial-gradient(closest-side,rgba(236,72,153,0.10),transparent_55%)] dark:hidden" />

        {/* Night background */}
        <div className="fixed inset-0 -z-10 hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 dark:block" />

        {children}
      </main>
    </>
  );
}
