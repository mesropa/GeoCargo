// app/[locale]/dashboard/layout.tsx
import type { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-6xl px-2 py-4 sm:px-4 sm:py-6">{children}</section>
  );
}
