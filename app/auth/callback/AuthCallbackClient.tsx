'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../../src/lib/supabaseClient';
import { isProduction } from '../../../src/lib/env';

type AuthCallbackParams = {
  code?: string;
  token_hash?: string;
  type?: string;
  next?: string;
  error?: string;
  error_description?: string;
};

function sanitizeNextPath(rawNext?: string): string {
  if (!rawNext) return '/en/dashboard?tab=loads';
  if (!rawNext.startsWith('/')) return '/en/dashboard?tab=loads';
  if (rawNext.startsWith('//')) return '/en/dashboard?tab=loads';
  return rawNext;
}

function getLocaleFromPath(path: string): string {
  const seg = path.split('/').filter(Boolean)[0];
  return seg || 'en';
}

export default function AuthCallbackClient({ params }: { params: AuthCallbackParams }) {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'error'>('loading');
  const [errorText, setErrorText] = useState('');
  const nextPath = useMemo(() => sanitizeNextPath(params.next), [params.next]);

  useEffect(() => {
    let cancelled = false;
    const supabase = createSupabaseBrowserClient();

    async function completeAuth() {
      const incomingError = params.error_description || params.error;
      if (incomingError) {
        if (!cancelled) {
          setErrorText(incomingError);
          setStatus('error');
        }
        return;
      }

      if (params.code) {
        const { error } = await supabase.auth.exchangeCodeForSession(params.code);
        if (error) {
          if (!cancelled) {
            setErrorText(error.message);
            setStatus('error');
          }
          return;
        }
      } else if (params.token_hash && params.type) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: params.token_hash,
          type: params.type as
            | 'signup'
            | 'recovery'
            | 'invite'
            | 'magiclink'
            | 'email_change'
            | 'email',
        });
        if (error) {
          if (!cancelled) {
            setErrorText(error.message);
            setStatus('error');
          }
          return;
        }
      }

      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        if (!cancelled) {
          setErrorText('Session was not created. Please sign in again.');
          setStatus('error');
        }
        return;
      }

      router.replace(nextPath);
      router.refresh();
    }

    completeAuth();
    return () => {
      cancelled = true;
    };
  }, [nextPath, params.code, params.error, params.error_description, params.token_hash, params.type, router]);

  if (status === 'loading') {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Signing you in...</h1>
        <p className="mt-3 text-lg text-gray-700 dark:text-gray-300">Please wait.</p>
      </div>
    );
  }

  const locale = getLocaleFromPath(nextPath);
  const safeMessage =
    isProduction() && /localhost/i.test(errorText)
      ? 'Auth redirect config is invalid. Check NEXT_PUBLIC_SITE_URL and Supabase Redirect URLs.'
      : errorText;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-6 py-10">
      <h1 className="text-3xl font-semibold text-rose-700 dark:text-rose-300">Authentication failed</h1>
      <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-base text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
        {safeMessage || 'Unknown auth error'}
      </p>
      <Link
        href={`/${locale}/login`}
        className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gray-900 px-5 py-4 text-lg font-medium text-white dark:bg-white dark:text-gray-900"
      >
        Back to sign in
      </Link>
    </div>
  );
}
