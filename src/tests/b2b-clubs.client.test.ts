import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isAdAllowedOnPathname } from '../lib/adsense';
import {
  PLAYER_POSITION_HUBS,
  getPlayerPositionHubBySlug,
} from '../data/player-position-hubs';

describe('🏟️ CRECIMIENTO B2B: /para-clubes, /clubes, /jugadores/[posicion], 1-STEP Y SHORTLISTS', () => {
  const srcDir = path.join(process.cwd(), 'src');

  it('Bloquea anuncios externos en /para-clubes y en carpetas compartibles /shortlist/[slug]', () => {
    assert.equal(isAdAllowedOnPathname('/para-clubes'), false);
    assert.equal(isAdAllowedOnPathname('/en/para-clubes'), false);
    assert.equal(isAdAllowedOnPathname('/shortlist/terna-arqueros-123'), false);
    assert.equal(isAdAllowedOnPathname('/en/shortlist/terna-arqueros-123'), false);
  });

  it('Expone landing B2B /para-clubes y directorio público /clubes con JSON-LD, BreadcrumbTrail y <search>', () => {
    const paraClubesPath = path.join(srcDir, 'app', 'para-clubes', 'page.tsx');
    assert.equal(fs.existsSync(paraClubesPath), true);
    const paraClubesSrc = fs.readFileSync(paraClubesPath, 'utf8');
    assert.match(paraClubesSrc, /'@type':\s*'Service'/);
    assert.match(paraClubesSrc, /'@type':\s*'FAQPage'/);
    assert.match(paraClubesSrc, /BreadcrumbTrail/);
    assert.match(paraClubesSrc, /cta-b2b-register-club/);

    const clubesPagePath = path.join(srcDir, 'app', 'clubes', 'page.tsx');
    const clubesClientPath = path.join(srcDir, 'app', 'clubes', 'ClubesDirectoryClient.tsx');
    assert.equal(fs.existsSync(clubesPagePath), true);
    assert.equal(fs.existsSync(clubesClientPath), true);

    const clubesPageSrc = fs.readFileSync(clubesPagePath, 'utf8');
    const clubesClientSrc = fs.readFileSync(clubesClientPath, 'utf8');
    assert.match(clubesPageSrc, /'@type':\s*'ItemList'/);
    assert.match(clubesClientSrc, /<search\b/);
    assert.match(clubesClientSrc, /htmlFor="club-search-q"/);
  });

  it('Define los 8 hubs SEO /jugadores/[posicion] y los incluye junto con /clubes y /para-clubes en sitemap.ts', () => {
    const expectedSlugs = [
      'arqueros',
      'defensores',
      'laterales',
      'volantes',
      'delanteros',
      'sub-20',
      'sub-18',
      'pasaporte-ue',
    ];
    assert.equal(PLAYER_POSITION_HUBS.length, expectedSlugs.length);
    for (const slug of expectedSlugs) {
      assert.ok(getPlayerPositionHubBySlug(slug), `Falta hub ${slug}`);
    }

    const posPagePath = path.join(srcDir, 'app', 'jugadores', '[posicion]', 'page.tsx');
    assert.equal(fs.existsSync(posPagePath), true);
    const posPageSrc = fs.readFileSync(posPagePath, 'utf8');
    assert.match(posPageSrc, /notFound\(\)/);
    assert.match(posPageSrc, /'@type':\s*'ItemList'/);
    assert.match(posPageSrc, /BreadcrumbTrail/);

    const sitemapSrc = fs.readFileSync(path.join(srcDir, 'app', 'sitemap.ts'), 'utf8');
    assert.match(sitemapSrc, /PLAYER_POSITION_HUBS/);
    assert.match(sitemapSrc, /\/clubes/);
    assert.match(sitemapSrc, /\/para-clubes/);
    assert.match(sitemapSrc, /\/scouts\/directory/);
  });

  it('Permite publicar en 1 paso en /empleos/nueva sin bloqueo previo y habilita carpetas compartibles PDF en /shortlist/[slug]', () => {
    const nuevaSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'empleos', 'nueva', 'page.tsx'),
      'utf8'
    );
    assert.match(nuevaSrc, /inline-club-setup-fieldset/);
    assert.match(nuevaSrc, /scoutApi\.saveProfile/);
    assert.doesNotMatch(
      nuevaSrc,
      /\/wizard\/perfil-institucional\?next=\/empleos\/nueva/,
      'No debe redirigir a un muro bloqueante previo'
    );

    const shortlistPageSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'shortlist', '[slug]', 'page.tsx'),
      'utf8'
    );
    const shortlistClientSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'shortlist', '[slug]', 'ShortlistViewClient.tsx'),
      'utf8'
    );
    assert.match(shortlistPageSrc, /index:\s*false/);
    assert.match(shortlistClientSrc, /window\.print\(\)/);

    const jugadoresClientSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'jugadores', 'JugadoresClientView.tsx'),
      'utf8'
    );
    const profClientSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'profesionales', 'ProfesionalesClientView.tsx'),
      'utf8'
    );
    assert.match(jugadoresClientSrc, /ShortlistToggleButton/);
    assert.match(jugadoresClientSrc, /ShortlistTray/);
    assert.match(profClientSrc, /ShortlistToggleButton/);
    assert.match(profClientSrc, /ShortlistTray/);
  });
});
