import type { Metadata } from 'next';
import { AuthProvider } from '@/components/admin/AuthProvider';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: 'Admin', // the site template adds "| Vishthaw Promoters"
  // The dashboard must never be indexed.
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}
