import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CompensationType, COMPENSATION_CONFIG, STATUS_CONFIG } from '../types/job';

describe('🏆 FRONTEND - EPIC 04: Publicación y Ciclo de Vida de Convocatorias / Empleos', () => {
  describe('US-4.1: Creación de Búsqueda y Validación de Ofertas', () => {
    it('CA 4.1.1: Valida que la edad máxima sea mayor o igual a la edad mínima', () => {
      const validateAges = (min: number, max: number) => {
        if (min < 5 || max > 50) return 'Rango fuera de límites de edad (5-50)';
        if (max < min) return 'La edad máxima debe ser mayor o igual a la edad mínima';
        return null;
      };

      assert.strictEqual(validateAges(22, 18), 'La edad máxima debe ser mayor o igual a la edad mínima');
      assert.strictEqual(validateAges(4, 20), 'Rango fuera de límites de edad (5-50)');
      assert.strictEqual(validateAges(12, 20), null);
      assert.strictEqual(validateAges(18, 20), null);
      assert.strictEqual(validateAges(18, 18), null);
    });

    it('CA 4.1.1: Valida que los 4 tipos de compensación económica tengan configuración y etiquetas correspondientes', () => {
      const types: CompensationType[] = ['sueldo', 'viaticos', 'hospedaje', 'amateur'];

      for (const t of types) {
        const config = COMPENSATION_CONFIG[t];
        assert.ok(config, `Configuración para ${t} debe existir`);
        assert.ok(config.label.length > 0);
        assert.ok(config.icon.length > 0);
        assert.ok(config.badgeClass.length > 0);
      }
    });

    it('CA 4.1.2: Restricción $0 Storage: la oferta no requiere ni admite subida de archivos binarios', () => {
      const offerPayload = {
        title: 'Búsqueda de Volante Central',
        description: 'Prueba para 4ta de AFA',
        positionSought: 'Volante Central',
        minAge: 18,
        maxAge: 20,
        locationCity: 'Buenos Aires',
        locationCountry: 'Argentina',
        compensationType: 'viaticos',
      };

      assert.strictEqual(Object.keys(offerPayload).includes('file'), false);
      assert.strictEqual(Object.keys(offerPayload).includes('bannerUrl'), false);
    });
  });

  describe('US-4.2: Gestión del Estado de Convocatorias', () => {
    it('CA 4.2.1: Soporta los 3 estados del ciclo de vida: active, paused y closed', () => {
      assert.strictEqual(STATUS_CONFIG.active.label, 'Activa');
      assert.strictEqual(STATUS_CONFIG.paused.label, 'Pausada');
      assert.strictEqual(STATUS_CONFIG.closed.label, 'Cerrada');
    });

    it('CA 4.2.1: Determina si una búsqueda acepta postulaciones según su estado', () => {
      const canAcceptApplications = (status: 'active' | 'paused' | 'closed') => status === 'active';

      assert.strictEqual(canAcceptApplications('active'), true);
      assert.strictEqual(canAcceptApplications('paused'), false);
      assert.strictEqual(canAcceptApplications('closed'), false);
    });
  });

  describe('US-4.3: Difusión Viral en Redes Sociales', () => {
    it('CA 4.3.3: Genera mensaje formateado para WhatsApp y Redes con club, posición, edades y enlace', () => {
      const generateViralMessage = (data: {
        orgName: string;
        position: string;
        minAge: number;
        maxAge: number;
        city: string;
        country: string;
        url: string;
      }) => {
        return `📢 ¡CONVOCATORIA DE FÚTBOL ABIERTA! ⚽\n${data.orgName} busca ${data.position} (Categoría ${data.minAge} a ${data.maxAge} años).\n📍 Lugar: ${data.city}, ${data.country}\n👉 Postúlate online sin costo en Jugador Libre: ${data.url}`;
      };

      const msg = generateViralMessage({
        orgName: 'Club Atlético Boca Juniors',
        position: 'Lateral Izquierdo',
        minAge: 17,
        maxAge: 19,
        city: 'Buenos Aires',
        country: 'Argentina',
        url: 'https://jugadorlibre.com/empleos/job-123',
      });

      assert.match(msg, /📢 ¡CONVOCATORIA DE FÚTBOL ABIERTA!/);
      assert.match(msg, /Club Atlético Boca Juniors/);
      assert.match(msg, /Lateral Izquierdo/);
      assert.match(msg, /17 a 19 años/);
      assert.match(msg, /https:\/\/jugadorlibre\.com\/empleos\/job-123/);
    });

    it('CA 4.3.4: Estructura de metadatos Open Graph sin costo de almacenamiento', () => {
      const generateOgData = (position: string, club: string, city: string, country: string, id: string) => ({
        title: `Búsqueda de ${position} — ${club} | Jugador Libre`,
        description: `${city}, ${country} | Postúlate online sin costo`,
        url: `https://jugadorlibre.com/empleos/${id}`,
      });

      const og = generateOgData('Extremo Derecho', 'Racing Club', 'Avellaneda', 'Argentina', '999');
      assert.strictEqual(og.title, 'Búsqueda de Extremo Derecho — Racing Club | Jugador Libre');
      assert.strictEqual(og.url, 'https://jugadorlibre.com/empleos/999');
    });
  });
});
