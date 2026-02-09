'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '../../../src/lib/supabaseClient';
import { buildAuthCallbackUrl } from '../../../src/lib/env';

const supabase = createSupabaseBrowserClient();

export default function RegisterPage() {
  const params = useParams();
  const locale = String((params as { locale?: string })?.locale || 'en');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const callbackUrl = buildAuthCallbackUrl(`/${locale}/dashboard?tab=loads`);

  async function register(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    const { error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: callbackUrl,
      },
    });
    setLoading(false);
    if (signUpError) return setError(signUpError.message);
    setMessage('Account created. Check your email for confirmation link.');
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <div className="rounded-3xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Register</h1>
        <p className="mt-1 text-lg text-gray-700 dark:text-gray-300">Create account for posting and premium.</p>

        <form onSubmit={register} className="mt-4 grid gap-3">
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
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        {error ? <p className="mt-3 text-base text-rose-600 dark:text-rose-300">{error}</p> : null}
        {message ? <p className="mt-3 text-base text-emerald-600 dark:text-emerald-300">{message}</p> : null}

        <p className="mt-4 text-base text-gray-700 dark:text-gray-300">
          Have an account?{' '}
          <Link href={`/${locale}/login`} className="font-semibold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
