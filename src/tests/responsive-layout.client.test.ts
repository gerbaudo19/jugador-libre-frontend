import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildPaginationWindow } from '../components/common/ResponsivePagination';

describe('📱 RESPONSIVE MULTI-DISPOSITIVO (320px -> 1920px+)', () => {
  const srcDir = path.join(process.cwd(), 'src');

  it('Trunca la paginación con elipsis inteligente sin desbordar en listados grandes', () => {
    assert.deepEqual(buildPaginationWindow(1, 1), [1]);
    assert.deepEqual(buildPaginationWindow(3, 6), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual(buildPaginationWindow(1, 18), [1, 2, 'ellipsis', 18]);
    assert.deepEqual(buildPaginationWindow(9, 18), [1, 'ellipsis', 8, 9, 10, 'ellipsis', 18]);
    assert.deepEqual(buildPaginationWindow(18, 18), [1, 'ellipsis', 17, 18]);
    for (let p = 1; p <= 25; p++) {
      assert.equal(buildPaginationWindow(p, 25).length <= 7, true);
    }
  });

  it('Previene auto-zoom de iOS (16px incluyendo input[type="search"]) y define @container queries y safe-area en globals.css', () => {
    const css = fs.readFileSync(path.join(srcDir, 'app', 'globals.css'), 'utf8');
    assert.match(css, /@media\s*\(max-width:\s*768px\),\s*\(pointer:\s*coarse\)/);
    assert.match(css, /input\[type="search"\]/);
    assert.match(css, /scroll-padding-bottom:\s*calc\(/);
    assert.match(css, /text-wrap:\s*balance/);
    assert.match(css, /\.scrollbar-none/);
    assert.match(css, /@container\s+jl-card/);
    assert.match(css, /@container\s+jl-table/);
  });

  it('Evita colisión en tablets (768px-1279px), corrige top-18 y usa 100dvh + safe-area en NavigationBar', () => {
    const nav = fs.readFileSync(
      path.join(srcDir, 'components', 'layout', 'NavigationBar.tsx'),
      'utf8'
    );
    assert.equal(nav.includes('top-18'), false, 'No debe contener clase inválida top-18');
    assert.match(nav, /hidden xl:flex/);
    assert.match(nav, /flex xl:hidden/);
    assert.match(nav, /100dvh/);
    assert.match(nav, /safe-area-inset-bottom/);
    assert.match(nav, /aria-current=/);
  });

  it('Aplica ResponsivePagination, tarjetas @container y ShortlistTray con safe-area en todos los directorios', () => {
    const directories = [
      path.join(srcDir, 'app', 'jugadores', 'JugadoresClientView.tsx'),
      path.join(srcDir, 'app', 'profesionales', 'ProfesionalesClientView.tsx'),
      path.join(srcDir, 'app', 'empleos', 'EmpleosExploradorClient.tsx'),
    ];
    for (const file of directories) {
      const src = fs.readFileSync(file, 'utf8');
      assert.match(src, /ResponsivePagination/);
    }

    const cardFiles = [
      path.join(srcDir, 'app', 'jugadores', 'JugadoresClientView.tsx'),
      path.join(srcDir, 'app', 'profesionales', 'ProfesionalesClientView.tsx'),
      path.join(srcDir, 'app', 'clubes', 'ClubesDirectoryClient.tsx'),
      path.join(srcDir, 'components', 'jobs', 'JobCard.tsx'),
    ];
    for (const file of cardFiles) {
      const src = fs.readFileSync(file, 'utf8');
      assert.match(src, /jl-card-cq/);
    }

    const tray = fs.readFileSync(
      path.join(srcDir, 'components', 'scouting', 'ShortlistTray.tsx'),
      'utf8'
    );
    assert.match(tray, /safe-area-inset-bottom/);
    assert.match(tray, /100dvh/);
  });

  it('Usa regiones accesibles tabIndex=0 en tablas y unidades dinámicas dvh en todos los modales y drawers', () => {
    const tableFiles = [
      path.join(srcDir, 'app', 'shortlist', '[slug]', 'ShortlistViewClient.tsx'),
      path.join(srcDir, 'app', 'admin', 'publicidad', 'page.tsx'),
      path.join(srcDir, 'app', 'pruebas', '[pais]', 'page.tsx'),
      path.join(srcDir, 'app', 'club', 'mis-busquedas', 'page.tsx'),
      path.join(srcDir, 'app', 'articulos', '[slug]', 'ArticleDetailClient.tsx'),
    ];
    for (const file of tableFiles) {
      const src = fs.readFileSync(file, 'utf8');
      assert.match(src, /role="region"/);
      assert.match(src, /tabIndex=\{0\}/);
    }

    const modalFiles = [
      path.join(srcDir, 'components', 'cv', 'QrCodeBadge.tsx'),
      path.join(srcDir, 'components', 'cv', 'StoryImageGeneratorModal.tsx'),
      path.join(srcDir, 'components', 'jobs', 'CandidateDrawer.tsx'),
      path.join(srcDir, 'components', 'jobs', 'TrialPrintSheetModal.tsx'),
      path.join(srcDir, 'components', 'jobs', 'ApplyModal.tsx'),
      path.join(srcDir, 'components', 'jobs', 'JobAlertModal.tsx'),
      path.join(srcDir, 'components', 'jobs', 'JobShareModal.tsx'),
      path.join(srcDir, 'components', 'layout', 'AvatarUploadModal.tsx'),
      path.join(srcDir, 'components', 'social', 'SocialShareModal.tsx'),
    ];
    for (const file of modalFiles) {
      const src = fs.readFileSync(file, 'utf8');
      assert.match(src, /\d+dvh/, `El modal/drawer ${path.basename(file)} debe usar unidades dvh`);
    }
  });
});
