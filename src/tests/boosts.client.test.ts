import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isAdAllowedOnPathname } from '../lib/adsense';

describe('⭐ TOP 15 DESTACADOS (1.ª PÁGINA) — FRONTEND SUITE', () => {
  const frontendRoot = process.cwd();
  const srcDir = path.join(frontendRoot, 'src');

  it('Bloquea anuncios de AdSense / Red Directa en la pasarela de pago /destacar (ES y EN)', () => {
    assert.equal(isAdAllowedOnPathname('/destacar'), false);
    assert.equal(isAdAllowedOnPathname('/en/destacar'), false);
    assert.equal(isAdAllowedOnPathname('/destacar?boost_id=123'), false);
  });

  it('Expone cliente API boostsApi y página /destacar con Suspense, cupos de 15 plazas y Mercado Pago', () => {
    const apiSrc = fs.readFileSync(path.join(srcDir, 'lib', 'api.ts'), 'utf8');
    assert.match(apiSrc, /boostsApi/);
    assert.match(apiSrc, /'\.\/api\/boosts'/);

    const boostsApiSrc = fs.readFileSync(path.join(srcDir, 'lib', 'api', 'boosts.ts'), 'utf8');
    assert.match(boostsApiSrc, /\/boosts\/plans/);
    assert.match(boostsApiSrc, /\/boosts\/checkout/);
    assert.match(boostsApiSrc, /\/boosts\/verify/);
    assert.match(boostsApiSrc, /\/boosts\/admin\/list/);
    assert.match(boostsApiSrc, /\/boosts\/admin\/manual/);

    const destacarPagePath = path.join(srcDir, 'app', 'destacar', 'page.tsx');
    assert.equal(fs.existsSync(destacarPagePath), true, 'Debe existir src/app/destacar/page.tsx');
    const destacarSrc = fs.readFileSync(destacarPagePath, 'utf8');
    assert.match(destacarSrc, /<Suspense/);
    assert.match(destacarSrc, /boostsApi\.getPlans/);
    assert.match(destacarSrc, /boostsApi\.createCheckout/);
    assert.match(destacarSrc, /boostsApi\.verifyOrder/);
    for (const dir of ['empleos', 'jugadores', 'jugadoras', 'profesionales']) {
      assert.match(destacarSrc, new RegExp(dir));
    }
  });

  it('Integra insignias ★ Destacado y CTAs hacia /destacar en los 4 directorios públicos', () => {
    const jobCardSrc = fs.readFileSync(
      path.join(srcDir, 'components', 'jobs', 'JobCard.tsx'),
      'utf8'
    );
    assert.match(jobCardSrc, /badge-featured-job/);
    assert.match(jobCardSrc, /job\.isFeatured/);

    const empleosSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'empleos', 'EmpleosExploradorClient.tsx'),
      'utf8'
    );
    assert.match(empleosSrc, /href="\/destacar"/);
    assert.match(empleosSrc, /cta-boost-empleos/);

    const jugadoresSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'jugadores', 'JugadoresClientView.tsx'),
      'utf8'
    );
    assert.match(jugadoresSrc, /badge-featured-player/);
    assert.match(jugadoresSrc, /p\.is_featured/);
    assert.match(jugadoresSrc, /href="\/destacar"/);

    const profesionalesSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'profesionales', 'ProfesionalesClientView.tsx'),
      'utf8'
    );
    assert.match(profesionalesSrc, /badge-featured-staff/);
    assert.match(profesionalesSrc, /staff\.is_featured/);
    assert.match(profesionalesSrc, /href="\/destacar"/);
  });

  it('Integra accesos rápidos en fichas CV, wizards, /club/mis-busquedas y pestañas WAI-ARIA en /admin/publicidad', () => {
    const digitalCvSrc = fs.readFileSync(
      path.join(srcDir, 'components', 'cv', 'DigitalCvCard.tsx'),
      'utf8'
    );
    assert.match(digitalCvSrc, /badge-cv-featured/);
    assert.match(digitalCvSrc, /btn-boost-own-profile/);

    const staffCvSrc = fs.readFileSync(
      path.join(srcDir, 'components', 'cv', 'StaffCvCard.tsx'),
      'utf8'
    );
    assert.match(staffCvSrc, /badge-staff-cv-featured/);
    assert.match(staffCvSrc, /btn-boost-own-staff-profile/);

    const clubMisBusquedasSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'club', 'mis-busquedas', 'page.tsx'),
      'utf8'
    );
    assert.match(clubMisBusquedasSrc, /\/destacar\?jobId=\$\{job\.id\}/);

    const adminPubSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'admin', 'publicidad', 'page.tsx'),
      'utf8'
    );
    assert.match(adminPubSrc, /role="tablist"/);
    assert.match(adminPubSrc, /role="tab"/);
    assert.match(adminPubSrc, /role="tabpanel"/);
    assert.match(adminPubSrc, /boostsApi\.adminList/);
    assert.match(adminPubSrc, /boostsApi\.adminCreateManual/);
  });
});
