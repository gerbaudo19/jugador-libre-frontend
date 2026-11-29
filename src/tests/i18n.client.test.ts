import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { normalizeLocale } from '../i18n/types';
import {
  translatePosition,
  translateFoot,
  translateCompensation,
  translateOfferType,
  translateJobStatus,
  translateApplicationStatus,
  translateScoutType,
  translateStaffDepartment,
  translateArticleCategory,
} from '../i18n/football-taxonomy';
import { formatDateLongAR, formatDateShortAR, formatDateTimeAR } from '../utils/date';
import { ARTICLES } from '../data/articles';
import { ARTICLES_EN_META } from '../data/articles-en-meta';
import { ARTICLES_EN_CONTENT } from '../data/articles-en-content';

describe('FRONTEND - Internacionalización Bilingüe Español (ES) / Inglés (EN)', () => {
  it('Normaliza códigos de idioma soportados con fallback seguro a español', () => {
    assert.equal(normalizeLocale('en'), 'en');
    assert.equal(normalizeLocale('en-US'), 'en');
    assert.equal(normalizeLocale('es'), 'es');
    assert.equal(normalizeLocale('es-AR'), 'es');
    assert.equal(normalizeLocale(undefined), 'es');
    assert.equal(normalizeLocale('fr'), 'es');
  });

  it('Traduce posiciones de campo y cargos de cuerpo técnico sin mutar valores en ES', () => {
    assert.equal(translatePosition('Delantero Centro', 'es'), 'Delantero Centro');
    assert.equal(translatePosition('Delantero Centro', 'en'), 'Center Forward / Striker (ST)');
    assert.equal(translatePosition('Arquero', 'en'), 'Goalkeeper (GK)');
    assert.equal(
      translatePosition('Director Técnico (DT) / Entrenador Principal', 'en'),
      'Head Coach / Manager'
    );
  });

  it('Traduce pierna hábil, compensación, tipos de convocatoria, estados ATS y departamentos staff', () => {
    assert.equal(translateFoot('Izquierda', 'en'), 'Left');
    assert.equal(translateFoot('Ambidiestro', 'en'), 'Two-footed');
    assert.equal(translateCompensation('viaticos', 'en')?.label, 'Travel & Expenses Covered');
    assert.equal(translateOfferType('prueba', 'en', true), 'Open Trial');
    assert.equal(translateJobStatus('active', 'en'), 'Active');
    assert.equal(translateApplicationStatus('preseleccionado', 'en').label, 'Shortlisted');
    assert.equal(translateScoutType('club', 'en').label, 'Official Football Club');
    assert.equal(translateStaffDepartment('cuerpo-medico', 'en').shortName, 'Medical Staff');
    assert.equal(translateArticleCategory('Pruebas y Captación', 'en'), 'Trials & Scouting');
  });

  it('Formatea fechas largas, cortas y horarios según el idioma activo (ES / EN)', () => {
    assert.equal(formatDateLongAR('2026-12-23', '', 'es'), '23 de diciembre de 2026');
    assert.equal(formatDateLongAR('2026-12-23', '', 'en'), 'December 23, 2026');
    assert.equal(formatDateShortAR('2026-10-29', '', 'en'), 'Oct 29, 2026');
    assert.equal(formatDateTimeAR('2026-11-28T21:30:00.000Z', '', 'en'), '28/11/2026 · 18:30');
  });

  it('Garantiza que el 100% de los artículos editoriales (61/61) cuentan con título, resumen y contenido completo en inglés', () => {
    assert.ok(ARTICLES.length >= 61, `Se esperaban al menos 61 artículos, hay ${ARTICLES.length}`);

    for (const art of ARTICLES) {
      const meta = ARTICLES_EN_META[art.slug];
      assert.ok(meta, `Falta ARTICLES_EN_META para el slug: ${art.slug}`);
      assert.ok(meta.title && meta.title.length > 15, `Título EN inválido en ${art.slug}`);
      assert.notEqual(meta.title, art.title, `Título EN no fue traducido en ${art.slug}`);
      assert.ok(meta.description && meta.description.length > 40, `Descripción EN inválida en ${art.slug}`);
      assert.ok(meta.author && meta.author.length > 5, `Autor EN inválido en ${art.slug}`);

      const content = ARTICLES_EN_CONTENT[art.slug];
      assert.ok(content, `Falta ARTICLES_EN_CONTENT para el slug: ${art.slug}`);
      assert.ok(
        content.trim().startsWith('# '),
        `Contenido EN de ${art.slug} debe iniciar con encabezado Markdown H1`
      );
      assert.ok(
        content.length >= 600,
        `Contenido EN demasiado corto (${content.length} chars) en ${art.slug}`
      );
      assert.notEqual(content, art.content, `Contenido EN idéntico al español en ${art.slug}`);
    }
  });

  it('Evita botón duplicado de Admin en NavigationBar (muestra un único acceso a /admin)', () => {
    const navPath = path.resolve(__dirname, '../components/layout/NavigationBar.tsx');
    const navSource = fs.readFileSync(navPath, 'utf8');
    assert.ok(
      navSource.includes("user?.role !== 'admin'"),
      'NavigationBar debe ocultar el pill secundario de perfil cuando user.role === admin'
    );
  });
});
