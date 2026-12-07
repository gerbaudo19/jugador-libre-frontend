import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ARTICLES } from '../data/articles';
import { localizePathname, stripLocaleFromPathname } from '../i18n/types';
import { buildLanguageAlternates } from '../i18n/seo';
import { isAdAllowedOnPathname } from '../lib/adsense';

describe('🔍 SEO & GOOGLE SEARCH CONSOLE REMEDIATION SUITE', () => {
  const frontendRoot = process.cwd();
  const appDir = path.join(frontendRoot, 'src', 'app');

  it('Redirige permanentemente (301) www.jugadorlibre.com hacia https://jugadorlibre.com en next.config.js', () => {
    const nextConfig = fs.readFileSync(path.join(frontendRoot, 'next.config.js'), 'utf8');
    assert.match(nextConfig, /www\.jugadorlibre\.com/);
    assert.match(nextConfig, /statusCode:\s*301/);
    assert.match(nextConfig, /https:\/\/jugadorlibre\.com\/:path\*/);
  });

  it('Corrige JobPosting JSON-LD para Google for Jobs: Organization válida, icon-512.png existente, postalCode, baseSalary y notFound() HTTP 404', () => {
    const jobPage = fs.readFileSync(path.join(appDir, 'empleos', '[id]', 'page.tsx'), 'utf8');
    assert.doesNotMatch(
      jobPage,
      /hiringOrganization:\s*\{[\s\S]*?'@type':\s*'SportsOrganization'/,
      'hiringOrganization no debe usar SportsOrganization porque Google for Jobs lo rechaza'
    );
    assert.match(jobPage, /hiringOrganization:\s*\{[\s\S]*?'@type':\s*'Organization'/);
    assert.match(jobPage, /postalCode:/);
    assert.match(jobPage, /baseSalary:/);
    assert.match(jobPage, /icon-512\.png/);
    assert.doesNotMatch(jobPage, /\/logo\.png/);
    assert.match(jobPage, /notFound\(\)/);

    assert.equal(
      fs.existsSync(path.join(frontendRoot, 'public', 'icon-512.png')),
      true,
      'El logo referenciado /icon-512.png debe existir físicamente en public/'
    );
  });

  it('Elimina la herencia accidental de canonical: "/" en layout.tsx y exige canonical propio en cada ruta pública', () => {
    const layoutSource = fs.readFileSync(path.join(appDir, 'layout.tsx'), 'utf8');
    assert.doesNotMatch(
      layoutSource,
      /canonical:\s*['"]\/['"]/,
      'layout.tsx no debe fijar canonical "/" heredable por rutas hijas'
    );

    const routesWithCanonical = [
      path.join(appDir, 'page.tsx'),
      path.join(appDir, 'empleos', 'page.tsx'),
      path.join(appDir, 'empleos', '[id]', 'page.tsx'),
      path.join(appDir, 'jugadores', 'page.tsx'),
      path.join(appDir, 'profesionales', 'page.tsx'),
      path.join(appDir, 'articulos', 'page.tsx'),
      path.join(appDir, 'articulos', '[slug]', 'page.tsx'),
      path.join(appDir, 'perfil', '[id]', 'page.tsx'),
      path.join(appDir, 'club', '[id]', 'page.tsx'),
      path.join(appDir, 'donar', 'page.tsx'),
    ];

    for (const file of routesWithCanonical) {
      const src = fs.readFileSync(file, 'utf8');
      assert.match(src, /canonical:/, `Falta alternates.canonical propio en ${file}`);
    }
  });

  it('Inyecta Person + VideoObject JSON-LD y notFound() en /perfil/[id] e incluye perfiles y clubes en sitemap.ts', () => {
    const perfilPage = fs.readFileSync(path.join(appDir, 'perfil', '[id]', 'page.tsx'), 'utf8');
    assert.match(perfilPage, /'@type':\s*'Person'/);
    assert.match(perfilPage, /'@type':\s*'VideoObject'/);
    assert.match(perfilPage, /thumbnailUrl:/);
    assert.match(perfilPage, /embedUrl:/);
    assert.match(perfilPage, /notFound\(\)/);

    const sitemapSrc = fs.readFileSync(path.join(appDir, 'sitemap.ts'), 'utf8');
    assert.match(sitemapSrc, /\/perfil\//);
    assert.match(sitemapSrc, /\/club\//);
  });

  it('Utiliza la cuenta oficial https://www.instagram.com/jugadorlibre.arg/ sin referencias antiguas a futbollibre.arg', () => {
    const filesToCheck = [
      path.join(appDir, 'layout.tsx'),
      path.join(appDir, 'ayuda', 'AyudaClientView.tsx'),
      path.join(frontendRoot, 'src', 'components', 'layout', 'FooterSection.tsx'),
      path.join(frontendRoot, 'src', 'components', 'social', 'SocialShareModal.tsx'),
    ];

    for (const file of filesToCheck) {
      const src = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(src, /futbollibre\.arg/, `Referencia antigua detectada en ${file}`);
      assert.match(src, /jugadorlibre\.arg/, `Falta jugadorlibre.arg en ${file}`);
    }
  });

  it('Garantiza meta descriptions completas sin cortes "..." en artículos, sitemap determinista y país dinámico en JobPosting', () => {
    const truncated = ARTICLES.filter((a) => a.description.endsWith('...'));
    assert.equal(truncated.length, 0, 'Ningún artículo debe tener description truncada con "..."');

    const sitemapSrc = fs.readFileSync(path.join(appDir, 'sitemap.ts'), 'utf8');
    assert.match(sitemapSrc, /STATIC_LAST_MODIFIED/);
    assert.match(sitemapSrc, /primary_position/);

    const jobPage = fs.readFileSync(path.join(appDir, 'empleos', '[id]', 'page.tsx'), 'utf8');
    assert.match(jobPage, /resolveCountryCode/);
    assert.match(jobPage, /job\.status === 'active'/);
  });

  it('Soporta rutas multi-idioma escalables (/en/...) con canonical auto-referenciado, hreflang y guardas de AdSlot', () => {
    assert.deepEqual(stripLocaleFromPathname('/en'), { locale: 'en', pathname: '/' });
    assert.deepEqual(stripLocaleFromPathname('/en/articulos/mi-nota'), {
      locale: 'en',
      pathname: '/articulos/mi-nota',
    });
    assert.deepEqual(stripLocaleFromPathname('/empleos'), { locale: 'es', pathname: '/empleos' });

    assert.equal(localizePathname('/empleos', 'es'), '/empleos');
    assert.equal(localizePathname('/empleos', 'en'), '/en/empleos');
    assert.equal(localizePathname('/', 'en'), '/en');

    const enAlt = buildLanguageAlternates('/articulos', 'en', 'https://jugadorlibre.com');
    assert.equal(enAlt.canonical, 'https://jugadorlibre.com/en/articulos');
    assert.equal(enAlt.languages.es, 'https://jugadorlibre.com/articulos');
    assert.equal(enAlt.languages.en, 'https://jugadorlibre.com/en/articulos');
    assert.equal(enAlt.languages['x-default'], 'https://jugadorlibre.com/articulos');

    assert.equal(isAdAllowedOnPathname('/en/empleos'), true);
    assert.equal(isAdAllowedOnPathname('/en/perfil/123'), false);
    assert.equal(isAdAllowedOnPathname('/en/admin'), false);
  });

  it('Elimina referencias legacy ?lang=en en alternates y consolida ?lang= via 301 en middleware.ts', () => {
    const publicRoutes = [
      path.join(appDir, 'club', '[id]', 'page.tsx'),
      path.join(appDir, 'perfil', '[id]', 'page.tsx'),
      path.join(appDir, 'donar', 'page.tsx'),
      path.join(appDir, 'terminos', 'page.tsx'),
      path.join(appDir, 'privacidad', 'page.tsx'),
      path.join(appDir, 'empleos', '[id]', 'page.tsx'),
      path.join(appDir, 'articulos', '[slug]', 'page.tsx'),
    ];

    for (const file of publicRoutes) {
      const src = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(src, /\?lang=/, `Referencia legacy ?lang= detectada en ${file}`);
      assert.match(src, /buildLanguageAlternates/, `Falta buildLanguageAlternates en ${file}`);
    }

    const middlewareSrc = fs.readFileSync(path.join(frontendRoot, 'src', 'middleware.ts'), 'utf8');
    assert.match(middlewareSrc, /NextResponse\.redirect\(redirectUrl,\s*301\)/);
  });
});
