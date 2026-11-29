import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateAR,
  formatDateLongAR,
  formatDateShortAR,
  formatDateTimeAR,
  toDateInputValue,
  sanitizeIsoDatesInText,
  cleanDisplayCity,
} from '../utils/date';

describe('FRONTEND - Formateo Universal de Fechas y Horarios (Anti-ISO Crudo)', () => {
  it('Formatea timestamps ISO con desfase UTC-3 (2011-01-04T03:00:00.000Z) como DD/MM/YYYY sin perder un día', () => {
    assert.equal(formatDateAR('2011-01-04T03:00:00.000Z'), '04/01/2011');
    assert.equal(formatDateAR('2011-01-04T00:00:00.000Z'), '04/01/2011');
    assert.equal(formatDateAR('2011-01-04'), '04/01/2011');
  });

  it('Formatea fechas largas y cortas en español sin desfase horario', () => {
    assert.equal(formatDateLongAR('2011-01-04T03:00:00.000Z'), '4 de enero de 2011');
    assert.equal(formatDateLongAR('2026-12-23'), '23 de diciembre de 2026');
    assert.equal(formatDateShortAR('2026-10-29'), '29 oct 2026');
  });

  it('Formatea timestamps con horario real en hora de Argentina y oculta 00:00 en fechas puras', () => {
    assert.equal(formatDateTimeAR('2011-01-04T03:00:00.000Z'), '04/01/2011');
    assert.equal(formatDateTimeAR('2026-11-28T21:30:00.000Z'), '28/11/2026 · 18:30 hs');
  });

  it('Extrae YYYY-MM-DD limpio para inputs nativos type="date"', () => {
    assert.equal(toDateInputValue('2011-01-04T03:00:00.000Z'), '2011-01-04');
    assert.equal(toDateInputValue('2006-11-01'), '2006-11-01');
  });

  it('Sanitiza cualquier cadena ISO cruda incrustada en descripciones o títulos', () => {
    const dirty = 'Prueba abierta el 2011-01-04T03:00:00.000Z y turno tarde 2026-11-28T20:00:00.000Z en predio.';
    const clean = sanitizeIsoDatesInText(dirty);
    assert.equal(clean.includes('T03:00:00'), false);
    assert.equal(clean.includes('04/01/2011'), true);
    assert.equal(clean.includes('28/11/2026 · 17:00 hs'), true);
  });

  it('Filtra valores placeholder de localidad', () => {
    assert.equal(cleanDisplayCity('Otra Localidad / A especificar'), null);
    assert.equal(cleanDisplayCity('A especificar'), null);
    assert.equal(cleanDisplayCity('La Plata'), 'La Plata');
  });
});
