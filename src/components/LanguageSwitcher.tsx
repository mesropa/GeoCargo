'use client';

import { useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type Locale = 'en' | 'ru' | 'ka' | 'tr' | 'kz';

const SUPPORTED: Locale[] = ['en', 'ru', 'ka', 'tr', 'kz'];

const FLAGS: Record<Locale, string> = {
  en: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30">
      <clipPath id="t"><path d="M0,0 v30 h60 v-30 z"/></clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169"/>
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="4"/>
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/>
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/>
    </svg>
  `)}`,
  ru: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30">
      <rect width="60" height="10" y="0" fill="#fff"/>
      <rect width="60" height="10" y="10" fill="#0039A6"/>
      <rect width="60" height="10" y="20" fill="#D52B1E"/>
    </svg>
  `)}`,
  ka: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30">
      <rect width="60" height="30" fill="#fff"/>
      <rect x="26" width="8" height="30" fill="#E8112D"/>
      <rect y="11" width="60" height="8" fill="#E8112D"/>
      <rect x="10" y="4" width="4" height="10" fill="#E8112D"/>
      <rect x="8" y="7" width="10" height="4" fill="#E8112D"/>
      <rect x="46" y="4" width="4" height="10" fill="#E8112D"/>
      <rect x="44" y="7" width="10" height="4" fill="#E8112D"/>
      <rect x="10" y="16" width="4" height="10" fill="#E8112D"/>
      <rect x="8" y="19" width="10" height="4" fill="#E8112D"/>
      <rect x="46" y="16" width="4" height="10" fill="#E8112D"/>
      <rect x="44" y="19" width="10" height="4" fill="#E8112D"/>
    </svg>
  `)}`,
  tr: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30">
      <rect width="60" height="30" fill="#E30A17"/>
      <circle cx="24" cy="15" r="9" fill="#fff"/>
      <circle cx="27" cy="15" r="7.2" fill="#E30A17"/>
      <polygon points="36,15 41,16.8 38,12.6 38,17.4 41,13.2" fill="#fff"/>
    </svg>
  `)}`,
  kz: `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30">
      <rect width="60" height="30" fill="#00AFCA"/>
      <circle cx="22" cy="15" r="6" fill="#F9D649"/>
      <polygon fill="#F9D649" points="30,9 31.5,13.5 36,13.5 32.5,16.3 34,20.5 30,18 26,20.5 27.5,16.3 24,13.5 28.5,13.5"/>
    </svg>
  `)}`,
};

function isSupportedLocale(value: string | undefined): value is Locale {
  return !!value && (SUPPORTED as string[]).includes(value);
}

function setLocaleCookie(locale: Locale) {
  try {
    document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {}
}

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname() || '/en';
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentLocale: Locale = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    return isSupportedLocale(parts[0]) ? (parts[0] as Locale) : 'en';
  }, [pathname]);

  const queryString = useMemo(() => {
    const qs = searchParams?.toString();
    return qs ? `?${qs}` : '';
  }, [searchParams]);

  function buildTargetPath(nextLocale: Locale) {
    const segs = pathname.split('/').filter(Boolean);
    const rest = isSupportedLocale(segs[0]) ? segs.slice(1) : segs;
    return '/' + [nextLocale, ...rest].join('/') + queryString;
  }

  function onPick(locale: Locale) {
    setLocaleCookie(locale);
    const target = buildTargetPath(locale);
    startTransition(() => {
      router.push(target);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur-md max-w-[55vw] overflow-x-auto whitespace-nowrap sm:max-w-none sm:overflow-visible">
      {SUPPORTED.map((loc) => {
        const active = loc === currentLocale;
        return (
          <button
            key={loc}
            type="button"
            onClick={() => onPick(loc)}
            disabled={isPending}
            className={[
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition duration-150 active:scale-95 shrink-0',
              active
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-200 hover:bg-zinc-800',
            ].join(' ')}
            title={loc.toUpperCase()}
          >
            <img
              src={FLAGS[loc]}
              alt={`${loc} flag`}
              className="h-4 w-6 rounded-[3px] ring-1 ring-black/10 dark:ring-white/10"
              draggable={false}
            />
            <span className="hidden sm:inline">{loc.toUpperCase()}</span>
          </button>
        );
      })}
    </div>
  );
}
