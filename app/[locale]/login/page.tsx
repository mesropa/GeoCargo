'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '../../../src/lib/supabaseClient';
import { buildAuthCallbackUrl } from '../../../src/lib/env';

const supabase = createSupabaseBrowserClient();

export default function LoginPage() {
  const params = useParams();
  const router = useRouter();
  const locale = String((params as { locale?: string })?.locale || 'en');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const nextPath = `/${locale}/dashboard?tab=loads`;
  const callbackUrl = buildAuthCallbackUrl(nextPath);

  async function loginWithPassword(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) return setError(signInError.message);
    router.replace(nextPath);
    router.refresh();
  }

  async function sendMagicLink() {
    setError('');
    setMessage('');
    if (!email.trim()) {
      setError('Enter your email first.');
      return;
    }
    setLoading(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: callbackUrl,
      },
    });
    setLoading(false);
    if (otpError) return setError(otpError.message);
    setMessage('Magic link sent. Check your email.');
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <div className="rounded-3xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Sign in</h1>
        <p className="mt-1 text-lg text-gray-700 dark:text-gray-300">Simple, mobile-first access.</p>

        <form onSubmit={loginWithPassword} className="mt-4 grid gap-3">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            className="h-12 rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 rounded-2xl bg-gray-900 text-lg font-semibold text-white disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <button
          type="button"
          onClick={sendMagicLink}
          disabled={loading}
          className="mt-3 h-12 w-full rounded-2xl border border-gray-300 text-lg font-medium text-gray-800 disabled:opacity-60 dark:border-gray-700 dark:text-gray-100"
        >
          Send Magic Link
        </button>

        {error ? <p className="mt-3 text-base text-rose-600 dark:text-rose-300">{error}</p> : null}
        {message ? <p className="mt-3 text-base text-emerald-600 dark:text-emerald-300">{message}</p> : null}

        <p className="mt-4 text-base text-gray-700 dark:text-gray-300">
          No account?{' '}
          <Link href={`/${locale}/register`} className="font-semibold underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
