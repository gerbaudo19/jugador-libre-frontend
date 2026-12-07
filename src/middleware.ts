import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  Locale,
  NON_DEFAULT_LOCALES,
  SUPPORTED_LOCALES,
  localizePathname,
  stripLocaleFromPathname,
} from './i18n/types';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const { locale: pathLocale, pathname: strippedPathname } = stripLocaleFromPathname(pathname);
  const isPrefixedLocale = pathLocale !== DEFAULT_LOCALE;

  // Consolidar URLs legacy con ?lang=en / ?lang=es mediante 301 permanente hacia /en/... o /...
  const qLang = searchParams.get('lang')?.trim().toLowerCase() as Locale | undefined;
  if (qLang && SUPPORTED_LOCALES.includes(qLang)) {
    const targetLocale: Locale = isPrefixedLocale ? pathLocale : qLang;
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = localizePathname(strippedPathname, targetLocale);
    redirectUrl.searchParams.delete('lang');
    const redirectResponse = NextResponse.redirect(redirectUrl, 301);
    redirectResponse.cookies.set(LOCALE_COOKIE, targetLocale, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    });
    return redirectResponse;
  }

  let activeLocale: Locale = pathLocale;
  if (!isPrefixedLocale && qLang && NON_DEFAULT_LOCALES.includes(qLang)) {
    activeLocale = qLang;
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
