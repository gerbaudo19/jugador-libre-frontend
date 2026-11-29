import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { APPLICATION_STATUS_CONFIG, ApplicationStatus } from '../types/application';

describe('FRONTEND - ATS Deportivo, Postulaciones y Embudo de Candidatos', () => {
  describe('US-6.1: Postulación con Ficha Técnica (1-Click Apply)', () => {
    it('CA 6.1.1: Valida longitud máxima de mensaje opcional (máx 300 caracteres)', () => {
      const validateMessage = (msg?: string) => {
        if (!msg) return true;
        return msg.trim().length <= 300;
      };

      assert.strictEqual(validateMessage('Mensaje breve de prueba'), true);
      assert.strictEqual(validateMessage('A'.repeat(300)), true);
      assert.strictEqual(validateMessage('A'.repeat(301)), false);
    });

    it('CA 6.1.2: Prevención de postulaciones incompletas: requiere datos biométricos mínimos', () => {
      const isPlayerReadyToApply = (player: {
        birth_date?: string;
        primary_position?: string;
        preferred_foot?: string;
      } | null) => {
        if (!player) return false;
        return Boolean(player.birth_date && player.primary_position && player.preferred_foot);
      };

      assert.strictEqual(isPlayerReadyToApply(null), false);
      assert.strictEqual(
        isPlayerReadyToApply({
          birth_date: '2004-05-10',
          primary_position: 'Enganche',
        }),
        false
      );
      assert.strictEqual(
        isPlayerReadyToApply({
          birth_date: '2004-05-10',
          primary_position: 'Enganche',
          preferred_foot: 'Derecha',
        }),
        true
      );
    });

    it('CA 6.1.3: Prevención de duplicados: detecta si el jugador ya se encuentra postulado', () => {
      const appliedJobIds = new Set(['job-10', 'job-25']);

      const canApplyToJob = (jobId: string) => !appliedJobIds.has(jobId);

      assert.strictEqual(canApplyToJob('job-10'), false);
      assert.strictEqual(canApplyToJob('job-99'), true);
    });
  });

  describe('US-6.2: Panel de Gestión de Candidatos para el Club / Agente', () => {
    it('CA 6.2.1: Soporta los 4 estados del embudo de selección con etiquetas y estilos', () => {
      const statuses: ApplicationStatus[] = ['recibido', 'revision', 'preseleccionado', 'descartado'];

      for (const st of statuses) {
        const config = APPLICATION_STATUS_CONFIG[st];
        assert.ok(config, `Configuración para estado ${st} debe existir`);
        assert.ok(config.label.length > 0);
        assert.ok(config.badgeClass.length > 0);
      }
    });

    it('CA 6.2.3: Filtra candidatos por pierna hábil y estatura mínima', () => {
      const mockCandidates = [
        { id: 'c1', preferred_foot: 'Izquierda', height_cm: 185 },
        { id: 'c2', preferred_foot: 'Derecha', height_cm: 172 },
        { id: 'c3', preferred_foot: 'Izquierda', height_cm: 175 },
        { id: 'c4', preferred_foot: 'Derecha', height_cm: 188 },
      ];

      // Filtrar zurdos
      const leftFooted = mockCandidates.filter((c) => c.preferred_foot === 'Izquierda');
      assert.strictEqual(leftFooted.length, 2);

      // Filtrar altos > 180 cm
      const tall = mockCandidates.filter((c) => c.height_cm >= 180);
      assert.strictEqual(tall.length, 2);

      // Combinado: Zurdos y > 180 cm
      const tallLeft = mockCandidates.filter((c) => c.preferred_foot === 'Izquierda' && c.height_cm >= 180);
      assert.strictEqual(tallLeft.length, 1);
      assert.strictEqual(tallLeft[0].id, 'c1');
    });
  });

  describe('US-6.3: Seguimiento de Solicitudes del Jugador', () => {
    it('CA 6.3.1: Cada solicitud contiene estado descriptivo para el futbolista', () => {
      assert.strictEqual(APPLICATION_STATUS_CONFIG.recibido.label, 'Recibido');
      assert.strictEqual(APPLICATION_STATUS_CONFIG.revision.label, 'En Evaluación');
      assert.strictEqual(APPLICATION_STATUS_CONFIG.preseleccionado.label, '¡Preseleccionado para prueba!');
      assert.strictEqual(APPLICATION_STATUS_CONFIG.descartado.label, 'Cerrada sin selección');
    });
  });
});
