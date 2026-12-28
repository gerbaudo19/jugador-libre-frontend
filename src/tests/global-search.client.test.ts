import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('🌍 BÚSQUEDA GLOBAL Y RECOLECCIÓN MULTI-PAÍS — FRONTEND SUITE', () => {
  const srcDir = path.join(process.cwd(), 'src');

  it('Cliente jobApi soporta filtros globales (region, birthYear) y endpoints admin de cobertura/harvester', () => {
    const apiSrc = fs.readFileSync(path.join(srcDir, 'lib', 'api', 'scouts-jobs.ts'), 'utf8');
    assert.match(apiSrc, /region\?: string/);
    assert.match(apiSrc, /birthYear\?: number/);
    assert.match(apiSrc, /getGlobalCoverage/);
    assert.match(apiSrc, /runMaintenance/);
    assert.match(apiSrc, /runHarvest/);
    assert.match(apiSrc, /\/jobs\/admin\/coverage/);
    assert.match(apiSrc, /\/jobs\/admin\/maintenance/);
    assert.match(apiSrc, /\/jobs\/admin\/harvest/);
  });

  it('/empleos incluye chips globales por región, hospedaje, verificados, filtro birthYear y visibilidad desktop', () => {
    const empleosSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'empleos', 'EmpleosExploradorClient.tsx'),
      'utf8'
    );
    assert.match(empleosSrc, /chip-region-/);
    assert.match(empleosSrc, /'latam'/);
    assert.match(empleosSrc, /'europe'/);
    assert.match(empleosSrc, /'north_america'/);
    assert.match(empleosSrc, /chip-housing/);
    assert.match(empleosSrc, /chip-verified/);
    assert.match(empleosSrc, /select-birth-year-filter/);
    assert.match(empleosSrc, /md:block/);
    assert.match(empleosSrc, /md:grid/);
  });

  it('/admin/convocatorias incluye tablero de cobertura global y botones de recolección/limpieza', () => {
    const adminConvSrc = fs.readFileSync(
      path.join(srcDir, 'app', 'admin', 'convocatorias', 'page.tsx'),
      'utf8'
    );
    assert.match(adminConvSrc, /admin-harvest-region/);
    assert.match(adminConvSrc, /btn-admin-harvest/);
    assert.match(adminConvSrc, /btn-admin-maintenance/);
    assert.match(adminConvSrc, /getGlobalCoverage/);
  });
});
