'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { supabase } from '../lib/supabaseClient';

export default function Header() {
  const router = useRouter();

  const pathname = usePathname() || '/en';
  const parts = pathname.split('/').filter(Boolean);
  const locale = parts[0] || 'en';

  const homePath = `/${locale}/dashboard?tab=loads`;
  const loginPath = `/${locale}/login`;
  const dashboardPath = `/${locale}/dashboard?tab=loads`;

  const [authed, setAuthed] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      setAuthed(!!data?.user);
    }

    init();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthed(!!session?.user);
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    router.replace(loginPath);
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 shadow-md backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-center justify-between gap-3">
          <Link href={homePath} className="text-xl font-bold tracking-tight text-white">
            GeoCargo
          </Link>

          <div className="flex items-center gap-2 sm:hidden">
            <ThemeToggle />
            {!authed ? (
              <Link
                href={loginPath}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
              >
                Log in
              </Link>
            ) : (
              <>
                <Link
                  href={dashboardPath}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
          <LanguageSwitcher />

          <div className="hidden items-center gap-2 sm:flex">
            <ThemeToggle />
            {!authed ? (
              <Link
                href={loginPath}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
              >
                Log in
              </Link>
            ) : (
              <>
                <Link
                  href={dashboardPath}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-zinc-800 transition duration-150 active:scale-95"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

