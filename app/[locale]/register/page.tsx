// app/[locale]/register/page.tsx
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../src/lib/supabaseClient';
import { authI18n, normalizeLocale } from '../../../src/lib/i18n';

export default function RegisterPage() {
  const params = useParams();
  const locale = normalizeLocale((params as any)?.locale);
  const t = authI18n[locale];

  const loginPath = useMemo(() => `/${locale}/login`, [locale]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleRegister(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) setError(error.message);
    else setSuccess(t.successRegister);

    setLoading(false);
  }

  return (
    <div className="relative min-h-[calc(100vh-72px)]">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="absolute top-32 left-1/3 h-[440px] w-[760px] -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_55%)]" />
      </div>

      <div className="relative flex items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl">
            <div className="mb-6 text-center">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-gray-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                GeoCargo
              </div>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white">{t.registerTitle}</h2>
              <p className="mt-2 text-sm text-gray-400">Locale: <span className="text-gray-200">{locale.toUpperCase()}</span></p>
            </div>

            <form className="space-y-4" onSubmit={handleRegister}>
              <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-300">
                  {t.email}
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="mt-2 block w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="password" className="text-sm font-medium text-gray-300">
                  {t.password}
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="mt-2 block w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 hover:brightness-110 disabled:opacity-60"
              >
                {loading ? t.creating : t.createAccount}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-400">
              {t.haveAccount}{' '}
              <Link href={loginPath} className="font-semibold text-indigo-300 hover:text-indigo-200">
                {t.goLogin}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
