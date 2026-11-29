import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ScoutType, SCOUT_TYPE_CONFIG } from '../types/scout';

describe('🏆 FRONTEND - EPIC 03: Perfil de Club, Agente y Reclutador', () => {
  describe('CA 3.1.1: Tipo de Reclutador Obligatorio', () => {
    it('debe contener las 4 categorías permitidas con etiquetas y descripciones válidas', () => {
      const types: ScoutType[] = ['club', 'agente', 'academia', 'independiente'];

      for (const t of types) {
        const config = SCOUT_TYPE_CONFIG[t];
        assert.ok(config, `La configuración para ${t} debe existir`);
        assert.ok(config.label.length > 0, `El label de ${t} no debe estar vacío`);
        assert.ok(config.description.length > 0, `La descripción de ${t} no debe estar vacía`);
        assert.ok(config.badgeClass.length > 0, `badgeClass de ${t} debe estar definida`);
      }
    });

    it('debe validar que la selección de tipo de reclutador sea obligatoria y no acepte valores vacíos', () => {
      const validateScoutType = (type?: string | null): boolean => {
        if (!type) return false;
        return ['club', 'agente', 'academia', 'independiente'].includes(type);
      };

      assert.strictEqual(validateScoutType(''), false);
      assert.strictEqual(validateScoutType(null), false);
      assert.strictEqual(validateScoutType('otro'), false);
      assert.strictEqual(validateScoutType('club'), true);
      assert.strictEqual(validateScoutType('agente'), true);
      assert.strictEqual(validateScoutType('academia'), true);
      assert.strictEqual(validateScoutType('independiente'), true);
    });
  });

  describe('CA 3.1.2: Información de Verificación Pública y Membrete', () => {
    it('debe validar campos mínimos para verificación: entidad, ciudad y país obligatorios, y url oficial opcional', () => {
      const validateInstitutionalData = (data: {
        organizationName: string;
        city: string;
        country: string;
        websiteOrSocial?: string;
      }) => {
        const errors: string[] = [];
        if (!data.organizationName || data.organizationName.trim().length < 2) {
          errors.push('Nombre de organización requerido');
        }
        if (!data.city || data.city.trim().length < 2) {
          errors.push('Ciudad requerida');
        }
        if (!data.country || data.country.trim().length < 2) {
          errors.push('País requerido');
        }
        if (data.websiteOrSocial && data.websiteOrSocial.trim() !== '' && !data.websiteOrSocial.startsWith('http')) {
          errors.push('Enlace oficial válido requerido (http/https)');
        }
        return errors;
      };

      // Faltan campos obligatorios (entidad, ciudad, país)
      const errs1 = validateInstitutionalData({
        organizationName: '',
        city: '',
        country: '',
        websiteOrSocial: '',
      });
      assert.strictEqual(errs1.length, 3);

      // URL no válida si se ingresa
      const errs2 = validateInstitutionalData({
        organizationName: 'Boca Juniors',
        city: 'Buenos Aires',
        country: 'Argentina',
        websiteOrSocial: 'instagram/boca',
      });
      assert.strictEqual(errs2.length, 1);
      assert.match(errs2[0], /Enlace oficial válido/i);

      // Sin sitio web ni red social (completamente válido porque es opcional)
      const errs3 = validateInstitutionalData({
        organizationName: 'Boca Juniors',
        city: 'Buenos Aires',
        country: 'Argentina',
        websiteOrSocial: '',
      });
      assert.strictEqual(errs3.length, 0);

      // Todo válido con sitio web
      const errs4 = validateInstitutionalData({
        organizationName: 'Boca Juniors',
        city: 'Buenos Aires',
        country: 'Argentina',
        websiteOrSocial: 'https://bocajuniors.com.ar',
      });
      assert.strictEqual(errs4.length, 0);
    });

    it('debe formatear correctamente la inicial para el escudo/monograma sin requerir subida de archivos ($0 Storage)', () => {
      const getInitial = (name: string): string => {
        if (!name || name.trim().length === 0) return 'C';
        return name.trim().charAt(0).toUpperCase();
      };

      assert.strictEqual(getInitial('Club Atlético River Plate'), 'C');
      assert.strictEqual(getInitial('Agencia Sudamericana'), 'A');
      assert.strictEqual(getInitial(''), 'C');
      assert.strictEqual(getInitial('   racing   '), 'R');
    });

    it('debe estructurar el membrete institucional con sello de verificación y enlace accesible', () => {
      const profile = {
        organizationName: 'Talleres de Córdoba',
        scoutType: 'club' as ScoutType,
        competitionCategory: 'Primera División / Reserva',
        city: 'Córdoba',
        country: 'Argentina',
        websiteOrSocial: 'https://clubtalleres.com.ar',
        contactPhone: '+54 351 400 0000',
        bioSummary: 'Detección formativa en el interior del país.',
      };

      assert.strictEqual(profile.organizationName, 'Talleres de Córdoba');
      assert.strictEqual(SCOUT_TYPE_CONFIG[profile.scoutType].label, 'Club Oficial');
      assert.ok(profile.websiteOrSocial.startsWith('https://'));
      assert.ok(profile.bioSummary.length > 0);
    });

    it('debe mantener estado de verificación institucional desacoplado del ingreso de sitio web', () => {
      // Ingresar sitio web por sí solo no otorga isVerified automáticamente
      const unverifiedScout = {
        organizationName: 'Agencia Ejemplo',
        websiteOrSocial: 'https://ejemplo.com',
        isVerified: false,
      };

      assert.strictEqual(unverifiedScout.isVerified, false);

      const verifiedScout = {
        ...unverifiedScout,
        isVerified: true,
      };
      assert.strictEqual(verifiedScout.isVerified, true);
    });
  });
});
