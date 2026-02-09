'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { createSupabaseBrowserClient } from '../lib/supabaseClient';

const supabase = createSupabaseBrowserClient();

export default function Header() {
  const pathname = usePathname() || '/en';
  const router = useRouter();
  const locale = pathname.split('/').filter(Boolean)[0] || 'en';
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setAuthed(Boolean(data.user)));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(Boolean(session?.user));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    router.replace(`/${locale}/login`);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur dark:border-gray-800 dark:bg-gray-950/95">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center justify-between">
          <Link href={`/${locale}/dashboard?tab=loads`} className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            GeoCargo
          </Link>
          <div className="flex items-center gap-2 sm:hidden">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          <LanguageSwitcher />
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <Link
            href={`/${locale}/dashboard?tab=loads`}
            className="inline-flex h-11 items-center rounded-2xl border border-gray-300 px-4 text-base font-medium text-gray-800 dark:border-gray-700 dark:text-gray-100"
          >
            Dashboard
          </Link>
          {authed ? (
            <>
              <Link
                href={`/${locale}/profile`}
                className="inline-flex h-11 items-center rounded-2xl border border-gray-300 px-4 text-base font-medium text-gray-800 dark:border-gray-700 dark:text-gray-100"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-11 items-center rounded-2xl bg-gray-900 px-4 text-base font-semibold text-white dark:bg-gray-100 dark:text-gray-900"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href={`/${locale}/login`}
              className="inline-flex h-11 items-center rounded-2xl bg-gray-900 px-4 text-base font-semibold text-white dark:bg-gray-100 dark:text-gray-900"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
