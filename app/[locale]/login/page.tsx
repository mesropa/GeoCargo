'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../src/lib/supabaseClient';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const pathname = usePathname() || '/en/login';
  const parts = pathname.split('/').filter(Boolean);
  const locale = parts[0] || 'en';

  const registerPath = `/${locale}/register`;
  const dashboardPath = `/${locale}/dashboard?tab=loads`;

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess('Logged in!');
    setLoading(false);

    router.replace(dashboardPath);
    router.refresh();
  }

  return (
    <div className="flex items-center justify-center px-4 py-20 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-black/10 bg-white/80 p-8 shadow-[0_10px_30px_rgba(0,0,0,0.06)] backdrop-blur dark:border-white/10 dark:bg-white/5 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.03)]">
        <div className="text-center">
          <div className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            GeoCargo
          </div>
          <div className="mt-2 text-sm text-gray-600 dark:text-white/70">
            Sign in to your account
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-white/70">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/40"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-white/70">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-white/40"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-emerald-500">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 dark:text-white/70">
          Don&apos;t have an account?{' '}
          <Link href={registerPath} className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200">
            Register
          </Link>
        </p>

        <div className="text-center">
          <Link
            href={`/${locale}`}
            className="text-xs text-gray-500 hover:text-gray-700 dark:text-white/50 dark:hover:text-white/70"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
