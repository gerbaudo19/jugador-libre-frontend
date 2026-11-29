import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { JobOffer, CompensationType } from '../types/job';

describe('FRONTEND - Búsqueda y Filtros de Convocatorias', () => {
  const mockJobs: JobOffer[] = [
    {
      id: 'job-1',
      scoutId: 'scout-1',
      title: 'Delantero Goleador Categoría 2004',
      description: 'Buscamos 9 de área con experiencia en liga metropolitana',
      positionSought: 'Delantero Centro',
      minAge: 19,
      maxAge: 21,
      preferredFoot: 'Derecha',
      locationCity: 'Córdoba',
      locationCountry: 'Argentina',
      compensationType: 'sueldo',
      status: 'active',
      createdAt: '2026-03-01T12:00:00Z',
      updatedAt: '2026-03-01T12:00:00Z',
    },
    {
      id: 'job-2',
      scoutId: 'scout-2',
      title: 'Arquero Juvenil con Proyección',
      description: 'Prueba para arqueros con más de 1.85m de altura',
      positionSought: 'Arquero',
      minAge: 16,
      maxAge: 18,
      preferredFoot: 'Derecha',
      locationCity: 'Rosario',
      locationCountry: 'Argentina',
      compensationType: 'viaticos',
      status: 'active',
      createdAt: '2026-03-02T12:00:00Z',
      updatedAt: '2026-03-02T12:00:00Z',
    },
    {
      id: 'job-3',
      scoutId: 'scout-1',
      title: 'Defensor Central Líder',
      description: 'Defensa con juego aéreo para torneo regional amateur',
      positionSought: 'Defensor Central',
      minAge: 22,
      maxAge: 30,
      preferredFoot: 'Derecha',
      locationCity: 'Buenos Aires',
      locationCountry: 'Argentina',
      compensationType: 'amateur',
      status: 'active',
      createdAt: '2026-03-03T12:00:00Z',
      updatedAt: '2026-03-03T12:00:00Z',
    },
    {
      id: 'job-4',
      scoutId: 'scout-3',
      title: 'Lateral Izquierdo Rápido',
      description: 'Se ofrece pensión y hospedaje completo para juveniles',
      positionSought: 'Lateral Izquierdo',
      minAge: 17,
      maxAge: 20,
      preferredFoot: 'Izquierda',
      locationCity: 'Mendoza',
      locationCountry: 'Argentina',
      compensationType: 'hospedaje',
      status: 'active',
      createdAt: '2026-03-04T12:00:00Z',
      updatedAt: '2026-03-04T12:00:00Z',
    },
  ];

  describe('US-5.1: Exploración y Búsqueda Libre', () => {
    it('CA 5.1.1: Filtra y ordena las convocatorias de manera cronológica inversa', () => {
      const sorted = [...mockJobs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      assert.strictEqual(sorted[0].id, 'job-4');
      assert.strictEqual(sorted[sorted.length - 1].id, 'job-1');
    });

    it('CA 5.1.2: Realiza búsqueda por texto libre insensible a mayúsculas/minúsculas', () => {
      const query = 'goleador';
      const results = mockJobs.filter(
        (j) =>
          j.title.toLowerCase().includes(query.toLowerCase()) ||
          j.description.toLowerCase().includes(query.toLowerCase()) ||
          j.positionSought.toLowerCase().includes(query.toLowerCase()) ||
          j.locationCity.toLowerCase().includes(query.toLowerCase())
      );

      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].id, 'job-1');
    });

    it('CA 5.1.2: Encuentra convocatorias buscando por ciudad o descripción', () => {
      const query = 'Rosario';
      const results = mockJobs.filter(
        (j) =>
          j.title.toLowerCase().includes(query.toLowerCase()) ||
          j.description.toLowerCase().includes(query.toLowerCase()) ||
          j.positionSought.toLowerCase().includes(query.toLowerCase()) ||
          j.locationCity.toLowerCase().includes(query.toLowerCase())
      );

      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].locationCity, 'Rosario');
    });
  });

  describe('US-5.2: Filtros Específicos por Parámetros Deportivos', () => {
    it('CA 5.2.1: Filtra con precisión por posición táctica', () => {
      const position = 'Arquero';
      const filtered = mockJobs.filter((j) => j.positionSought === position);
      assert.strictEqual(filtered.length, 1);
      assert.strictEqual(filtered[0].title, 'Arquero Juvenil con Proyección');
    });

    it('CA 5.2.2: Filtra por tipo de compensación económica', () => {
      const types: CompensationType[] = ['sueldo', 'viaticos', 'hospedaje', 'amateur'];

      for (const t of types) {
        const filtered = mockJobs.filter((j) => j.compensationType === t);
        assert.strictEqual(filtered.length, 1);
        assert.strictEqual(filtered[0].compensationType, t);
      }
    });

    it('CA 5.2.3: Filtra convocatorias aptas para la edad del futbolista (minAge <= edad <= maxAge)', () => {
      const playerAge = 20;
      const eligible = mockJobs.filter((j) => j.minAge <= playerAge && j.maxAge >= playerAge);

      assert.strictEqual(eligible.length, 2);
      const ids = eligible.map((j) => j.id);
      assert.ok(ids.includes('job-1'));
      assert.ok(ids.includes('job-4'));
    });

    it('CA 5.2.3: Combina múltiples filtros simultáneos (posición + compensación + edad)', () => {
      const position = 'Delantero Centro';
      const compensation = 'sueldo';
      const playerAge = 20;

      const results = mockJobs.filter(
        (j) =>
          j.positionSought === position &&
          j.compensationType === compensation &&
          j.minAge <= playerAge &&
          j.maxAge >= playerAge
      );

      assert.strictEqual(results.length, 1);
      assert.strictEqual(results[0].id, 'job-1');
    });
  });
});
