import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  Locale,
  NON_DEFAULT_LOCALES,
  stripLocaleFromPathname,
} from './i18n/types';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const { locale: pathLocale, pathname: strippedPathname } = stripLocaleFromPathname(pathname);
  const isPrefixedLocale = pathLocale !== DEFAULT_LOCALE;

  let activeLocale: Locale = pathLocale;
  if (!isPrefixedLocale) {
    const qLang = searchParams.get('lang');
    if (qLang && NON_DEFAULT_LOCALES.includes(qLang as Locale)) {
      activeLocale = qLang as Locale;
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-jl-locale', activeLocale);

  if (isPrefixedLocale) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = strippedPathname;
    const response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    response.cookies.set(LOCALE_COOKIE, activeLocale, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    });
    return response;
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|ads\\.txt|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt|ai\\.json|manifest\\.json|uploads/|.*\\..*).*)',
  ],
};
