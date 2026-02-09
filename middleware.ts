import { NextRequest, NextResponse } from 'next/server';

const locales = ['en', 'ru', 'ka', 'tr', 'kz'] as const;
const defaultLocale = 'en';

function isSupportedLocale(value: string): value is (typeof locales)[number] {
  return (locales as readonly string[]).includes(value);
}

function getLocale(request: NextRequest): (typeof locales)[number] {
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value ?? '';
  if (isSupportedLocale(cookieLocale)) return cookieLocale;

  const acceptLanguage = request.headers.get('accept-language') || '';
  const lang = acceptLanguage.split(',')[0]?.toLowerCase() || '';
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('ka')) return 'ka';
  if (lang.startsWith('tr')) return 'tr';
  if (lang.startsWith('kk') || lang.startsWith('kz')) return 'kz';
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const hasLocale = locales.some((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  if (!hasLocale) {
    const locale = getLocale(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  const currentLocale = pathname.split('/')[1] ?? defaultLocale;
  const response = NextResponse.next();
  if (isSupportedLocale(currentLocale)) {
    response.cookies.set('NEXT_LOCALE', currentLocale, { path: '/' });
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
