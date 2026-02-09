'use client';

import { useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type SetMode = 'replace' | 'push';

export function useUrlState<T extends string>(
  key: string,
  options: {
    allowed?: readonly T[];
    defaultValue: T;
    mode?: SetMode;
  }
) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const value = useMemo<T>(() => {
    const raw = (searchParams?.get(key) || '').toLowerCase();

    if (options.allowed && options.allowed.length) {
      const found = options.allowed.find((x) => x.toLowerCase() === raw);
      return (found ?? options.defaultValue) as T;
    }

    return ((raw || options.defaultValue) as unknown) as T;
  }, [searchParams, key, options.allowed, options.defaultValue]);

  function setValue(next: T, extra?: Record<string, string | null | undefined>) {
    const params = new URLSearchParams(searchParams?.toString() || '');
    params.set(key, next);

    if (extra) {
      for (const [k, v] of Object.entries(extra)) {
        if (v === null || v === undefined || v === '') params.delete(k);
        else params.set(k, String(v));
      }
    }

    const qs = params.toString();
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    const url = `${pathname}${qs ? `?${qs}` : ''}${hash}`;

    const mode: SetMode = options.mode ?? 'replace';
    startTransition(() => {
      if (mode === 'push') router.push(url);
      else router.replace(url);
      router.refresh();
    });
  }

  return { value, setValue, isPending };
}
