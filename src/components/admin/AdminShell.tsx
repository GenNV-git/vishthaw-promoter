'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Sparkles,
  Settings,
  Users,
  Inbox,
  LogOut,
  Loader2,
  ShieldAlert,
  LayoutGrid,
  Globe2,
} from 'lucide-react';
import { useAuth } from './AuthProvider';
import { isFirebaseConfigured } from '@/lib/firebase/client';

const NAV = [
  { href: '/admin', label: 'Dashboard', Icon: LayoutDashboard, exact: true },
  { href: '/admin/projects', label: 'Projects', Icon: Building2 },
  { href: '/admin/plots', label: 'Plot availability', Icon: LayoutGrid },
  { href: '/admin/brochures', label: 'Brochures', Icon: FileText },
  { href: '/admin/amenities', label: 'Amenities', Icon: Sparkles },
  { href: '/admin/leads', label: 'Leads', Icon: Users },
  { href: '/admin/enquiries', label: 'Enquiries', Icon: Inbox },
  { href: '/admin/visitors', label: 'Visitors', Icon: Globe2 },
  { href: '/admin/settings', label: 'Site Settings', Icon: Settings },
];

function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch {
      // Deliberately generic: never reveal whether the email exists.
      setError('Incorrect email or password.');
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-gold-500/20 bg-navy-900 p-8"
      >
        <p className="font-display text-lg text-gold-300">VISHTHAW</p>
        <h1 className="mt-1 font-display text-2xl text-ivory-100">Admin Sign In</h1>

        <label htmlFor="email" className="mt-7 block text-xs font-semibold text-ivory-100/70">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 w-full rounded border border-gold-500/25 bg-navy-950/60 px-4 py-3 text-ivory-100 focus:border-gold-400 focus:outline-none"
        />

        <label htmlFor="password" className="mt-5 block text-xs font-semibold text-ivory-100/70">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 w-full rounded border border-gold-500/25 bg-navy-950/60 px-4 py-3 text-ivory-100 focus:border-gold-400 focus:outline-none"
        />

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded bg-gradient-to-b from-gold-400 to-gold-600 px-6 py-3.5 text-sm font-semibold text-navy-950 disabled:opacity-70"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : 'Sign In'}
        </button>
      </form>
    </div>
  );
}

function NotAdminScreen() {
  const { signOut, user } = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-navy-950 px-6 text-center">
      <ShieldAlert size={40} className="text-gold-400" />
      <h1 className="font-display text-2xl text-ivory-100">Not authorised</h1>
      <p className="max-w-md text-sm text-ivory-100/70">
        {user?.email} is signed in but does not have admin access. An existing
        administrator must grant the <code className="text-gold-300">admin</code>{' '}
        claim to this account (see the README), then sign out and back in.
      </p>
      <button
        onClick={() => signOut()}
        className="rounded border border-gold-500/40 px-5 py-2.5 text-sm text-gold-300"
      >
        Sign out
      </button>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading, signOut } = useAuth();
  const pathname = usePathname();

  if (!isFirebaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 px-6 text-center">
        <p className="max-w-md text-ivory-100/80">
          Firebase is not configured. Copy <code>.env.example</code> to{' '}
          <code>.env.local</code> and add your project values.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950">
        <Loader2 className="animate-spin text-gold-400" />
      </div>
    );
  }

  if (!user) return <LoginScreen />;
  if (!isAdmin) return <NotAdminScreen />;

  return (
    <div className="flex min-h-screen bg-ivory-200">
      <aside className="hidden w-60 shrink-0 flex-col bg-navy-950 md:flex">
        <div className="border-b border-gold-500/15 px-6 py-6">
          <p className="font-display text-base text-gold-300">VISHTHAW</p>
          <p className="text-xs text-ivory-100/50">Admin</p>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {NAV.map(({ href, label, Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded px-3.5 py-2.5 text-sm transition-colors ${
                  active
                    ? 'bg-gold-500/15 text-gold-300'
                    : 'text-ivory-100/70 hover:bg-white/5 hover:text-ivory-100'
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-gold-500/15 p-4">
          <p className="truncate px-3 pb-2 text-xs text-ivory-100/40">{user.email}</p>
          <button
            onClick={() => signOut()}
            className="flex w-full items-center gap-3 rounded px-3.5 py-2.5 text-sm text-ivory-100/70 hover:bg-white/5"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 overflow-x-auto">
        {/* Mobile nav */}
        <div className="flex gap-1 overflow-x-auto bg-navy-950 px-3 py-2 md:hidden">
          {NAV.map(({ href, label, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`whitespace-nowrap rounded px-3 py-2 text-xs ${
                  active ? 'bg-gold-500/15 text-gold-300' : 'text-ivory-100/70'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
        <div className="p-6 md:p-9">{children}</div>
      </div>
    </div>
  );
}
