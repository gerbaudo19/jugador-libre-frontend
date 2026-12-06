import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  normalizeAdsenseClientId,
  extractPublisherId,
  buildAdsTxtContent,
  isAdAllowedOnPathname,
  normalizeAdsterraKey,
  resolveActiveAdProvider,
  buildAdsterraScriptSrc,
} from '../lib/adsense';
import { getArticleBySlug } from '../data/articles';

describe('💰 MONETIZACIÓN NO INVASIVA — GOOGLE ADSENSE & ZERO-CLS SUITE', () => {
  const frontendRoot = process.cwd();
  const appDir = path.join(frontendRoot, 'src', 'app');

  it('Normaliza y valida correctamente NEXT_PUBLIC_ADSENSE_CLIENT_ID descartando vacíos y placeholders', () => {
    assert.equal(normalizeAdsenseClientId(undefined), null);
    assert.equal(normalizeAdsenseClientId(''), null);
    assert.equal(normalizeAdsenseClientId('   '), null);
    assert.equal(normalizeAdsenseClientId('ca-pub-XXXXXXXXXXXXXXXX'), null);
    assert.equal(normalizeAdsenseClientId('pub-0000000000000000'), null);
    assert.equal(normalizeAdsenseClientId('invalid-id'), null);

    assert.equal(
      normalizeAdsenseClientId('ca-pub-1234567890123456'),
      'ca-pub-1234567890123456'
    );
    assert.equal(
      normalizeAdsenseClientId('  pub-1234567890123456  '),
      'ca-pub-1234567890123456'
    );
    assert.equal(
      extractPublisherId('ca-pub-1234567890123456'),
      'pub-1234567890123456'
    );
  });

  it('Genera contenido IAB válido en /ads.txt tanto antes como después de configurar el Publisher ID', () => {
    const pendingTxt = buildAdsTxtContent('');
    assert.match(pendingTxt, /^# Jugador Libre/);
    assert.doesNotMatch(pendingTxt, /pub-0000/);

    const activeTxt = buildAdsTxtContent('ca-pub-9876543210987654');
    assert.equal(
      activeTxt,
      'google.com, pub-9876543210987654, DIRECT, f08c47fec0942fa0\n'
    );

    const routePath = path.join(appDir, 'ads.txt', 'route.ts');
    assert.equal(fs.existsSync(routePath), true, 'Debe existir src/app/ads.txt/route.ts');
    const routeSrc = fs.readFileSync(routePath, 'utf8');
    assert.match(routeSrc, /text\/plain/);

    const robotsSrc = fs.readFileSync(path.join(appDir, 'robots.ts'), 'utf8');
    assert.match(robotsSrc, /'\/ads\.txt'/);
    assert.match(robotsSrc, /Mediapartners-Google/);
  });

  it('Bloquea anuncios en fichas QR (/perfil, /club), formularios y paneles privados', () => {
    const forbiddenPaths = [
      '/perfil/jugador-123',
      '/club/club-456',
      '/wizard/ficha-tecnica',
      '/wizard/perfil-institucional',
      '/wizard/staff',
      '/admin',
      '/admin/convocatorias',
      '/login',
      '/registro',
      '/ajustes',
      '/mis-solicitudes',
      '/empleos/nueva',
      '/donar',
    ];

    for (const p of forbiddenPaths) {
      assert.equal(
        isAdAllowedOnPathname(p),
        false,
        `La ruta sensible ${p} NO debe permitir anuncios`
      );
    }

    const allowedPaths = [
      '/',
      '/ayuda',
      '/articulos',
      '/articulos/como-armar-cv-futbolista',
      '/empleos',
      '/empleos/convocatoria-123',
      '/jugadores',
      '/profesionales',
    ];

    for (const p of allowedPaths) {
      assert.equal(
        isAdAllowedOnPathname(p),
        true,
        `La ruta informativa/explorador ${p} debe permitir anuncios`
      );
    }
  });

  it('Garantiza a nivel código fuente que Home, fichas públicas y rutas privadas jamás importen AdSlot', () => {
    const cleanFiles = [
      path.join(appDir, 'page.tsx'),
      path.join(appDir, 'perfil', '[id]', 'page.tsx'),
      path.join(appDir, 'perfil', '[id]', 'PublicProfileShellClient.tsx'),
      path.join(appDir, 'club', '[id]', 'page.tsx'),
      path.join(appDir, 'club', '[id]', 'PublicClubShellClient.tsx'),
      path.join(appDir, 'login', 'LoginClientView.tsx'),
      path.join(appDir, 'registro', 'RegistroClientView.tsx'),
      path.join(appDir, 'ajustes', 'page.tsx'),
      path.join(appDir, 'mis-solicitudes', 'page.tsx'),
      path.join(appDir, 'admin', 'page.tsx'),
      path.join(appDir, 'wizard', 'ficha-tecnica', 'page.tsx'),
      path.join(appDir, 'donar', 'DonarClientView.tsx'),
    ];

    for (const file of cleanFiles) {
      const src = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(
        src,
        /AdSlot/,
        `El archivo protegido ${file} no debe importar ni renderizar AdSlot`
      );
    }
  });

  it('Verifica carga lazyOnload en layout.tsx, contención anti-CLS en AdSlot.tsx y cláusula legal bilingüe en Privacidad', () => {
    const layoutSrc = fs.readFileSync(path.join(appDir, 'layout.tsx'), 'utf8');
    assert.match(layoutSrc, /strategy="lazyOnload"/);
    assert.match(layoutSrc, /google-adsense-account/);
    assert.match(layoutSrc, /wait_for_update/);

    assert.equal(
      buildAdsterraScriptSrc('5f669787783fe5e2e3c2d73f01ed67f7', 'bauval.org/22'),
      'https://bauval.org/22/5f669787783fe5e2e3c2d73f01ed67f7'
    );
    assert.equal(
      buildAdsterraScriptSrc('5f669787783fe5e2e3c2d73f01ed67f7', 'www.highperformanceformat.com'),
      'https://www.highperformanceformat.com/5f669787783fe5e2e3c2d73f01ed67f7/invoke.js'
    );

    const adSlotSrc = fs.readFileSync(
      path.join(frontendRoot, 'src', 'components', 'ads', 'AdSlot.tsx'),
      'utf8'
    );
    assert.match(adSlotSrc, /min-h-\[250px\]/);
    assert.match(adSlotSrc, /min-h-\[100px\]/);
    assert.match(adSlotSrc, /\[contain:layout_style\]/);
    assert.match(adSlotSrc, /return null/);

    const privacidadSrc = fs.readFileSync(
      path.join(appDir, 'privacidad', 'PrivacidadClientView.tsx'),
      'utf8'
    );
    assert.match(privacidadSrc, /Google AdSense/);
    assert.match(privacidadSrc, /https:\/\/adssettings\.google\.com/);
  });

  it('Incluye e indexa los 2 artículos estratégicos (captación 2027 y sostenibilidad diciembre + donaciones) con soporte completo de AdSlot', () => {
    const slugs = [
      'como-encontrar-jugadores-libres-2027-guia-clubes-captacion',
      'comunicado-sostenibilidad-anuncios-diciembre-donaciones-jugador-libre',
    ];

    for (const slug of slugs) {
      const art = getArticleBySlug(slug);
      assert.ok(art, `Debe existir el artículo ${slug}`);
      assert.equal(isAdAllowedOnPathname(`/articulos/${slug}`), true);
      assert.ok(
        art.content.length > 1800,
        `El artículo ${slug} debe superar 1800 caracteres para activar ambos slots In-Article`
      );
      const h2Matches = art.content.match(/^##\s+/gm) || [];
      assert.ok(
        h2Matches.length >= 4,
        `El artículo ${slug} debe tener al menos 4 subtítulos H2 para el slot In-Article intermedio`
      );
    }

    const comunidadArt = getArticleBySlug(
      'comunicado-sostenibilidad-anuncios-diciembre-donaciones-jugador-libre'
    )!;
    assert.match(comunicado_check(comunidadArt.content), /15 y el 25 de diciembre/);
    assert.match(comunidadArt.content, /jugadorlibre\.com\/donar/);
  });

  it('Valida claves de Adsterra, fallback automático y aislamiento srcDoc anti-CLS en AdSlot', () => {
    assert.equal(normalizeAdsterraKey(undefined), null);
    assert.equal(normalizeAdsterraKey(''), null);
    assert.equal(normalizeAdsterraKey('tu_key_aqui'), null);
    assert.equal(normalizeAdsterraKey('00000000000000000000000000000000'), null);
    assert.equal(normalizeAdsterraKey('short'), null);
    assert.equal(
      normalizeAdsterraKey('  a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6  '),
      'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6'
    );

    const prevProvider = process.env.NEXT_PUBLIC_AD_PROVIDER;
    const prevClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    const prevKey = process.env.NEXT_PUBLIC_ADSTERRA_KEY_728X90;

    try {
      delete process.env.NEXT_PUBLIC_AD_PROVIDER;
      delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
      process.env.NEXT_PUBLIC_ADSTERRA_KEY_728X90 = 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6';
      assert.equal(resolveActiveAdProvider(), 'adsterra');

      process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = 'ca-pub-1234567890123456';
      assert.equal(resolveActiveAdProvider(), 'adsense');

      process.env.NEXT_PUBLIC_AD_PROVIDER = 'adsterra';
      assert.equal(resolveActiveAdProvider(), 'adsterra');
    } finally {
      if (prevProvider === undefined) delete process.env.NEXT_PUBLIC_AD_PROVIDER;
      else process.env.NEXT_PUBLIC_AD_PROVIDER = prevProvider;
      if (prevClient === undefined) delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
      else process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID = prevClient;
      if (prevKey === undefined) delete process.env.NEXT_PUBLIC_ADSTERRA_KEY_728X90;
      else process.env.NEXT_PUBLIC_ADSTERRA_KEY_728X90 = prevKey;
    }

    assert.equal(
      buildAdsterraScriptSrc('5f669787783fe5e2e3c2d73f01ed67f7', 'bauval.org/22'),
      'https://bauval.org/22/5f669787783fe5e2e3c2d73f01ed67f7'
    );
    assert.equal(
      buildAdsterraScriptSrc('5f669787783fe5e2e3c2d73f01ed67f7', 'www.highperformanceformat.com'),
      'https://www.highperformanceformat.com/5f669787783fe5e2e3c2d73f01ed67f7/invoke.js'
    );

    assert.equal(
      buildAdsterraScriptSrc('954e4470a821be88f0a686ba0bf9a25b', 'bauval.org/21'),
      'https://bauval.org/21/954e4470a821be88f0a686ba0bf9a25b'
    );

    const adSlotSrc = fs.readFileSync(
      path.join(frontendRoot, 'src', 'components', 'ads', 'AdSlot.tsx'),
      'utf8'
    );
    assert.match(adSlotSrc, /srcDoc=/);
    assert.match(adSlotSrc, /AdsterraIframe/);
    assert.match(adSlotSrc, /AdsterraNativeIframe/);
  });
});

function comunicado_check(text: string): string {
  return text;
}
