import { NextRequest, NextResponse } from "next/server";

const locales = ["en", "ru", "ka", "tr", "kz"] as const;
const defaultLocale = "en";

function getLocale(request: NextRequest) {
  // 1) cookie
  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  if (cookieLocale && locales.includes(cookieLocale as any)) return cookieLocale;

  // 2) Accept-Language (очень грубо, но ок для MVP)
  const header = request.headers.get("accept-language") || "";
  const lang = header.split(",")[0]?.toLowerCase() || "";
  if (lang.startsWith("ru")) return "ru";
  if (lang.startsWith("ka")) return "ka";
  if (lang.startsWith("tr")) return "tr";
  if (lang.startsWith("kk") || lang.startsWith("kz")) return "kz";
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // пропускаем next/static, api, файлы
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

  // если нет /en|/ru|/ka|/tr → редиректим
  if (!hasLocale) {
    const locale = getLocale(request);
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  // если есть локаль — сохраняем в cookie
  const currentLocale = pathname.split("/")[1];
  const res = NextResponse.next();
  if (locales.includes(currentLocale as any)) {
    res.cookies.set("NEXT_LOCALE", currentLocale, { path: "/" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
